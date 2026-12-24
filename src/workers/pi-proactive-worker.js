'use strict';

/**
 * Phase 3: Proactive Background Engine (BullMQ + Daily Briefings + 4-Day Follow-Up Tracker)
 *
 * Strictly Human-in-the-Loop:
 * - Pre-generates tailored drafts + 3-slide pitch decks + one-click approval tokens
 * - NEVER auto-sends emails or applications to external recruiters
 * - Dispatches morning briefing ONLY to the student's own email / webhook
 *
 * Run standalone:
 *   npm run worker:pi
 * Or enqueue on demand from Express routes via exported helpers.
 */

require('dotenv').config();
const crypto = require('crypto');
const IORedis = require('ioredis');
const { Queue, Worker } = require('bullmq');

const emailService = require('../services/email');
const piMemory = require('../services/pi-memory');
const piPipeline = require('../services/pi-writing-pipeline');

const QUEUE_NAME = 'pi-proactive';
const DEFAULT_BRIEFING_CRON = process.env.PI_BRIEFING_CRON || '0 8 * * *'; // 8:00 AM IST
const DEFAULT_FOLLOWUP_CRON = process.env.PI_FOLLOWUP_CRON || '30 9 * * *'; // 9:30 AM IST
const APPROVAL_BASE_URL = process.env.PUBLIC_APP_URL || 'http://localhost:5000';
const TIMEZONE = 'Asia/Kolkata';

