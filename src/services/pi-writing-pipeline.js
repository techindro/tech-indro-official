'use strict';

/**
 * Phase 2: JD-Aware Dynamic 3-Step Multi-Agent Writing Pipeline
 *
 * Replaces static outreach templates with a structured LangChain.js pipeline:
 *   1. JD Analyzer      — Extracts requirements, pain points, keywords, seniority
 *   2. Tailored Writer  — Connects matched L2 RAG projects to JD pain points
 *                         (Cold Email + <=300-char LinkedIn Kit + 3-Slide Pitch Deck)
 *   3. Human-Tone Critic — Removes robotic/AI buzzwords, tightens phrasing,
 *                          enforces length limits, returns transparent audit report
 *
 * Reuses pi-agent.js's provider factory, failover model, and circuit breaker.
 */

const { z } = require('zod');
const { tool } = require('@langchain/core/tools');
const { SystemMessage, HumanMessage } = require('@langchain/core/messages');
const piMemory = require('./pi-memory');
const piAgent = require('./pi-agent');

// ---------------------------------------------------------------------------
// Strict Zod Output Schemas
// ---------------------------------------------------------------------------

const JdAnalysisSchema = z.object({
    company: z.string(),
    roleTitle: z.string(),
    seniority: z.enum(['intern', 'junior', 'mid', 'senior', 'lead', 'unknown']),
    coreSkills: z.array(z.string()).max(12),
    painPoints: z.array(z.string()).max(5),
    keywords: z.array(z.string()).max(12),
    summary: z.string()
});

const SlideSchema = z.object({
    slideNumber: z.number().int().min(1).max(3),
    title: z.string(),
    subtitle: z.string(),
    bullets: z.array(z.string()).min(1).max(4),
    speakerNotes: z.string()
});

const OutreachDraftSchema = z.object({
    email: z.object({
        subject: z.string(),
        body: z.string(),
        followUpBody: z.string()
    }),
    linkedin: z.object({
        connectionNote: z.string().max(300),
        referralDm: z.string(),
        followUpDm: z.string()
    }),
    pitchDeck: z.object({
        topic: z.string(),
        audience: z.string(),
        slideCount: z.number().int(),
        slides: z.array(SlideSchema).min(3).max(3)
    })
});

// ---------------------------------------------------------------------------
// Buzzword Scrubber & Deterministic Fallback Helpers
// ---------------------------------------------------------------------------

const BANNED_BUZZWORDS = [
    /\bdelve(?:s|d|ing)?\b/gi,
    /\bleverage(?:s|d|ing)?\b/gi,
    /\bthrive(?:s|d|ing)?\b/gi,
    /\bsynerg(?:y|ies|istic)\b/gi,
    /\bcutting[- ]edge\b/gi,
    /\bpassionate\b/gi,
    /\brockstar\b/gi,
    /\bgame[- ]chang(?:er|ing)\b/gi,
    /\bimpressed by your work\b/gi,
    /\bwould love to pick your brain\b/gi,
    /\bI hope this email finds you well\b/gi,
    /\btapestry\b/gi,
    /\bunleash\b/gi
];

const KNOWN_SKILLS = [
    'python', 'javascript', 'typescript', 'react', 'next.js', 'node.js', 'node', 'express',
    'fastapi', 'django', 'postgresql', 'postgres', 'mongodb', 'redis', 'kafka', 'docker',
    'kubernetes', 'aws', 'gcp', 'graphql', 'rest', 'sql', 'java', 'go', 'c++', 'langchain',
    'pytorch', 'tensorflow', 'llm', 'rag', 'pgvector', 'playwright', 'bullmq', 'flutter'
];

