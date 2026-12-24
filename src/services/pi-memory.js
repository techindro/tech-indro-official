'use strict';

/**
 * Phase 1: Persistent Career Memory (L1 Redis Cache + L2 PostgreSQL/pgvector)
 *
 * - L1 (Redis): Fast profile/context hot cache (TTL 15 min)
 * - L2 (PostgreSQL + pgvector): Persistent profiles, project embeddings, outreach history
 * - Resilient Fallback: When DATABASE_URL is unset or Postgres is unreachable, operates
 *   against a local JSON store with cosine similarity over hashed token vectors so
 *   RAG retrieval and follow-up tracking keep working seamlessly in local dev.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');
const { z } = require('zod');
const { tool } = require('@langchain/core/tools');

const EMBEDDING_DIM = 1536;
const L1_PROFILE_TTL_SEC = 15 * 60;
const L1_PREFIX = 'pi_profile:';
const DEFAULT_FALLBACK_FILE = path.join(__dirname, '..', '..', 'data', 'pi-memory-fallback.json');

// ---------------------------------------------------------------------------
// Zod Schemas (strict validation for all L2 reads/writes & LangChain tools)
// ---------------------------------------------------------------------------

const CareerProfileSchema = z.object({
    userId: z.string().min(1).max(100),
    fullName: z.string().max(200).optional(),
    headline: z.string().max(255).optional(),
    targetRoles: z.array(z.string().max(100)).max(15).optional().default([]),
    preferredLocations: z.array(z.string().max(100)).max(10).optional().default([]),
    skills: z.array(z.string().max(80)).max(60).optional().default([]),
    parsedResumeText: z.string().max(12000).optional(),
    githubUrl: z.string().url().optional().or(z.literal('')),
    linkedinUrl: z.string().url().optional().or(z.literal('')),
    portfolioUrl: z.string().url().optional().or(z.literal('')),
    briefingEnabled: z.boolean().optional().default(true),
    briefingHourIst: z.number().int().min(0).max(23).optional().default(8),
    briefingEmail: z.string().email().optional().or(z.literal('')),
    webhookUrl: z.string().url().optional().or(z.literal(''))
});

const UserProjectSchema = z.object({
    userId: z.string().min(1).max(100),
    title: z.string().min(2).max(200),
    summary: z.string().min(10).max(2500),
    techStack: z.array(z.string().max(60)).max(25).optional().default([]),
    repoUrl: z.string().url().optional().or(z.literal('')),
    liveUrl: z.string().url().optional().or(z.literal('')),
    metricsVerified: z.record(z.string(), z.union([z.string(), z.number()])).optional().default({})
});

const OutreachRecordSchema = z.object({
    userId: z.string().min(1).max(100),
    jobId: z.string().max(100).optional(),
    jobUrl: z.string().max(600).optional(),
    company: z.string().min(1).max(255),
    roleTitle: z.string().min(1).max(255),
    channel: z.enum(['email', 'linkedin', 'portal']),
    recipientName: z.string().max(255).optional(),
    recipientRole: z.string().max(120).optional(),
    recipientEmail: z.string().max(255).optional(),
    subject: z.string().max(300).optional(),
    body: z.string().max(8000).optional(),
    connectionNote: z.string().max(320).optional(),
    pitchDeck: z.any().optional(),
    jdAnalysis: z.any().optional(),
    matchedProjectIds: z.array(z.string()).optional().default([]),
    criticReport: z.any().optional(),
    status: z.enum(['draft', 'pending_approval', 'approved', 'sent', 'replied', 'interview', 'rejected', 'archived']).optional().default('draft'),
    approvalTokenHash: z.string().length(64).optional(),
    approvalExpiresAt: z.string().optional()
});

// ---------------------------------------------------------------------------
// PostgreSQL Pool (lazy & non-blocking)
// ---------------------------------------------------------------------------

let pgPool = null;
let pgAvailable = false;
let pgInitAttempted = false;

function getConnectionString() {
    return process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.SUPABASE_DB_URL || '';
}

async function ensurePg() {
    const conn = getConnectionString();
    if (!conn) return false;
    if (pgPool && pgAvailable) return true;
    if (pgInitAttempted && !pgAvailable) return false;

    pgInitAttempted = true;
    try {
        pgPool = new Pool({
            connectionString: conn,
            ssl: /localhost|127\.0\.0\.1/.test(conn) ? false : { rejectUnauthorized: false },
            max: 6,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 4000
        });
        await pgPool.query('SELECT 1');
        pgAvailable = true;
        return true;
    } catch (err) {
        console.warn('[PiMemory] PostgreSQL unavailable — using JSON fallback:', err.message);
        pgAvailable = false;
        return false;
    }
}

// ---------------------------------------------------------------------------
// Local JSON Fallback Store
// ---------------------------------------------------------------------------

function readFallback(filePath = DEFAULT_FALLBACK_FILE) {
    try {
        if (!fs.existsSync(filePath)) {
            return { profiles: {}, projects: [], outreach: [], briefings: [] };
        }
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        return {
            profiles: parsed.profiles || {},
            projects: Array.isArray(parsed.projects) ? parsed.projects : [],
            outreach: Array.isArray(parsed.outreach) ? parsed.outreach : [],
            briefings: Array.isArray(parsed.briefings) ? parsed.briefings : []
        };
    } catch {
        return { profiles: {}, projects: [], outreach: [], briefings: [] };
    }
}

function writeFallback(data, filePath = DEFAULT_FALLBACK_FILE) {
    try {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
        console.warn('[PiMemory] Failed to write fallback store:', err.message);
    }
}

// ---------------------------------------------------------------------------
// Embeddings (OpenAI text-embedding-3-small when available, else local hashed vector)
// ---------------------------------------------------------------------------

function isUsableOpenAiKey() {
    const k = String(process.env.OPENAI_API_KEY || '').trim();
    return k.length >= 20 && !/^(\[|your_|example|placeholder|sk-xxx)/i.test(k);
}

function computeLocalHashedEmbedding(text, dim = EMBEDDING_DIM) {
    const vec = new Float32Array(dim);
    const cleaned = String(text || '').toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ');
    const tokens = cleaned.split(/\s+/).filter(t => t.length >= 2);
    // Include unigrams + bigrams for sharper tech-stack matching (e.g. "node.js", "redis cache")
    const features = [...tokens];
    for (let i = 0; i < tokens.length - 1; i++) {
        features.push(`${tokens[i]}_${tokens[i + 1]}`);
    }
    for (const f of features) {
        const h = crypto.createHash('sha256').update(f).digest();
        const idx = h.readUInt32BE(0) % dim;
        const sign = (h[4] & 1) === 0 ? 1 : -1;
        vec[idx] += sign;
    }
    let norm = 0;
    for (let i = 0; i < dim; i++) norm += vec[i] * vec[i];
    norm = Math.sqrt(norm) || 1;
    const out = new Array(dim);
    for (let i = 0; i < dim; i++) out[i] = Number((vec[i] / norm).toFixed(6));
    return out;
}

async function generateEmbedding(text) {
    const clean = String(text || '').trim().slice(0, 6000);
    if (!clean) return new Array(EMBEDDING_DIM).fill(0);

    if (isUsableOpenAiKey()) {
        try {
            const { OpenAIEmbeddings } = require('@langchain/openai');
            const embedder = new OpenAIEmbeddings({
                apiKey: process.env.OPENAI_API_KEY.trim(),
                model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small'
            });
            const vec = await embedder.embedQuery(clean);
            if (Array.isArray(vec) && vec.length === EMBEDDING_DIM) return vec;
        } catch (err) {
            console.warn('[PiMemory] OpenAI embedding failed — using local hashed vector:', err.message);
        }
    }
    return computeLocalHashedEmbedding(clean);
}

function cosineSimilarity(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return 0;
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        na += a[i] * a[i];
        nb += b[i] * b[i];
    }
    const denom = Math.sqrt(na) * Math.sqrt(nb);
    return denom > 0 ? dot / denom : 0;
}

function lexicalOverlapScore(queryText, docText) {
    const tokenize = (s) => new Set(String(s || '').toLowerCase().replace(/[^a-z0-9+#.\s]/g, ' ').split(/\s+/).filter(t => t.length >= 2));
    const q = tokenize(queryText);
    const d = tokenize(docText);
    if (!q.size || !d.size) return 0;
    let hits = 0;
    for (const tok of q) if (d.has(tok)) hits++;
    return hits / Math.min(q.size, 12);
}

function toPgVector(arr) {
    return `[${arr.join(',')}]`;
}

// ---------------------------------------------------------------------------
// Core L1/L2 Operations
// ---------------------------------------------------------------------------

async function upsertCareerProfile(rawInput, opts = {}) {
    const profile = CareerProfileSchema.parse(rawInput);
    const redis = opts.redisClient;
    const embedText = [profile.headline, profile.targetRoles.join(' '), profile.skills.join(' '), profile.parsedResumeText].filter(Boolean).join('\n');
    const embedding = await generateEmbedding(embedText);

    if (await ensurePg()) {
        const res = await pgPool.query(
            `INSERT INTO pi_career_profiles (
                user_id, full_name, headline, target_roles, preferred_locations, skills,
                parsed_resume_text, github_url, linkedin_url, portfolio_url,
                briefing_enabled, briefing_hour_ist, briefing_email, webhook_url, profile_embedding
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::vector)
            ON CONFLICT (user_id) DO UPDATE SET
                full_name = EXCLUDED.full_name,
                headline = EXCLUDED.headline,
                target_roles = EXCLUDED.target_roles,
                preferred_locations = EXCLUDED.preferred_locations,
                skills = EXCLUDED.skills,
                parsed_resume_text = EXCLUDED.parsed_resume_text,
                github_url = EXCLUDED.github_url,
                linkedin_url = EXCLUDED.linkedin_url,
                portfolio_url = EXCLUDED.portfolio_url,
                briefing_enabled = EXCLUDED.briefing_enabled,
                briefing_hour_ist = EXCLUDED.briefing_hour_ist,
                briefing_email = EXCLUDED.briefing_email,
                webhook_url = EXCLUDED.webhook_url,
                profile_embedding = EXCLUDED.profile_embedding,
                updated_at = NOW()
            RETURNING user_id, full_name, headline, target_roles, preferred_locations, skills,
                      github_url, linkedin_url, portfolio_url, briefing_enabled, briefing_hour_ist, briefing_email, webhook_url, updated_at`,
            [
                profile.userId, profile.fullName || null, profile.headline || null,
                JSON.stringify(profile.targetRoles), JSON.stringify(profile.preferredLocations), JSON.stringify(profile.skills),
                profile.parsedResumeText || null, profile.githubUrl || null, profile.linkedinUrl || null, profile.portfolioUrl || null,
                profile.briefingEnabled, profile.briefingHourIst, profile.briefingEmail || null, profile.webhookUrl || null,
                toPgVector(embedding)
            ]
        );
        const saved = { ...profile, ...res.rows[0] };
        if (redis?.isReady?.()) await redis.set(L1_PREFIX + profile.userId, saved, L1_PROFILE_TTL_SEC).catch(() => {});
        return { storage: 'postgres_pgvector', profile: saved };
    }

    const fb = readFallback(opts.fallbackFile);
    const saved = { ...profile, updatedAt: new Date().toISOString() };
    fb.profiles[profile.userId] = { ...saved, _embedding: embedding };
    writeFallback(fb, opts.fallbackFile);
    if (redis?.isReady?.()) await redis.set(L1_PREFIX + profile.userId, saved, L1_PROFILE_TTL_SEC).catch(() => {});
    return { storage: 'json_fallback', profile: saved };
}

async function getCareerProfile(userId, opts = {}) {
    if (!userId) return null;
    const redis = opts.redisClient;

    // L1 cache read
    if (redis?.isReady?.()) {
        try {
            const cached = await redis.get(L1_PREFIX + userId);
            if (cached) return cached;
        } catch {}
    }

    // L2 Postgres read
    if (await ensurePg()) {
        const res = await pgPool.query(
            `SELECT user_id AS "userId", full_name AS "fullName", headline, target_roles AS "targetRoles",
                    preferred_locations AS "preferredLocations", skills, parsed_resume_text AS "parsedResumeText",
                    github_url AS "githubUrl", linkedin_url AS "linkedinUrl", portfolio_url AS "portfolioUrl",
                    briefing_enabled AS "briefingEnabled", briefing_hour_ist AS "briefingHourIst",
                    briefing_email AS "briefingEmail", webhook_url AS "webhookUrl", updated_at AS "updatedAt"
             FROM pi_career_profiles WHERE user_id = $1`,
            [userId]
        );
        const row = res.rows[0] || null;
        if (row && redis?.isReady?.()) await redis.set(L1_PREFIX + userId, row, L1_PROFILE_TTL_SEC).catch(() => {});
        return row;
    }

    // Fallback read
    const fb = readFallback(opts.fallbackFile);
    const raw = fb.profiles[userId];
    if (!raw) return null;
    const { _embedding, ...clean } = raw;
    if (redis?.isReady?.()) await redis.set(L1_PREFIX + userId, clean, L1_PROFILE_TTL_SEC).catch(() => {});
    return clean;
}

async function upsertUserProject(rawInput, opts = {}) {
    const project = UserProjectSchema.parse(rawInput);
    const embedText = `${project.title}\n${project.techStack.join(', ')}\n${project.summary}`;
    const embedding = await generateEmbedding(embedText);

    if (await ensurePg()) {
        const res = await pgPool.query(
            `INSERT INTO pi_user_projects (user_id, title, summary, tech_stack, repo_url, live_url, metrics_verified, embedding)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8::vector)
             RETURNING id, user_id AS "userId", title, summary, tech_stack AS "techStack", repo_url AS "repoUrl", live_url AS "liveUrl", metrics_verified AS "metricsVerified", created_at AS "createdAt"`,
            [
                project.userId, project.title, project.summary,
                JSON.stringify(project.techStack), project.repoUrl || null, project.liveUrl || null,
                JSON.stringify(project.metricsVerified), toPgVector(embedding)
            ]
        );
        return { storage: 'postgres_pgvector', project: res.rows[0] };
    }

    const fb = readFallback(opts.fallbackFile);
    const saved = {
        id: crypto.randomUUID(),
        ...project,
        createdAt: new Date().toISOString()
    };
    fb.projects.push({ ...saved, _embedding: embedding });
    writeFallback(fb, opts.fallbackFile);
    return { storage: 'json_fallback', project: saved };
}

/**
 * Semantic RAG retrieval: returns top-K user projects matching a Job Description (JD)
 */