function createBullConnection() {
    const url = process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`;
    const opts = {
        maxRetriesPerRequest: null, // Required by BullMQ
        enableReadyCheck: false
    };
    if (process.env.REDIS_PASSWORD) opts.password = process.env.REDIS_PASSWORD;
    return new IORedis(url, opts);
}

function hashToken(raw) {
    return crypto.createHash('sha256').update(String(raw)).digest('hex');
}

function scoreJobForProfile(job, profile) {
    const haystack = `${job.title || ''} ${job.company || ''} ${job.location || ''} ${job.description || ''} ${(job.tags || []).join(' ')}`.toLowerCase();
    let score = 0;

    for (const skill of (profile.skills || [])) {
        const s = String(skill || '').toLowerCase().trim();
        if (s.length >= 2 && haystack.includes(s)) score += 3;
    }
    for (const role of (profile.targetRoles || [])) {
        const tokens = String(role || '').toLowerCase().split(/\s+/).filter(t => t.length >= 3);
        for (const tok of tokens) if (haystack.includes(tok)) score += 2;
    }
    for (const loc of (profile.preferredLocations || [])) {
        const l = String(loc || '').toLowerCase().trim();
        if (l && haystack.includes(l)) score += 1.5;
    }
    if (/remote|india/i.test(job.location || '')) score += 0.5;
    return Number(score.toFixed(2));
}

function renderBriefingEmailHtml(userName, dateStr, items) {
    const rows = items.map((it, idx) => `
        <div style="border:1px solid #E4E7EC;border-radius:12px;padding:16px;margin-bottom:14px;background:#FFFFFF;">
            <div style="font-size:12px;font-weight:700;color:#F26207;text-transform:uppercase;">Match #${idx + 1} &middot; Score ${it.matchScore}</div>
            <h3 style="margin:6px 0 4px;font-size:16px;color:#0E1525;">${it.roleTitle} — ${it.company}</h3>
            <p style="margin:0 0 10px;font-size:13px;color:#475467;">${it.location || 'Remote'} &middot; Critic score: ${it.criticScore}/100 &middot; ${it.emailWordCount} words</p>
            <div style="background:#F7F8FA;border-radius:8px;padding:10px 12px;font-size:13px;color:#0E1525;white-space:pre-wrap;margin-bottom:12px;"><strong>Subject:</strong> ${it.subject}\n\n${it.emailPreview}</div>
            <a href="${it.approvalUrl}" style="display:inline-block;background:#F26207;color:#FFFFFF;text-decoration:none;padding:9px 14px;border-radius:8px;font-size:13px;font-weight:600;">Review &amp; Approve Draft</a>
        </div>`).join('');

    return `<!doctype html><html><body style="font-family:Inter,Arial,sans-serif;background:#F7F8FA;padding:24px;color:#0E1525;">
        <div style="max-width:620px;margin:0 auto;">
            <h2 style="margin:0 0 6px;">Good morning, ${userName || 'Builder'}</h2>
            <p style="margin:0 0 18px;color:#475467;font-size:14px;">Pi Agent prepared your top ${items.length} tailored outreach drafts and 3-slide pitch outlines for <strong>${dateStr}</strong>. Nothing is sent until you approve.</p>
            ${rows}
            <p style="font-size:12px;color:#667085;margin-top:18px;">Sent by Tech Indro Pi Agent (Human-in-the-Loop).</p>
        </div></body></html>`;
}

async function sendOptionalWebhook(webhookUrl, payload) {
    if (!webhookUrl) return 'skipped';
    try {
        const secret = process.env.PI_WEBHOOK_SECRET || '';
        const body = JSON.stringify(payload);
        const headers = { 'Content-Type': 'application/json' };
        if (secret) {
            headers['X-Pi-Signature'] = crypto.createHmac('sha256', secret).update(body).digest('hex');
        }
        const res = await fetch(webhookUrl, { method: 'POST', headers, body, signal: AbortSignal.timeout(10000) });
        return res.ok ? 'sent' : `http_${res.status}`;
    } catch (err) {
        console.warn('[PiWorker] Webhook failed:', err.message);
        return 'failed';
    }
}

// ---------------------------------------------------------------------------
// Job Processors
// ---------------------------------------------------------------------------

async function processUserMorningBriefing(userId, opts = {}) {
    const profile = await piMemory.getCareerProfile(userId, opts);
    if (!profile) return { skipped: true, reason: 'profile_not_found' };

    const rawDb = typeof opts.readDB === 'function' ? opts.readDB() : require('../services/db').readDB();
    const jobs = Array.isArray(rawDb?.jobs) ? rawDb.jobs : [];
    if (!jobs.length) return { skipped: true, reason: 'no_jobs_available' };

    const topJobs = jobs
        .map(job => ({ job, matchScore: scoreJobForProfile(job, profile) }))
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 5);

    const dateStr = new Date().toISOString().slice(0, 10);
    const items = [];

    for (const { job, matchScore } of topJobs) {
        const jdText = `${job.title} at ${job.company}. Location: ${job.location || 'Remote'}. ${job.description || ''} ${(job.tags || []).join(' ')}`;
        const pack = await piPipeline.runWritingPipeline({
            userId,
            jdText,
            company: job.company,
            roleTitle: job.title,
            jobUrl: job.url,
            fallbackFile: opts.fallbackFile
        });

        const rawApprovalToken = crypto.randomBytes(24).toString('hex');
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

        const stored = await piMemory.recordOutreach({
            userId,
            jobId: String(job.id || ''),
            jobUrl: job.url || '',
            company: job.company,
            roleTitle: job.title,
            channel: 'email',
            subject: pack.draft.email.subject,
            body: pack.draft.email.body,
            connectionNote: pack.draft.linkedin.connectionNote,
            pitchDeck: pack.draft.pitchDeck,
            jdAnalysis: pack.jdAnalysis,
            matchedProjectIds: pack.matchedProjects.map(p => String(p.id)).filter(Boolean),
            criticReport: pack.criticReport,
            status: 'pending_approval',
            approvalTokenHash: hashToken(rawApprovalToken),
            approvalExpiresAt: expiresAt
        }, opts);

        const approvalUrl = `${APPROVAL_BASE_URL}/mcp-hub.html?approve=${stored.record.id}&token=${rawApprovalToken}`;
        items.push({
            outreachId: stored.record.id,
            company: job.company,
            roleTitle: job.title,
            location: job.location || 'Remote',
            matchScore,
            subject: pack.draft.email.subject,
            emailPreview: pack.draft.email.body.slice(0, 320),
            emailWordCount: pack.criticReport.emailWordCount,
            criticScore: pack.criticReport.criticScore,
            approvalUrl
        });
    }

    const toEmail = profile.briefingEmail || opts.accountEmail;
    let emailStatus = 'skipped';
    if (toEmail && process.env.BREVO_API_KEY && !String(process.env.BREVO_API_KEY).startsWith('[')) {
        const res = await emailService.sendEmail({
            to: toEmail,
            subject: `Pi Daily Briefing (${dateStr}) — Top ${items.length} Tailored Matches`,
            html: renderBriefingEmailHtml(profile.fullName, dateStr, items),
            text: items.map((i, idx) => `${idx + 1}. ${i.roleTitle} at ${i.company}\nApprove: ${i.approvalUrl}`).join('\n\n')
        });
        emailStatus = res.success ? 'sent' : 'failed';
    }

    const webhookStatus = await sendOptionalWebhook(profile.webhookUrl, {
        event: 'pi.daily_briefing',
        userId,
        date: dateStr,
        items
    });

    await piMemory.saveDailyBriefing({
        userId,
        briefingDate: dateStr,
        items,
        emailStatus,
        webhookStatus
    }, opts);

    return { userId, briefingDate: dateStr, generated: items.length, emailStatus, webhookStatus };
}

async function processFollowUpSweep(opts = {}) {
    const due = await piMemory.getDueFollowUps(50, opts);
    let drafted = 0;

    for (const rec of due) {
        const name = rec.recipientName || 'there';
        const rawDraft = `Hi ${name},\n\nQuick follow-up on my note for the ${rec.roleTitle} role at ${rec.company}. Still interested in your team if timing works - happy to share a brief walkthrough.\n\nThanks`;
        const { cleaned } = piPipeline.scrubBuzzwords(rawDraft);
        await piMemory.saveFollowUpDraft(rec.id, cleaned, 5, opts);
        drafted += 1;

        // Notify student (human-in-the-loop — never auto-send to recruiter)
        const profile = await piMemory.getCareerProfile(rec.userId, opts);
        if (profile?.webhookUrl) {
            await sendOptionalWebhook(profile.webhookUrl, {
                event: 'pi.followup_due',
                outreachId: rec.id,
                company: rec.company,
                roleTitle: rec.roleTitle,
                followUpDraft: cleaned
            });
        }
    }
    return { checked: due.length, drafted };
}

// ---------------------------------------------------------------------------
// BullMQ Queue, Scheduler & Worker Boot
// ---------------------------------------------------------------------------

function createProactiveQueue(connection) {
    return new Queue(QUEUE_NAME, {
        connection: connection || createBullConnection(),
        defaultJobOptions: {
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
            removeOnComplete: { count: 100 },
            removeOnFail: { count: 200 }
        }
    });
}

async function registerProactiveSchedules(queue) {
    await queue.upsertJobScheduler(
        'pi-daily-morning-briefing',
        { pattern: DEFAULT_BRIEFING_CRON, tz: TIMEZONE },
        { name: 'daily-morning-briefing', data: { triggeredBy: 'cron' } }
    );
    await queue.upsertJobScheduler(
        'pi-daily-followup-sweep',
        { pattern: DEFAULT_FOLLOWUP_CRON, tz: TIMEZONE },
        { name: 'follow-up-sweep', data: { triggeredBy: 'cron' } }
    );
    console.log(`[PiWorker] Schedules registered (${DEFAULT_BRIEFING_CRON} & ${DEFAULT_FOLLOWUP_CRON} ${TIMEZONE})`);
}

function startWorker() {
    const conn = createBullConnection();
    const queue = createProactiveQueue(conn);

    const worker = new Worker(
        QUEUE_NAME,
        async (job) => {
            console.log(`[PiWorker] Running job "${job.name}" (id=${job.id})`);
            if (job.name === 'daily-morning-briefing') {
                const users = await piMemory.listBriefingEligibleUsers();
                const dateKey = new Date().toISOString().slice(0, 10);
                for (const u of users) {
                    await queue.add(
                        'single-user-briefing',
                        { userId: u.userId, accountEmail: u.accountEmail },
                        { jobId: `briefing_${u.userId}_${dateKey}` }
                    );
                }
                return { fanOutCount: users.length };
            }
            if (job.name === 'single-user-briefing') {
                return processUserMorningBriefing(job.data.userId, { accountEmail: job.data.accountEmail });
            }
            if (job.name === 'follow-up-sweep') {
                return processFollowUpSweep();
            }
            throw new Error(`Unknown proactive job name: ${job.name}`);
        },
        {
            connection: createBullConnection(),
            concurrency: 2
        }
    );

    worker.on('completed', (job, result) => {
        console.log(`[PiWorker] Completed "${job.name}" (id=${job.id}):`, JSON.stringify(result));
    });
    worker.on('failed', (job, err) => {
        console.error(`[PiWorker] Failed "${job?.name}" (id=${job?.id}):`, err.message);
    });

    registerProactiveSchedules(queue).catch(err => {
        console.error('[PiWorker] Failed to register schedules:', err.message);
    });

    const shutdown = async () => {
        console.log('[PiWorker] Gracefully shutting down...');
        await worker.close();
        await queue.close();
        await conn.quit().catch(() => {});
        process.exit(0);
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

    return { queue, worker };
}

if (require.main === module) {
    startWorker();
}

module.exports = {
    QUEUE_NAME,
    scoreJobForProfile,
    processUserMorningBriefing,
    processFollowUpSweep,
    createProactiveQueue,
    registerProactiveSchedules,
    startWorker
};