function scrubBuzzwords(text) {
    let cleaned = String(text || '');
    const removed = [];
    for (const re of BANNED_BUZZWORDS) {
        const match = cleaned.match(re);
        if (match) {
            removed.push(...match.map(m => m.toLowerCase()));
            cleaned = cleaned.replace(re, '').replace(/\s{2,}/g, ' ');
        }
    }
    // Replace excessive em-dashes with plain hyphens/commas
    cleaned = cleaned.replace(/\s*—\s*/g, ' - ').replace(/\s+([.,!?])/g, '$1').trim();
    return { cleaned, removed: [...new Set(removed)] };
}

function clampText(text, maxLen) {
    const s = String(text || '').trim();
    if (s.length <= maxLen) return s;
    return s.slice(0, maxLen - 3).replace(/\s+\S*$/, '') + '...';
}

function wordCount(text) {
    return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

async function invokeStructuredLLM(systemPrompt, userPrompt) {
    const initial = piAgent.createChatModel ? piAgent.createChatModel() : null;
    if (!initial) return { json: null, modelUsed: null };

    const candidates = [initial];
    if (initial.fallbackModelName && piAgent.createChatModel) {
        const fb = piAgent.createChatModel(initial.fallbackModelName);
        if (fb) candidates.push(fb);
    }

    for (const llm of candidates) {
        try {
            const res = await llm.model.invoke([
                new SystemMessage(systemPrompt),
                new HumanMessage(userPrompt)
            ]);
            const raw = typeof res.content === 'string'
                ? res.content
                : Array.isArray(res.content) ? res.content.map(c => c.text || '').join('') : '';
            const json = piAgent.safeJsonParse ? piAgent.safeJsonParse(raw) : JSON.parse(raw);
            if (json) return { json, modelUsed: llm.modelName };
        } catch (err) {
            if (piAgent.tripCircuit) piAgent.tripCircuit(llm.provider, err.message);
        }
    }
    return { json: null, modelUsed: null };
}

// ---------------------------------------------------------------------------
// Step 1: JD Analyzer
// ---------------------------------------------------------------------------

function deterministicAnalyzeJd({ jdText, company, roleTitle }) {
    const low = String(jdText || '').toLowerCase();
    const coreSkills = KNOWN_SKILLS.filter(s => low.includes(s)).slice(0, 8);
    const seniority = /\bintern(?:ship)?\b/.test(low) ? 'intern'
        : /\b(lead|staff|principal)\b/.test(low) ? 'lead'
        : /\bsenior|sr\./.test(low) ? 'senior'
        : /\bjunior|fresher|entry/.test(low) ? 'junior'
        : 'mid';

    const painPoints = [];
    if (/(scal|high traffic|latency|performance)/.test(low)) painPoints.push('Scaling reliability and keeping API latency low');
    if (/(ship fast|ownership|0 to 1|mvp|startup)/.test(low)) painPoints.push('Shipping reliable features quickly with minimal hand-holding');
    if (/(ai|llm|rag|automation)/.test(low)) painPoints.push('Turning LLM workflows into dependable production features');
    if (/(ui|frontend|ux|dashboard|design)/.test(low)) painPoints.push('Building clean, responsive interfaces users trust');
    if (painPoints.length === 0) painPoints.push('Delivering clean, maintainable code matching core stack needs');

    return JdAnalysisSchema.parse({
        company: company || 'Target Company',
        roleTitle: roleTitle || 'Software Engineer',
        seniority,
        coreSkills: coreSkills.length ? coreSkills : ['full-stack development'],
        painPoints,
        keywords: coreSkills.slice(0, 6),
        summary: `${roleTitle || 'Role'} at ${company || 'target team'} focusing on ${(coreSkills.slice(0, 4).join(', ') || 'core engineering')}.`
    });
}

async function analyzeJobDescription({ jdText, company, roleTitle }) {
    const sys = [
        'You are a staff technical recruiter analyzing a Job Description.',
        'Extract ONLY facts present in the JD — never invent metrics or stack items.',
        'Return strictly valid JSON matching:',
        '{"company":"string","roleTitle":"string","seniority":"intern|junior|mid|senior|lead|unknown","coreSkills":["..."],"painPoints":["..."],"keywords":["..."],"summary":"1 concise sentence"}'
    ].join('\n');
    const usr = `Company hint: ${company || ''}\nRole hint: ${roleTitle || ''}\nJD:\n${String(jdText || '').slice(0, 4000)}`;

    const { json, modelUsed } = await invokeStructuredLLM(sys, usr);
    if (json) {
        try {
            return { analysis: JdAnalysisSchema.parse({ ...json, company: json.company || company || 'Target Company', roleTitle: json.roleTitle || roleTitle || 'Software Engineer' }), modelUsed };
        } catch {}
    }
    return { analysis: deterministicAnalyzeJd({ jdText, company, roleTitle }), modelUsed: 'deterministic' };
}

// ---------------------------------------------------------------------------
// Step 2: Tailored Outreach Writer (grounded strictly in L2 RAG projects)
// ---------------------------------------------------------------------------

function deterministicWriteOutreach({ analysis, profile, matchedProjects, recipientName, recipientRole }) {
    const name = profile?.fullName || '[Your Name]';
    const topProj = matchedProjects[0];
    const projLine = topProj
        ? `I recently built ${topProj.title}${topProj.techStack?.length ? ` (${topProj.techStack.slice(0, 4).join(', ')})` : ''} - ${clampText(topProj.summary, 110)}${topProj.repoUrl ? ` (${topProj.repoUrl})` : ''}.`
        : `My core stack covers ${(profile?.skills?.slice(0, 4).join(', ') || analysis.coreSkills.slice(0, 3).join(', '))}.`;

    const greeting = recipientName ? `Hi ${recipientName},` : `Hi ${analysis.company} team,`;
    const isFounder = /founder|ceo|cto/i.test(recipientRole || '');
    const emailSubject = isFounder
        ? `${analysis.roleTitle} at ${analysis.company} - ${name}`
        : `Application: ${analysis.roleTitle} (${name})`;

    const painPoint = (Array.isArray(analysis.painPoints) && analysis.painPoints[0])
        ? analysis.painPoints[0]
        : 'shipping clean, dependable engineering work';
    const primarySkill = (Array.isArray(analysis.coreSkills) && analysis.coreSkills[0])
        ? analysis.coreSkills[0]
        : 'core engineering';

    const emailBody = [
        greeting,
        '',
        `I saw the ${analysis.roleTitle} opening at ${analysis.company}, especially the focus on ${painPoint.toLowerCase()}.`,
        '',
        projLine,
        '',
        `If your team is reviewing candidates right now, I would appreciate a short 10-minute chat to walk through how I work.`,
        '',
        'Thanks,',
        name,
        profile?.githubUrl || profile?.portfolioUrl || ''
    ].filter(Boolean).join('\n');

    const followUpBody = `Hi ${recipientName || 'there'},\n\nFollowing up once on my note regarding ${analysis.roleTitle} at ${analysis.company}. Happy to share a quick demo${topProj ? ` of ${topProj.title}` : ''} if helpful.\n\nThanks,\n${name}`;

    const connectionNote = clampText(
        `Hi ${recipientName || 'there'}, I'm ${name}, applying for ${analysis.roleTitle} at ${analysis.company}${topProj ? ` after building ${topProj.title}` : ''}. Would appreciate connecting.`,
        290
    );

    const referralDm = [
        `Hi ${recipientName || 'there'}, thanks for connecting.`,
        '',
        `I'm applying for ${analysis.roleTitle} at ${analysis.company}. ${projLine}`,
        '',
        `If my work fits, could you refer me or point me to what the team values most? Resume: [Paste Public Resume PDF Link]`,
        '',
        `Thanks,`,
        name
    ].join('\n');

    const followUpDm = `Hi ${recipientName || 'there'}, checking in once on my referral note for ${analysis.roleTitle} at ${analysis.company}. Totally fine if your week is packed.`;

    const pitchDeck = {
        topic: `${analysis.roleTitle} Pitch — ${analysis.company}`,
        audience: `${analysis.company} Hiring Team`,
        slideCount: 3,
        slides: [
            {
                slideNumber: 1,
                title: `Why ${analysis.roleTitle} at ${analysis.company}`,
                subtitle: `${name} | Stack Fit`,
                bullets: [
                    `Target focus: ${painPoint}`,
                    `Matching skills: ${(analysis.coreSkills || []).slice(0, 5).join(', ') || primarySkill}`,
                    topProj ? `Proof of work: ${topProj.title}` : 'Direct hands-on engineering focus'
                ],
                speakerNotes: `Lead directly with ${analysis.company}'s core need instead of a long bio.`
            },
            {
                slideNumber: 2,
                title: topProj ? `Project Fit: ${topProj.title}` : 'Relevant Technical Work',
                subtitle: topProj?.repoUrl || 'Working implementation details',
                bullets: topProj
                    ? [
                        clampText(topProj.summary, 95),
                        `Built with: ${(topProj.techStack || []).slice(0, 5).join(', ') || 'core stack'}`,
                        topProj.liveUrl ? `Live demo: ${topProj.liveUrl}` : 'Walkthrough ready for live review'
                    ]
                    : [
                        `Hands-on experience across ${analysis.coreSkills.slice(0, 4).join(', ')}`,
                        'Comfortable owning features from API to UI',
                        'Focused on edge cases and clean tests'
                    ],
                speakerNotes: 'Explain one concrete trade-off or bug you solved while building this.'
            },
            {
                slideNumber: 3,
                title: 'First 30 Days & Next Step',
                subtitle: 'How I can contribute early',
                bullets: [
                    `Ramp quickly on ${analysis.company}'s ${primarySkill} workflows`,
                    'Ship small scoped fixes and features in week one',
                    'Happy to do a quick technical pairing or task walkthrough'
                ],
                speakerNotes: 'Close cleanly with a concrete low-friction ask.'
            }
        ]
    };

    return OutreachDraftSchema.parse({
        email: { subject: emailSubject, body: emailBody, followUpBody },
        linkedin: { connectionNote, referralDm, followUpDm },
        pitchDeck
    });
}

async function writeTailoredOutreach({ analysis, profile, matchedProjects, recipientName, recipientRole }) {
    const sys = [
        'You write direct, human-sounding outreach for Indian engineers applying to tech roles.',
        'STRICT GROUNDING: Use ONLY the user\'s real profile and matchedProjects provided below. NEVER invent metrics, users, percentages, college names, or URLs.',
        'No emojis, no AI buzzwords (no delve, leverage, thrive, synergy, cutting-edge, passionate, rockstar).',
        'Keep email body under 115 words and linkedin.connectionNote strictly under 285 characters.',
        'Return ONLY valid JSON with exact structure:',
        '{"email":{"subject":"...","body":"...","followUpBody":"..."},"linkedin":{"connectionNote":"...","referralDm":"...","followUpDm":"..."},"pitchDeck":{"topic":"...","audience":"...","slideCount":3,"slides":[{"slideNumber":1,"title":"...","subtitle":"...","bullets":["...","...","..."],"speakerNotes":"..."},{"slideNumber":2,"title":"...","subtitle":"...","bullets":["...","...","..."],"speakerNotes":"..."},{"slideNumber":3,"title":"...","subtitle":"...","bullets":["...","...","..."],"speakerNotes":"..."}]}}'
    ].join('\n');

    const usr = JSON.stringify({
        jdAnalysis: analysis,
        recipientName: recipientName || '',
        recipientRole: recipientRole || 'Engineering Manager / Founder',
        userProfile: profile ? {
            fullName: profile.fullName,
            skills: profile.skills,
            githubUrl: profile.githubUrl,
            portfolioUrl: profile.portfolioUrl
        } : null,
        matchedProjects: matchedProjects.map(p => ({
            title: p.title,
            summary: p.summary,
            techStack: p.techStack,
            repoUrl: p.repoUrl,
            liveUrl: p.liveUrl,
            metricsVerified: p.metricsVerified
        }))
    });

    const { json, modelUsed } = await invokeStructuredLLM(sys, usr);
    if (json) {
        try {
            if (json.linkedin?.connectionNote) {
                json.linkedin.connectionNote = clampText(json.linkedin.connectionNote, 295);
            }
            if (json.pitchDeck) json.pitchDeck.slideCount = 3;
            return { draft: OutreachDraftSchema.parse(json), modelUsed };
        } catch {}
    }
    return {
        draft: deterministicWriteOutreach({ analysis, profile, matchedProjects, recipientName, recipientRole }),
        modelUsed: 'deterministic'
    };
}

// ---------------------------------------------------------------------------
// Step 3: Human-Tone Critic (buzzword removal + conciseness + authenticity gate)
// ---------------------------------------------------------------------------

async function critiqueAndRefine({ draft, analysis }) {
    const removedAll = [];
    const edits = [];

    const scrubField = (val, label) => {
        const { cleaned, removed } = scrubBuzzwords(val);
        if (removed.length) {
            removedAll.push(...removed);
            edits.push(`Removed buzzword(s) from ${label}: ${removed.join(', ')}`);
        }
        return cleaned;
    };

    const refined = {
        email: {
            subject: scrubField(draft.email.subject, 'email.subject'),
            body: scrubField(draft.email.body, 'email.body'),
            followUpBody: scrubField(draft.email.followUpBody, 'email.followUpBody')
        },
        linkedin: {
            connectionNote: clampText(scrubField(draft.linkedin.connectionNote, 'linkedin.connectionNote'), 295),
            referralDm: scrubField(draft.linkedin.referralDm, 'linkedin.referralDm'),
            followUpDm: scrubField(draft.linkedin.followUpDm, 'linkedin.followUpDm')
        },
        pitchDeck: {
            ...draft.pitchDeck,
            slides: draft.pitchDeck.slides.map(s => ({
                ...s,
                title: scrubField(s.title, `slide${s.slideNumber}.title`),
                bullets: s.bullets.map(b => scrubField(b, `slide${s.slideNumber}.bullet`))
            }))
        }
    };

    // Optional LLM micro-critic only if email runs too long (>135 words)
    const wc = wordCount(refined.email.body);
    let criticModel = 'deterministic_critic';
    if (wc > 135) {
        const { json, modelUsed } = await invokeStructuredLLM(
            'You are a strict editor. Trim this cold email under 110 words while keeping all concrete facts and keeping the tone plain and human. Return ONLY JSON: {"body":"..."}.',
            `Company: ${analysis.company}\nEmail:\n${refined.email.body}`
        );
        if (json?.body) {
            const { cleaned } = scrubBuzzwords(json.body);
            refined.email.body = cleaned;
            criticModel = modelUsed;
            edits.push(`Tightened email from ${wc} to ${wordCount(cleaned)} words`);
        }
    }

    const finalWc = wordCount(refined.email.body);
    const noteLen = refined.linkedin.connectionNote.length;
    const score = Math.max(
        60,
        100 - removedAll.length * 6 - (finalWc > 130 ? 12 : 0) - (noteLen > 295 ? 10 : 0)
    );

    return {
        draft: OutreachDraftSchema.parse(refined),
        criticReport: {
            criticScore: score,
            emailWordCount: finalWc,
            linkedinNoteLength: noteLen,
            removedBuzzwords: [...new Set(removedAll)],
            editsApplied: edits,
            model: criticModel,
            approved: finalWc <= 150 && noteLen <= 300
        }
    };
}

// ---------------------------------------------------------------------------
// Full 3-Step Orchestrator
// ---------------------------------------------------------------------------

async function runWritingPipeline({
    userId,
    jdText,
    company,
    roleTitle,
    recipientName,
    recipientRole,
    jobUrl,
    redisClient,
    fallbackFile
}) {
    const startedAt = Date.now();
    const memOpts = { redisClient, fallbackFile };

    // Step 1: JD Analysis
    const { analysis, modelUsed: analyzerModel } = await analyzeJobDescription({ jdText, company, roleTitle });

    // RAG Step: Persistent L1/L2 Profile + Top Matching Projects
    const profile = userId ? await piMemory.getCareerProfile(userId, memOpts) : null;
    const ragQuery = `${analysis.roleTitle} ${analysis.company} ${analysis.coreSkills.join(' ')} ${jdText || ''}`;
    const matchedProjects = userId
        ? await piMemory.searchRelevantProjects({ userId, jdText: ragQuery, topK: 3 }, memOpts)
        : [];

    // Step 2: Tailored Writer (Cold Email + LinkedIn Kit + 3-Slide Deck)
    const { draft: rawDraft, modelUsed: writerModel } = await writeTailoredOutreach({
        analysis,
        profile,
        matchedProjects,
        recipientName,
        recipientRole
    });

    // Step 3: Human-Tone Critic
    const { draft: finalDraft, criticReport } = await critiqueAndRefine({ draft: rawDraft, analysis });

    return {
        success: true,
        pipeline: 'jd_analyze -> rag_projects -> tailored_writer -> human_tone_critic',
        models: { analyzer: analyzerModel, writer: writerModel, critic: criticReport.model },
        latencyMs: Date.now() - startedAt,
        jdAnalysis: analysis,
        matchedProjects: matchedProjects.map(p => ({
            id: p.id,
            title: p.title,
            techStack: p.techStack,
            repoUrl: p.repoUrl,
            similarity: p.similarity
        })),
        jobUrl: jobUrl || null,
        draft: finalDraft,
        criticReport
    };
}

// ---------------------------------------------------------------------------
// LangChain.js Tool Wrappers
// ---------------------------------------------------------------------------

function createWritingPipelineTools({ userId, redisClient, fallbackFile } = {}) {
    const analyzeJdTool = tool(
        async (input) => {
            const res = await analyzeJobDescription(input);
            return JSON.stringify(res.analysis);
        },
        {
            name: 'analyze_job_description',
            description: 'Analyze a Job Description (JD) to extract core technical skills, seniority, pain points, and role keywords.',
            schema: z.object({
                jdText: z.string().min(10).max(5000).describe('Full or partial job description text'),
                company: z.string().max(160).optional(),
                roleTitle: z.string().max(160).optional()
            })
        }
    );

    const tailoredPackTool = tool(
        async (input) => {
            const out = await runWritingPipeline({
                userId,
                ...input,
                redisClient,
                fallbackFile
            });
            return JSON.stringify(out);
        },
        {
            name: 'generate_tailored_outreach_pack',
            description: 'Run the full 3-step JD-aware pipeline (JD Analyzer + L2 RAG Project Match + Human-Tone Critic) to create a tailored cold email, <300-char LinkedIn referral kit, and 3-slide pitch deck.',
            schema: z.object({
                jdText: z.string().min(10).max(5000).describe('Target job description'),
                company: z.string().max(160).optional(),
                roleTitle: z.string().max(160).optional(),
                recipientName: z.string().max(120).optional(),
                recipientRole: z.string().max(120).optional(),
                jobUrl: z.string().max(600).optional()
            })
        }
    );

    return [analyzeJdTool, tailoredPackTool];
}

module.exports = {
    JdAnalysisSchema,
    OutreachDraftSchema,
    scrubBuzzwords,
    analyzeJobDescription,
    writeTailoredOutreach,
    critiqueAndRefine,
    runWritingPipeline,
    createWritingPipelineTools
};