async function searchRelevantProjects({ userId, jdText, topK = 3 }, opts = {}) {
    const safeK = Math.min(8, Math.max(1, Number(topK) || 3));
    if (!userId || !jdText) return [];
    const queryVec = await generateEmbedding(jdText);

    if (await ensurePg()) {
        const res = await pgPool.query(
            `SELECT id, title, summary, tech_stack AS "techStack", repo_url AS "repoUrl",
                    live_url AS "liveUrl", metrics_verified AS "metricsVerified",
                    ROUND((1 - (embedding <=> $2::vector))::numeric, 4) AS similarity
             FROM pi_user_projects
             WHERE user_id = $1 AND embedding IS NOT NULL
             ORDER BY embedding <=> $2::vector ASC
             LIMIT $3`,
            [userId, toPgVector(queryVec), safeK]
        );
        return res.rows.map(r => ({ ...r, similarity: Number(r.similarity) || 0 }));
    }

    // Hybrid fallback: cosine similarity + lexical tech-stack overlap
    const fb = readFallback(opts.fallbackFile);
    const mine = fb.projects.filter(p => p.userId === userId);
    const scored = mine.map(p => {
        const vecScore = cosineSimilarity(queryVec, p._embedding || []);
        const textScore = lexicalOverlapScore(jdText, `${p.title} ${(p.techStack || []).join(' ')} ${p.summary}`);
        const { _embedding, ...clean } = p;
        return {
            ...clean,
            similarity: Number((vecScore * 0.55 + textScore * 0.45).toFixed(4))
        };
    });
    return scored.sort((a, b) => b.similarity - a.similarity).slice(0, safeK);
}

async function listBriefingEligibleUsers(opts = {}) {
    if (await ensurePg()) {
        const res = await pgPool.query(
            `SELECT p.user_id AS "userId", p.full_name AS "fullName", p.headline, p.target_roles AS "targetRoles",
                    p.preferred_locations AS "preferredLocations", p.skills, p.briefing_email AS "briefingEmail",
                    p.webhook_url AS "webhookUrl", p.briefing_hour_ist AS "briefingHourIst", u.email AS "accountEmail"
             FROM pi_career_profiles p
             LEFT JOIN users u ON u.id = p.user_id
             WHERE p.briefing_enabled = TRUE`
        );
        return res.rows;
    }
    const fb = readFallback(opts.fallbackFile);
    return Object.values(fb.profiles)
        .filter(p => p.briefingEnabled !== false)
        .map(({ _embedding, ...clean }) => clean);
}

async function recordOutreach(rawInput, opts = {}) {
    const rec = OutreachRecordSchema.parse(rawInput);

    if (await ensurePg()) {
        const res = await pgPool.query(
            `INSERT INTO pi_outreach_records (
                user_id, job_id, job_url, company, role_title, channel, recipient_name, recipient_role,
                recipient_email, subject, body, connection_note, pitch_deck, jd_analysis,
                matched_project_ids, critic_report, status, approval_token_hash, approval_expires_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
            RETURNING id, user_id AS "userId", company, role_title AS "roleTitle", channel, status, created_at AS "createdAt"`,
            [
                rec.userId, rec.jobId || null, rec.jobUrl || null, rec.company, rec.roleTitle, rec.channel,
                rec.recipientName || null, rec.recipientRole || null, rec.recipientEmail || null,
                rec.subject || null, rec.body || null, rec.connectionNote || null,
                rec.pitchDeck ? JSON.stringify(rec.pitchDeck) : null,
                rec.jdAnalysis ? JSON.stringify(rec.jdAnalysis) : null,
                JSON.stringify(rec.matchedProjectIds || []),
                rec.criticReport ? JSON.stringify(rec.criticReport) : null,
                rec.status, rec.approvalTokenHash || null, rec.approvalExpiresAt || null
            ]
        );
        return { storage: 'postgres_pgvector', record: res.rows[0] };
    }

    const fb = readFallback(opts.fallbackFile);
    const saved = { id: crypto.randomUUID(), ...rec, followUpCount: 0, sentAt: null, repliedAt: null, followUpDueAt: null, createdAt: new Date().toISOString() };
    fb.outreach.push(saved);
    writeFallback(fb, opts.fallbackFile);
    return { storage: 'json_fallback', record: saved };
}

async function markOutreachSent(outreachId, followUpDays = 4, opts = {}) {
    const due = new Date(Date.now() + followUpDays * 24 * 60 * 60 * 1000).toISOString();
    if (await ensurePg()) {
        const res = await pgPool.query(
            `UPDATE pi_outreach_records
             SET status = 'sent', sent_at = NOW(), follow_up_due_at = $2
             WHERE id = $1
             RETURNING id, company, role_title AS "roleTitle", status, sent_at AS "sentAt", follow_up_due_at AS "followUpDueAt"`,
            [outreachId, due]
        );
        return res.rows[0] || null;
    }
    const fb = readFallback(opts.fallbackFile);
    const rec = fb.outreach.find(r => r.id === outreachId);
    if (!rec) return null;
    rec.status = 'sent';
    rec.sentAt = new Date().toISOString();
    rec.followUpDueAt = due;
    writeFallback(fb, opts.fallbackFile);
    return rec;
}

async function getDueFollowUps(limit = 50, opts = {}) {
    const nowIso = new Date().toISOString();
    if (await ensurePg()) {
        const res = await pgPool.query(
            `SELECT id, user_id AS "userId", company, role_title AS "roleTitle", channel,
                    recipient_name AS "recipientName", recipient_email AS "recipientEmail",
                    subject, body, sent_at AS "sentAt", follow_up_count AS "followUpCount"
             FROM pi_outreach_records
             WHERE status = 'sent' AND replied_at IS NULL AND follow_up_count < 2 AND follow_up_due_at <= NOW()
             ORDER BY follow_up_due_at ASC
             LIMIT $1`,
            [limit]
        );
        return res.rows;
    }
    const fb = readFallback(opts.fallbackFile);
    return fb.outreach
        .filter(r => r.status === 'sent' && !r.repliedAt && (r.followUpCount || 0) < 2 && r.followUpDueAt && r.followUpDueAt <= nowIso)
        .slice(0, limit);
}

async function saveFollowUpDraft(outreachId, draftText, nextDueDays = 5, opts = {}) {
    const nextDue = new Date(Date.now() + nextDueDays * 24 * 60 * 60 * 1000).toISOString();
    if (await ensurePg()) {
        await pgPool.query(
            `UPDATE pi_outreach_records
             SET follow_up_draft = $2, follow_up_count = follow_up_count + 1, follow_up_due_at = $3
             WHERE id = $1`,
            [outreachId, draftText, nextDue]
        );
        return true;
    }
    const fb = readFallback(opts.fallbackFile);
    const rec = fb.outreach.find(r => r.id === outreachId);
    if (!rec) return false;
    rec.followUpDraft = draftText;
    rec.followUpCount = (rec.followUpCount || 0) + 1;
    rec.followUpDueAt = nextDue;
    writeFallback(fb, opts.fallbackFile);
    return true;
}

async function getOutreachHistory(userId, limit = 15, opts = {}) {
    if (!userId) return [];
    if (await ensurePg()) {
        const res = await pgPool.query(
            `SELECT id, company, role_title AS "roleTitle", channel, status,
                    subject, sent_at AS "sentAt", replied_at AS "repliedAt", recruiter_response AS "recruiterResponse",
                    follow_up_count AS "followUpCount", created_at AS "createdAt"
             FROM pi_outreach_records
             WHERE user_id = $1
             ORDER BY created_at DESC
             LIMIT $2`,
            [userId, limit]
        );
        return res.rows;
    }
    const fb = readFallback(opts.fallbackFile);
    return fb.outreach.filter(r => r.userId === userId).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, limit);
}

async function saveDailyBriefing({ userId, briefingDate, items, emailStatus, webhookStatus }, opts = {}) {
    if (await ensurePg()) {
        const res = await pgPool.query(
            `INSERT INTO pi_daily_briefings (user_id, briefing_date, job_count, items, email_status, webhook_status, sent_at)
             VALUES ($1,$2,$3,$4,$5,$6, NOW())
             ON CONFLICT (user_id, briefing_date) DO UPDATE SET
                 job_count = EXCLUDED.job_count,
                 items = EXCLUDED.items,
                 email_status = EXCLUDED.email_status,
                 webhook_status = EXCLUDED.webhook_status,
                 sent_at = NOW()
             RETURNING id, user_id AS "userId", briefing_date AS "briefingDate", job_count AS "jobCount"`,
            [userId, briefingDate, items.length, JSON.stringify(items), emailStatus, webhookStatus]
        );
        return res.rows[0];
    }
    const fb = readFallback(opts.fallbackFile);
    const existingIdx = fb.briefings.findIndex(b => b.userId === userId && b.briefingDate === briefingDate);
    const row = { id: crypto.randomUUID(), userId, briefingDate, jobCount: items.length, items, emailStatus, webhookStatus, sentAt: new Date().toISOString() };
    if (existingIdx >= 0) fb.briefings[existingIdx] = row;
    else fb.briefings.push(row);
    writeFallback(fb, opts.fallbackFile);
    return row;
}

// ---------------------------------------------------------------------------
// LangChain.js RAG & Memory Tools (plug directly into Pi Agent `bindTools`)
// ---------------------------------------------------------------------------

function createMemoryTools({ userId, redisClient, fallbackFile } = {}) {
    const opts = { redisClient, fallbackFile };

    const retrieveRelevantProjectsTool = tool(
        async (input) => {
            const projects = await searchRelevantProjects({ userId, jdText: input.jdText, topK: input.topK || 3 }, opts);
            return JSON.stringify({
                tool: 'retrieve_relevant_projects',
                userId: userId || null,
                matches: projects
            });
        },
        {
            name: 'retrieve_relevant_projects',
            description: 'RAG tool: semantically retrieve the user\'s most relevant projects from persistent L2 memory (PostgreSQL/pgvector) matching a target Job Description.',
            schema: z.object({
                jdText: z.string().min(5).max(5000).describe('Target job description or required tech stack text'),
                topK: z.number().int().min(1).max(6).optional().describe('Number of matching projects to return (default 3)')
            })
        }
    );

    const getCareerProfileTool = tool(
        async () => {
            const profile = await getCareerProfile(userId, opts);
            return JSON.stringify({
                tool: 'get_career_profile',
                found: Boolean(profile),
                profile
            });
        },
        {
            name: 'get_career_profile',
            description: 'Fetch the user\'s persistent career profile (skills, target roles, GitHub/portfolio URLs, parsed resume summary) from L1 Redis / L2 Postgres.',
            schema: z.object({})
        }
    );

    const getOutreachHistoryTool = tool(
        async (input) => {
            const records = await getOutreachHistory(userId, input.limit || 10, opts);
            return JSON.stringify({
                tool: 'get_outreach_history',
                total: records.length,
                records
            });
        },
        {
            name: 'get_outreach_history',
            description: 'Fetch past outreach drafts, sent applications, follow-up counts, and recruiter responses so Pi avoids duplicate outreach.',
            schema: z.object({
                limit: z.number().int().min(1).max(25).optional().describe('Maximum records to return (default 10)')
            })
        }
    );

    return [retrieveRelevantProjectsTool, getCareerProfileTool, getOutreachHistoryTool];
}

module.exports = {
    EMBEDDING_DIM,
    CareerProfileSchema,
    UserProjectSchema,
    OutreachRecordSchema,
    computeLocalHashedEmbedding,
    generateEmbedding,
    upsertCareerProfile,
    getCareerProfile,
    upsertUserProject,
    searchRelevantProjects,
    listBriefingEligibleUsers,
    recordOutreach,
    markOutreachSent,
    getDueFollowUps,
    saveFollowUpDraft,
    getOutreachHistory,
    saveDailyBriefing,
    createMemoryTools
};
