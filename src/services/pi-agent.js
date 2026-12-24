'use strict';

/**
 * Pi Agent — LangChain.js Tool-Calling Career & Outreach Agent
 *
 * Architecture:
 * - Single source of truth for Zod-validated LangChain tools (`@langchain/core/tools`)
 * - Provider-agnostic ChatModel factory (OpenAI -> Groq -> Gemini) using real key validation
 * - Bounded ReAct tool-calling loop with per-step latency telemetry and error recovery
 * - Per-session sliding-window memory + structured entity context (TTL + LRU bounded)
 * - Automatic deterministic multi-tool planner fallback executing the exact same LangChain
 *   tool instances whenever no live LLM API key is configured or a provider fails
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { z } = require('zod');
const { tool } = require('@langchain/core/tools');
const {
    SystemMessage,
    HumanMessage,
    AIMessage,
    ToolMessage
} = require('@langchain/core/messages');
const mcpOutreach = require('./mcp-outreach');

const MAX_ITERATIONS = 5;
const AGENT_TIMEOUT_MS = 28000;
const SESSION_TTL_MS = 30 * 60 * 1000;
const MAX_SESSIONS = 500;
const MAX_HISTORY_MESSAGES = 12;

const TOOL_CATALOG = [
    {
        name: 'draft_cold_email',
        server: 'gmail',
        category: 'Outreach',
        description: 'Draft personalized, concise cold emails for jobs & internships to founders, managers, or recruiters.'
    },
    {
        name: 'draft_linkedin_referral',
        server: 'linkedin',
        category: 'Outreach',
        description: 'Generate a <300 char LinkedIn connection note, referral DM, and polite 3-day follow-up.'
    },
    {
        name: 'build_presentation_deck',
        server: 'slides',
        category: 'Productivity',
        description: 'Build a structured 5-10 slide deck with speaker notes ready for .pptx export.'
    },
    {
        name: 'outreach_playbook',
        server: 'core',
        category: 'Guidance',
        description: 'Practical step-by-step guidance for cold emails, LinkedIn referrals, founder DMs, and decks.'
    },
    {
        name: 'list_live_jobs',
        server: 'core',
        category: 'Jobs',
        description: 'Search live tech jobs and internships from the Tech Indro database.'
    },
    {
        name: 'get_course_catalog',
        server: 'core',
        category: 'Courses',
        description: 'Search structured Tech Indro courses and learning roadmaps.'
    },
    {
        name: 'verify_certificate',
        server: 'core',
        category: 'Verification',
        description: 'Verify a Tech Indro certificate ID against the database.'
    }
];

const SERVER_LABELS = {
    gmail: 'Gmail Cold Email',
    linkedin: 'LinkedIn Referrals',
    slides: 'Presentation Decks',
    core: 'Outreach Guide & Jobs'
};

// ---------------------------------------------------------------------------
// Key validation & LangChain ChatModel factory
// ---------------------------------------------------------------------------

function isUsableApiKey(val) {
    if (typeof val !== 'string') return false;
    const v = val.trim();
    if (v.length < 16) return false;
    if (/^(\[|your_|example|placeholder|changeme|xxx|sk-xxx)/i.test(v)) return false;
    return true;
}

const circuitBreaker = new Map(); // provider -> blockedUntilTimestamp
const BREAKER_COOLDOWN_MS = 60 * 1000;

function isCircuitOpen(provider) {
    const until = circuitBreaker.get(provider);
    if (!until) return false;
    if (Date.now() > until) {
        circuitBreaker.delete(provider);
        return false;
    }
    return true;
}

function tripCircuit(provider, errMsg) {
    if (/\b(401|403|404)\b|invalid_api_key|model.*not found/i.test(String(errMsg || ''))) {
        circuitBreaker.set(provider, Date.now() + BREAKER_COOLDOWN_MS);
    }
}

function getAvailableProviderInfo() {
    if (isUsableApiKey(process.env.OPENAI_API_KEY) && !isCircuitOpen('openai')) {
        return {
            provider: 'openai',
            modelName: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            engine: 'langchain_openai'
        };
    }
    if (isUsableApiKey(process.env.GROQ_API_KEY) && !isCircuitOpen('groq')) {
        return {
            provider: 'groq',
            modelName: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
            fallbackModelName: 'openai/gpt-oss-20b',
            engine: 'langchain_groq'
        };
    }
    if (isUsableApiKey(process.env.GEMINI_API_KEY) && !isCircuitOpen('gemini')) {
        return {
            provider: 'gemini',
            modelName: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
            engine: 'langchain_gemini'
        };
    }
    return {
        provider: null,
        modelName: 'deterministic-tool-planner',
        engine: 'langchain_tools_deterministic'
    };
}

function compactObservationForLLM(toolName, parsed) {
    if (!parsed || typeof parsed !== 'object') return String(parsed || '');
    if (toolName === 'list_live_jobs') {
        return JSON.stringify({
            total: parsed.total,
            keyword: parsed.keyword,
            exactMatch: parsed.exactMatch,
            topJobs: (parsed.jobs || []).slice(0, 5).map(j => ({ title: j.title, company: j.company, location: j.location, salary: j.salary }))
        });
    }
    if (toolName === 'draft_cold_email') {
        return JSON.stringify({ ok: true, company: parsed.company, targetRole: parsed.targetRole, subject: parsed.subject, wordCount: String(parsed.body || '').split(/\s+/).filter(Boolean).length });
    }
    if (toolName === 'draft_linkedin_referral') {
        return JSON.stringify({ ok: true, company: parsed.company, targetRole: parsed.targetRole, connectionNoteLength: parsed.connectionNoteLength });
    }
    if (toolName === 'build_presentation_deck') {
        return JSON.stringify({ ok: true, topic: parsed.topic, slideCount: parsed.slideCount, audience: parsed.audience });
    }
    return JSON.stringify(parsed).slice(0, 700);
}

function createChatModel(overrideModelName) {
    const info = getAvailableProviderInfo();
    if (!info.provider) return null;
    const chosenModel = overrideModelName || info.modelName;

    if (info.provider === 'openai') {
        const { ChatOpenAI } = require('@langchain/openai');
        return {
            ...info,
            model: new ChatOpenAI({
                apiKey: process.env.OPENAI_API_KEY.trim(),
                model: chosenModel,
                temperature: 0.25,
                maxRetries: 1,
                timeout: 20000
            })
        };
    }

    if (info.provider === 'groq') {
        const { ChatGroq } = require('@langchain/groq');
        return {
            ...info,
            modelName: chosenModel,
            model: new ChatGroq({
                apiKey: process.env.GROQ_API_KEY.trim(),
                model: chosenModel,
                temperature: 0.25,
                maxRetries: 1,
                timeout: 20000
            })
        };
    }

    if (info.provider === 'gemini') {
        const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
        return {
            ...info,
            modelName: chosenModel,
            model: new ChatGoogleGenerativeAI({
                apiKey: process.env.GEMINI_API_KEY.trim(),
                model: chosenModel,
                temperature: 0.25,
                maxRetries: 1
            })
        };
    }

    return null;
}

// ---------------------------------------------------------------------------
// Bounded TTL/LRU Session Memory Store
// ---------------------------------------------------------------------------

const sessionStore = new Map();

function sanitizeSessionId(raw) {
    const s = String(raw || '').trim();
    if (/^[a-zA-Z0-9_-]{4,80}$/.test(s)) return s;
    return 'pi_' + crypto.randomBytes(8).toString('hex');
}

function pruneSessions() {
    const now = Date.now();
    for (const [id, entry] of sessionStore.entries()) {
        if (now - entry.updatedAt > SESSION_TTL_MS) {
            sessionStore.delete(id);
        }
    }
    while (sessionStore.size > MAX_SESSIONS) {
        const oldestKey = sessionStore.keys().next().value;
        if (!oldestKey) break;
        sessionStore.delete(oldestKey);
    }
}

function getSession(rawId) {
    pruneSessions();
    const id = sanitizeSessionId(rawId);
    let entry = sessionStore.get(id);
    if (!entry) {
        entry = {
            id,
            messages: [],
            context: {},
            updatedAt: Date.now()
        };
    } else {
        // Touch for LRU ordering
        sessionStore.delete(id);
        entry.updatedAt = Date.now();
    }
    sessionStore.set(id, entry);
    return entry;
}

const SESSION_TTL_SEC = 30 * 60;
const REDIS_SESSION_PREFIX = 'pi_agent_sess:';

function serializeSession(entry) {
    return {
        id: entry.id,
        messages: entry.messages.slice(-MAX_HISTORY_MESSAGES).map(m => ({
            role: m._getType ? m._getType() : (m.role || 'human'),
            content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
        })),
        context: entry.context || {},
        updatedAt: Date.now()
    };
}

function hydrateMessages(rawMsgs) {
    if (!Array.isArray(rawMsgs)) return [];
    return rawMsgs.slice(-MAX_HISTORY_MESSAGES).map(m => {
        const text = String(m.content || '');
        if (m.role === 'ai' || m.role === 'assistant') return new AIMessage(text);
        return new HumanMessage(text);
    });
}

async function loadSession(rawId, redisClient) {
    const id = sanitizeSessionId(rawId);
    if (redisClient && typeof redisClient.isReady === 'function' && redisClient.isReady()) {
        try {
            const cached = await redisClient.get(REDIS_SESSION_PREFIX + id);
            if (cached && typeof cached === 'object') {
                const entry = {
                    id,
                    messages: hydrateMessages(cached.messages),
                    context: cached.context && typeof cached.context === 'object' ? cached.context : {},
                    updatedAt: Date.now()
                };
                sessionStore.set(id, entry);
                return entry;
            }
        } catch {}
    }
    return getSession(id);
}

async function persistSession(entry, redisClient) {
    if (!entry) return;
    entry.updatedAt = Date.now();
    sessionStore.set(entry.id, entry);
    if (redisClient && typeof redisClient.isReady === 'function' && redisClient.isReady()) {
        try {
            await redisClient.set(REDIS_SESSION_PREFIX + entry.id, serializeSession(entry), SESSION_TTL_SEC);
        } catch {}
    }
}

async function clearSession(rawId, redisClient) {
    const id = String(rawId || '').trim();
    if (!id) return false;
    const localCleared = sessionStore.delete(id);
    if (redisClient && typeof redisClient.isReady === 'function' && redisClient.isReady()) {
        try { await redisClient.del(REDIS_SESSION_PREFIX + id); return true; } catch {}
    }
    return localCleared;
}

function appendConversationTurn(session, userText, assistantText) {
    if (userText) session.messages.push(new HumanMessage(String(userText).slice(0, 2000)));
    if (assistantText) session.messages.push(new AIMessage(String(assistantText).slice(0, 2500)));
    if (session.messages.length > MAX_HISTORY_MESSAGES) {
        session.messages = session.messages.slice(-MAX_HISTORY_MESSAGES);
    }
    session.updatedAt = Date.now();
}

function updateSessionContext(session, toolName, inputArgs, result) {
    if (!session || !result) return;
    const ctx = session.context;
    const keep = (k, v) => {
        const s = typeof v === 'string' ? v.trim() : v;
        if (s !== undefined && s !== null && s !== '') ctx[k] = s;
    };

    if (toolName === 'draft_cold_email') {
        keep('lastCompany', result.company || inputArgs.company);
        keep('lastRole', result.targetRole || inputArgs.targetRole);
        keep('lastStudentName', inputArgs.studentName);
        keep('lastRecipientRole', result.recipientRole || inputArgs.recipientRole);
        keep('lastRecipientName', inputArgs.recipientName);
        keep('lastSkills', inputArgs.skills);
        keep('lastProject', inputArgs.projectHighlight);
        ctx.lastEmail = { subject: result.subject, body: result.body, company: result.company, targetRole: result.targetRole };
    } else if (toolName === 'draft_linkedin_referral') {
        keep('lastCompany', result.company || inputArgs.company);
        keep('lastRole', result.targetRole || inputArgs.targetRole);
        keep('lastStudentName', inputArgs.studentName);
        keep('lastRecipientName', inputArgs.recipientName);
        keep('lastProject', inputArgs.projectHighlight);
        ctx.lastLinkedIn = { company: result.company, targetRole: result.targetRole, connectionNote: result.connectionNote };
    } else if (toolName === 'build_presentation_deck') {
        keep('lastTopic', result.topic || inputArgs.topic);
        keep('lastAudience', result.audience || inputArgs.audience);
        if (result.slideCount) ctx.lastSlideCount = result.slideCount;
        ctx.lastDeck = { topic: result.topic, slideCount: result.slideCount };
    } else if (toolName === 'list_live_jobs') {
        if (Array.isArray(result.jobs) && result.jobs.length > 0) {
            ctx.lastJobs = result.jobs.slice(0, 5);
            if (!ctx.lastCompany) keep('lastCompany', result.jobs[0].company);
            if (!ctx.lastRole) keep('lastRole', result.jobs[0].title);
        }
    } else if (toolName === 'verify_certificate') {
        keep('lastCertId', inputArgs.certId);
    }
}

// ---------------------------------------------------------------------------
// Server gating helpers
// ---------------------------------------------------------------------------

function normalizeActiveServers(activeServers = {}) {
    const src = activeServers && typeof activeServers === 'object' ? activeServers : {};
    const flag = (k) => (src[k] === undefined ? true : Boolean(src[k]));
    const core = flag('core');
    return {
        gmail: flag('gmail'),
        linkedin: flag('linkedin'),
        slides: flag('slides'),
        core,
        coach: src.coach === undefined ? core : Boolean(src.coach)
    };
}

function getToolServer(toolName) {
    const found = TOOL_CATALOG.find(t => t.name === toolName);
    return found ? found.server : 'core';
}

function isToolEnabled(toolName, servers) {
    const srv = getToolServer(toolName);
    if (toolName === 'outreach_playbook') return Boolean(servers.core || servers.coach);
    return Boolean(servers[srv]);
}

// ---------------------------------------------------------------------------
// Content & refinement helpers (zero-hallucination, clean plain prose)
// ---------------------------------------------------------------------------

function tightenEmailBody(body) {
    const lines = String(body || '').split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length <= 5) return body;
    // Keep greeting, concise core pitch, and sign-off
    const greeting = lines[0];
    const signOffIdx = lines.findIndex((l, i) => i > 1 && /^(thanks|regards|best|cheers)/i.test(l));
    const core = signOffIdx > 1 ? lines.slice(1, signOffIdx) : lines.slice(1, -1);
    const signOff = signOffIdx > 1 ? lines.slice(signOffIdx) : lines.slice(-1);
    const kept = core.slice(0, 2).map(p => (p.length > 180 ? p.slice(0, 177).replace(/\s+\S*$/, '') + '.' : p));
    return [greeting, '', ...kept, '', ...signOff].join('\n');
}

function safeJsonParse(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try { return JSON.parse(raw); } catch {}
    const m = raw.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try { return JSON.parse(m[0]); } catch {}
    return null;
}

// ---------------------------------------------------------------------------
// LangChain Zod-Validated Tool Factory (single execution path)
// ---------------------------------------------------------------------------

function createPiTools(deps = {}) {
    const readDB = typeof deps.readDB === 'function' ? deps.readDB : () => ({ jobs: [], certificates: [] });
    const coursesPath = deps.coursesPath || path.join(__dirname, '..', '..', 'courses.json');
    const getCourses = () => {
        try { return JSON.parse(fs.readFileSync(coursesPath, 'utf8')); } catch { return []; }
    };

    const draftColdEmailTool = tool(
        async (input) => {
            const base = mcpOutreach.buildColdEmail({
                studentName: input.studentName,
                targetRole: input.targetRole,
                company: input.company,
                recipientName: input.recipientName,
                recipientRole: input.recipientRole,
                skills: input.skills,
                projectHighlight: input.projectHighlight,
                portfolioUrl: input.portfolioUrl
            });
            if (input.shorter) {
                base.body = tightenEmailBody(base.body);
            }
            return JSON.stringify(base);
        },
        {
            name: 'draft_cold_email',
            description: 'Draft a short, direct, human-sounding cold email for a job or internship to a startup founder, engineering manager, or recruiter. Never invent metrics.',
            schema: z.object({
                studentName: z.string().max(80).optional().describe('Student sender name'),
                targetRole: z.string().max(120).optional().describe('Role or internship title being applied for'),
                company: z.string().max(120).optional().describe('Target company or startup name'),
                recipientName: z.string().max(80).optional().describe('Recipient first name if known'),
                recipientRole: z.string().max(100).optional().describe('e.g. Startup Founder / CEO, Engineering Manager, Technical Recruiter / HR'),
                skills: z.string().max(240).optional().describe('Comma-separated technical skills'),
                projectHighlight: z.string().max(300).optional().describe('One concrete project the student built'),
                portfolioUrl: z.string().max(240).optional().describe('GitHub repo or live demo URL'),
                shorter: z.boolean().optional().describe('Set true if user asks for a shorter/tighter email')
            })
        }
    );

    const draftLinkedInReferralTool = tool(
        async (input) => {
            const base = mcpOutreach.buildLinkedInReferral({
                studentName: input.studentName,
                targetRole: input.targetRole,
                company: input.company,
                recipientName: input.recipientName,
                recipientType: input.recipientType,
                projectHighlight: input.projectHighlight,
                jobLink: input.jobLink
            });
            if (base.connectionNote.length > 295) {
                base.connectionNote = base.connectionNote.slice(0, 292) + '...';
                base.connectionNoteLength = base.connectionNote.length;
            }
            return JSON.stringify(base);
        },
        {
            name: 'draft_linkedin_referral',
            description: 'Draft a LinkedIn connection note (strictly <=300 characters), referral DM, and 3-day follow-up for a developer, alumnus, or founder.',
            schema: z.object({
                studentName: z.string().max(80).optional().describe('Student name'),
                company: z.string().max(120).optional().describe('Target company name'),
                targetRole: z.string().max(120).optional().describe('Target job or internship role'),
                recipientType: z.string().max(100).optional().describe('e.g. Software Engineer / Developer, Startup Founder / CTO, College Alumni'),
                recipientName: z.string().max(80).optional().describe('Recipient first name if known'),
                jobLink: z.string().max(240).optional().describe('Exact Job ID or career page link'),
                projectHighlight: z.string().max(300).optional().describe('One relevant project or proof of work')
            })
        }
    );

    const buildPresentationDeckTool = tool(
        async (input) => {
            const base = mcpOutreach.buildPresentationDeck({
                topic: input.topic,
                audience: input.audience,
                slideCount: input.slideCount
            });
            return JSON.stringify(base);
        },
        {
            name: 'build_presentation_deck',
            description: 'Create a 5 to 10 slide presentation deck outline with crisp bullets and speaker notes ready for .pptx export.',
            schema: z.object({
                topic: z.string().min(2).max(160).describe('Project or presentation title/topic'),
                audience: z.string().max(100).optional().describe('e.g. Hackathon Judges, Technical Interview Panel, College Project Review, Startup Pitch'),
                slideCount: z.number().int().min(5).max(10).optional().describe('Number of slides between 5 and 10')
            })
        }
    );

    const outreachPlaybookTool = tool(
        async (input) => {
            const base = mcpOutreach.buildOutreachPlaybook({ goal: input.goal || 'referral' });
            return JSON.stringify(base);
        },
        {
            name: 'outreach_playbook',
            description: 'Return a practical step-by-step playbook for referrals, cold emails, founder DMs, or project presentations.',
            schema: z.object({
                goal: z.enum(['referral', 'cold_email', 'founder_dm', 'ppt']).optional().describe('Playbook topic')
            })
        }
    );

    const listLiveJobsTool = tool(
        async (input) => {
            const db = readDB() || {};
            const jobs = Array.isArray(db.jobs) ? db.jobs : [];
            const kw = String(input.keyword || '').toLowerCase().trim();
            const limit = Math.min(12, Math.max(1, Number(input.limit) || 8));

            const matches = kw
                ? jobs.filter(j => (`${j.title || ''} ${j.company || ''} ${j.location || ''} ${j.description || ''}`).toLowerCase().includes(kw))
                : jobs;

            const exactMatchCount = matches.length;
            const list = exactMatchCount > 0 ? matches : jobs;

            return JSON.stringify({
                tool: 'list_live_jobs',
                keyword: kw,
                exactMatch: exactMatchCount > 0,
                total: list.length,
                jobs: list.slice(0, limit).map(j => ({
                    id: j.id,
                    title: j.title,
                    company: j.company,
                    location: j.location || 'India / Remote',
                    salary: j.salary || j.ctc || 'Competitive',
                    url: /^https?:\/\//i.test(j.url || '') ? j.url : 'index.html#live-jobs'
                }))
            });
        },
        {
            name: 'list_live_jobs',
            description: 'Query real live tech jobs and internships from the Tech Indro database with optional keyword filtering.',
            schema: z.object({
                keyword: z.string().max(80).optional().describe('Optional role/skill/company filter e.g. react, python, backend, intern'),
                limit: z.number().int().min(1).max(12).optional().describe('Maximum jobs to return (default 8)')
            })
        }
    );

    const getCourseCatalogTool = tool(
        async (input) => {
            const courses = getCourses();
            const q = String(input.query || '').toLowerCase().trim();
            const filtered = q
                ? courses.filter(c => (`${c.title || ''} ${c.description || ''} ${c.category || ''}`).toLowerCase().includes(q))
                : courses;
            return JSON.stringify({
                tool: 'get_course_catalog',
                query: q,
                total: filtered.length,
                courses: filtered.slice(0, 8).map(c => ({
                    id: c.id,
                    title: c.title,
                    duration: c.duration || '',
                    price: c.price !== undefined ? c.price : ''
                }))
            });
        },
        {
            name: 'get_course_catalog',
            description: 'Search structured Tech Indro courses, bootcamps, and roadmaps.',
            schema: z.object({
                query: z.string().max(80).optional().describe('Optional search keyword e.g. python, ai, dsa, web')
            })
        }
    );

    const verifyCertificateTool = tool(
        async (input) => {
            const db = readDB() || {};
            const certs = Array.isArray(db.certificates) ? db.certificates : [];
            const cid = String(input.certId || '').trim();
            const found = certs.find(c => String(c.certId || c.id || '').toLowerCase() === cid.toLowerCase());
            return JSON.stringify(
                found
                    ? { tool: 'verify_certificate', verified: true, certId: cid, certificate: found }
                    : { tool: 'verify_certificate', verified: false, certId: cid }
            );
        },
        {
            name: 'verify_certificate',
            description: 'Verify whether a Tech Indro certificate ID is genuine and issued.',
            schema: z.object({
                certId: z.string().min(2).max(80).describe('Certificate ID to verify')
            })
        }
    );

    return [
        draftColdEmailTool,
        draftLinkedInReferralTool,
        buildPresentationDeckTool,
        outreachPlaybookTool,
        listLiveJobsTool,
        getCourseCatalogTool,
        verifyCertificateTool
    ];
}

// ---------------------------------------------------------------------------
// Deterministic Multi-Tool Entity Extractor & Planner (Fallback Engine)
// ---------------------------------------------------------------------------

function extractEntities(prompt, context = {}) {
    const raw = String(prompt || '').trim();
    const low = raw.toLowerCase();

    const entities = {
        studentName: context.lastStudentName,
        company: context.lastCompany,
        targetRole: context.lastRole,
        recipientRole: context.lastRecipientRole,
        recipientName: context.lastRecipientName,
        skills: context.lastSkills,
        projectHighlight: context.lastProject,
        topic: context.lastTopic,
        audience: context.lastAudience,
        slideCount: context.lastSlideCount || 7,
        shorter: /\b(short|shorter|chhota|chota|crisp|tight|brief|90 words|under 100)\b/i.test(raw)
    };

    // Company extraction: "at Razorpay", "for Swiggy", "Razorpay Backend Intern ke liye"
    const companyPatterns = [
        /\b(?:at|for|in|company)\s+([A-Z][A-Za-z0-9.&-]{1,28}(?:\s+[A-Z][A-Za-z0-9.&-]{1,20})?)/,
        /^([A-Z][A-Za-z0-9.&-]{1,28})\s+(?:backend|frontend|fullstack|full-stack|sde|software|data|ml|ai|devops|product|react|python|node|java|intern)/i
    ];
    for (const re of companyPatterns) {
        const m = raw.match(re);
        if (m && m[1]) {
            const candidate = m[1].trim();
            if (!/^(Founder|Startup|Software|Developer|Engineer|LinkedIn|Cold|Email|Slide|Hackathon|Resume|Tech|Indro|Build|Write|Draft|Create|Show|Find|Open|List)$/i.test(candidate)) {
                entities.company = candidate;
                break;
            }
        }
    }

    // Role extraction
    const roleMatch = raw.match(/\b((?:senior\s+|junior\s+)?(?:backend|frontend|full[\s-]?stack|sde|software(?:\s+engineer(?:ing)?)?|data\s+analyst|data\s+scientist|ml|ai|devops|cloud|flutter|android|react|python|node(?:\.js)?|java|product)(?:\s+(?:engineer|developer|intern|internship))?)\b/i);
    if (roleMatch && roleMatch[1]) {
        const r = roleMatch[1].trim();
        entities.targetRole = r.replace(/\b\w/g, c => c.toUpperCase());
    } else if (/\bintern(?:ship)?\b/i.test(raw) && !entities.targetRole) {
        entities.targetRole = 'Software Engineering Intern';
    }

    // Recipient persona
    if (/\b(founder|ceo|cto|co-founder)\b/i.test(raw)) {
        entities.recipientRole = 'Startup Founder / CEO';
        entities.recipientType = 'Startup Founder / CTO';
    } else if (/\b(hr|recruiter|talent)\b/i.test(raw)) {
        entities.recipientRole = 'Technical Recruiter / HR';
        entities.recipientType = 'Technical Recruiter / HR';
    } else if (/\b(alumni|alumnus|senior)\b/i.test(raw)) {
        entities.recipientType = 'College Alumni at Company';
    } else if (/\b(manager|lead|em)\b/i.test(raw)) {
        entities.recipientRole = 'Engineering Manager / Tech Lead';
        entities.recipientType = 'Hiring Manager / Tech Lead';
    }

    // Slide count extraction
    const slideNum = raw.match(/\b([5-9]|10)\s*[- ]?\s*slides?\b/i);
    if (slideNum) entities.slideCount = Number(slideNum[1]);

    // Deck topic extraction
    if (/(ppt|powerpoint|slide|presentation|deck)/i.test(low)) {
        const cleanedTopic = raw
            .replace(/\b([5-9]|10)\s*[- ]?\s*slides?\b/gi, '')
            .replace(/\b(ki|ke liye|for|on|about|build|make|create|banao|banana|ppt|powerpoint|slide|slides|presentation|deck|project|pitch|hackathon|please|ek|a|an|the)\b/gi, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        if (cleanedTopic.length >= 3) entities.topic = cleanedTopic;
        if (/hackathon/i.test(raw)) entities.audience = 'Hackathon Judges';
        else if (/interview/i.test(raw)) entities.audience = 'Technical Interview Panel';
        else if (/college|seminar|review/i.test(raw)) entities.audience = 'College Project Review';
        else if (/startup|investor/i.test(raw)) entities.audience = 'Startup Pitch';
    }

    // Job search keyword extraction
    const jobKw = low.match(/\b(react|python|node|java|backend|frontend|fullstack|full-stack|intern|internship|ai|ml|data|devops|flutter|android|cloud|cyber|security|design|marketing|sales|product|payments|operations)\b/);
    if (jobKw) entities.jobKeyword = jobKw[1];

    // Course search keyword
    const courseKw = low.match(/\b(python|ai|ml|dsa|web|react|cyber|robotics|system design|cloud|sql|data)\b/);
    if (courseKw) entities.courseQuery = courseKw[1];

    // Certificate ID
    const certMatch = raw.match(/\b(TI[-_][A-Z0-9-]+|CERT[-_][A-Z0-9-]+)\b/i);
    if (certMatch) entities.certId = certMatch[1];

    // Project highlight extraction
    const projMatch = raw.match(/(?:project|built|made)\s*[:\-]?\s*([^.,;\n]{5,90})/i);
    if (projMatch) entities.projectHighlight = projMatch[1].trim();

    return entities;
}

function planDeterministicSteps(prompt, context = {}) {
    const q = String(prompt || '').toLowerCase();
    const entities = extractEntities(prompt, context);
    const steps = [];

    const wantsCert = /(verify|certificate|cert\s*id)/i.test(q) && Boolean(entities.certId);
    const wantsJobs = /(show|list|find|dikhao|search|check|dhoondho|batao).{0,28}\b(jobs?|internships?|openings?|roles?|vacanc)/i.test(q)
        || (/\b(jobs?|internships?|vacancy|openings?|hiring|package|lpa)\b/i.test(q) && !/(email|mail|referral|refer)/i.test(q))
        || (/\b(jobs?|internships?)\b/i.test(q) && /\b(aur|and|then|also|bhi)\b/i.test(q));
    const wantsCourses = /(course|syllabus|bootcamp|curriculum|roadmap)/i.test(q);
    const wantsDeck = /(ppt|powerpoint|slide|presentation|deck|pitch deck)/i.test(q);
    const wantsPlaybook = /(kaise|how to|guide|tip|tarika|strategy|format|timing|mistake)/i.test(q)
        && !/(likho|likh|draft|write|banao|make|create)/i.test(q);
    const wantsEmail = /(cold mail|cold email|email|mail|gmail)/i.test(q) && !wantsPlaybook;
    const wantsLinkedIn = /(linkedin|referral|refer|connection note|\bdm\b)/i.test(q) && !wantsPlaybook;

    // Follow-up refinement detection using session memory
    const isEmailRefinement = !wantsEmail && !wantsLinkedIn && !wantsDeck && !wantsJobs
        && entities.shorter && Boolean(context.lastEmail);

    if (wantsCert) {
        steps.push({ name: 'verify_certificate', args: { certId: entities.certId } });
    }
    if (wantsJobs) {
        steps.push({ name: 'list_live_jobs', args: { keyword: entities.jobKeyword || undefined, limit: 8 } });
    }
    if (wantsEmail || isEmailRefinement) {
        steps.push({
            name: 'draft_cold_email',
            args: {
                studentName: entities.studentName,
                targetRole: entities.targetRole,
                company: entities.company,
                recipientName: entities.recipientName,
                recipientRole: entities.recipientRole,
                skills: entities.skills,
                projectHighlight: entities.projectHighlight,
                shorter: entities.shorter
            }
        });
    }
    if (wantsLinkedIn) {
        steps.push({
            name: 'draft_linkedin_referral',
            args: {
                studentName: entities.studentName,
                company: entities.company,
                targetRole: entities.targetRole,
                recipientType: entities.recipientType,
                recipientName: entities.recipientName,
                projectHighlight: entities.projectHighlight
            }
        });
    }
    if (wantsDeck) {
        steps.push({
            name: 'build_presentation_deck',
            args: {
                topic: entities.topic || 'Student Technical Project',
                audience: entities.audience || 'Hackathon Judges',
                slideCount: Math.min(10, Math.max(5, Number(entities.slideCount) || 7))
            }
        });
    }
    if (wantsCourses) {
        steps.push({ name: 'get_course_catalog', args: { query: entities.courseQuery || undefined } });
    }
    if (wantsPlaybook || (steps.length === 0 && /(follow ?up|founder|cold|refer)/i.test(q))) {
        const goal = wantsDeck ? 'ppt'
            : /founder/i.test(q) ? 'founder_dm'
            : /(email|mail|timing|format)/i.test(q) ? 'cold_email'
            : 'referral';
        steps.push({ name: 'outreach_playbook', args: { goal } });
    }

    // Default helpful guide if prompt is broad / greeting
    if (steps.length === 0) {
        return { steps: [], fallbackAnswer: null };
    }
    return { steps, fallbackAnswer: null };
}

function summarizeObservation(toolName, result) {
    if (!result) return `${toolName} completed`;
    if (toolName === 'draft_cold_email') return `Drafted "${result.subject}" (${String(result.body || '').split(/\s+/).filter(Boolean).length} words)`;
    if (toolName === 'draft_linkedin_referral') return `Built LinkedIn kit (${result.connectionNoteLength}/300 char note)`;
    if (toolName === 'build_presentation_deck') return `Generated ${result.slideCount} slides for "${result.topic}"`;
    if (toolName === 'list_live_jobs') return `Found ${result.total} role${result.total === 1 ? '' : 's'}${result.keyword ? ` for "${result.keyword}"` : ''}`;
    if (toolName === 'get_course_catalog') return `Found ${result.total} course${result.total === 1 ? '' : 's'}`;
    if (toolName === 'verify_certificate') return result.verified ? `Certificate ${result.certId} verified` : `Certificate ${result.certId} not found`;
    if (toolName === 'outreach_playbook') return `Loaded "${result.title}" playbook`;
    return `${toolName} finished`;
}

function composeDeterministicAnswer(artifacts, blockedTools) {
    const parts = [];
    if (artifacts.length === 1) {
        const a = artifacts[0];
        if (a.tool === 'draft_cold_email') parts.push(`Cold email draft ready for ${a.result.company} (${a.result.targetRole}). Edit any line before sending or open directly in Gmail.`);
        else if (a.tool === 'draft_linkedin_referral') parts.push(`LinkedIn referral kit ready for ${a.result.company} (${a.result.connectionNoteLength}/300 chars connection note + DM + 3-day follow-up).`);
        else if (a.tool === 'build_presentation_deck') parts.push(`${a.result.slideCount}-slide deck ready for "${a.result.topic}". Review speaker notes below or export as .pptx.`);
        else if (a.tool === 'list_live_jobs') {
            const note = a.result.keyword && !a.result.exactMatch ? ` (no exact "${a.result.keyword}" match, showing latest live roles)` : '';
            parts.push(`Found ${a.result.jobs.length} of ${a.result.total} live roles${note}. Pick any role to prefill a cold email or referral DM.`);
        } else if (a.tool === 'get_course_catalog') parts.push(`Showing ${a.result.courses.length} matching Tech Indro courses.`);
        else if (a.tool === 'verify_certificate') parts.push(a.result.verified ? `Certificate ${a.result.certId} is verified.` : `No issued certificate matched ID "${a.result.certId}".`);
        else if (a.tool === 'outreach_playbook') parts.push(`${a.result.title} is ready below.`);
    } else if (artifacts.length > 1) {
        parts.push(`Completed ${artifacts.length} steps: ${artifacts.map(a => a.tool.replace(/_/g, ' ')).join(' + ')}. Review each artifact below.`);
    } else {
        parts.push('I am Pi Agent, built with LangChain tool-calling. Ask me to draft a cold email, write LinkedIn referral notes, build a 5-10 slide .pptx deck, search live jobs, or chain multiple steps in one prompt (e.g. "Razorpay Backend Intern ke liye cold email aur LinkedIn referral dono banao").');
    }

    if (blockedTools.length > 0) {
        const names = blockedTools.map(t => `${SERVER_LABELS[getToolServer(t)] || getToolServer(t)} (${t})`).join(', ');
        parts.push(`Note: skipped disabled tool(s): ${names}. Toggle the card Active above to enable.`);
    }
    return parts.join(' ');
}

function buildSystemPrompt(enabledTools, context) {
    const toolList = enabledTools.map(t => `- ${t.name}: ${t.description}`).join('\n');
    const ctxSummary = Object.keys(context).filter(k => !k.startsWith('lastEmail') && !k.startsWith('lastLinkedIn') && !k.startsWith('lastDeck') && !k.startsWith('lastJobs'))
        .map(k => `${k}=${JSON.stringify(context[k])}`).join(', ');
    return [
        'You are Pi Agent, Tech Indro\'s autonomous career and outreach agent built on LangChain.',
        'Operate like a decisive, honest OpenAI senior engineer helping Indian students:',
        '1. ACT FIRST: When the user asks to draft a cold email, LinkedIn referral, deck, or search jobs, invoke the requested tools IMMEDIATELY — do NOT stall by asking a questionnaire first. Chain multiple tools when asked (e.g. call list_live_jobs first, then immediately call draft_cold_email and draft_linkedin_referral using the top matched job\'s real company and title).',
        '2. ZERO HALLUCINATION: Never invent or mention any project, skill, metric, college name, or URL that the user did not explicitly provide in their message or session context. Omit missing optional fields when calling tools.',
        '3. On follow-up refinements (e.g. "shorter", "for founder", "same company"), reuse session context and re-invoke the relevant tool immediately with updated arguments (e.g. shorter: true).',
        '4. ULTRA-CONCISE FINAL REPLY: Because the UI already renders full editable cards for every tool call below your message, DO NOT rewrite or duplicate the email, LinkedIn DM, or slide contents in your reply text. Write ONLY 1 to 3 crisp sentences summarizing which company/role you used and which optional fields (like name, GitHub link, or project) the user should fill in before sending. Match the user\'s language (Hinglish or English). Zero emojis, zero buzzwords.',
        `Enabled tools:\n${toolList || '(none — inform the user to enable a tool card)'}`,
        ctxSummary ? `Session context: ${ctxSummary}` : ''
    ].filter(Boolean).join('\n\n');
}

// ---------------------------------------------------------------------------
// Main Execution Entrypoint
// ---------------------------------------------------------------------------

async function executePiAgent({ sessionId, tool: requestedTool = 'auto', prompt = '', args = {}, activeServers = {}, deps = {} }) {
    const startedAt = Date.now();
    const servers = normalizeActiveServers(activeServers);
    const session = await loadSession(sessionId, deps.redisClient);
    const allTools = createPiTools(deps);
    const toolMap = new Map(allTools.map(t => [t.name, t]));
    const enabledTools = allTools.filter(t => isToolEnabled(t.name, servers));

    const steps = [];
    const artifacts = [];
    const trace = [];
    let engine = 'langchain_tools_deterministic';
    let modelName = 'deterministic-tool-planner';
    let finalAnswer = '';

    // ------------------------------------------------------------------
    // Mode A: Direct single-tool invocation (e.g., Email / LinkedIn / PPT tabs)
    // ------------------------------------------------------------------
    if (requestedTool && requestedTool !== 'auto') {
        const target = toolMap.get(String(requestedTool));
        if (!target) {
            return {
                success: false,
                code: 'UNKNOWN_TOOL',
                error: `Unknown tool "${requestedTool}".`,
                sessionId: session.id
            };
        }
        if (!isToolEnabled(target.name, servers)) {
            const srv = getToolServer(target.name);
            return {
                success: false,
                code: 'TOOL_DISABLED',
                error: `${SERVER_LABELS[srv] || srv} is currently on Standby. Click "Enable" on its card above to run ${target.name}.`,
                sessionId: session.id
            };
        }

        const t0 = Date.now();
        try {
            // Coerce numeric args safely for Zod strictness
            const cleanArgs = { ...args };
            if (target.name === 'build_presentation_deck' && cleanArgs.slideCount !== undefined) {
                const n = Number(cleanArgs.slideCount);
                if (Number.isFinite(n)) cleanArgs.slideCount = Math.min(10, Math.max(5, Math.round(n)));
            }
            if (target.name === 'list_live_jobs' && cleanArgs.limit !== undefined) {
                const n = Number(cleanArgs.limit);
                if (Number.isFinite(n)) cleanArgs.limit = Math.min(12, Math.max(1, Math.round(n)));
            }
            const rawOut = await target.invoke(cleanArgs);
            const parsed = safeJsonParse(rawOut) || rawOut;
            const latencyMs = Date.now() - t0;

            updateSessionContext(session, target.name, cleanArgs, parsed);
            steps.push({ type: 'tool_call', tool: target.name, status: 'ok', latencyMs, summary: summarizeObservation(target.name, parsed) });
            artifacts.push({ tool: target.name, result: parsed });
            trace.push(`${target.name} (${latencyMs}ms)`);
            trace.push(summarizeObservation(target.name, parsed));

            // Optional LangChain polish when a real LLM key is configured
            const llmInfo = createChatModel();
            if (llmInfo && ['draft_cold_email', 'draft_linkedin_referral', 'build_presentation_deck', 'outreach_playbook'].includes(target.name)) {
                const p0 = Date.now();
                try {
                    const polished = await polishWithLangChain(llmInfo.model, target.name, parsed, prompt, cleanArgs);
                    if (polished) {
                        engine = llmInfo.engine;
                        modelName = llmInfo.modelName;
                        artifacts[0].result = polished;
                        updateSessionContext(session, target.name, cleanArgs, polished);
                        const pMs = Date.now() - p0;
                        steps.push({ type: 'polish', tool: target.name, status: 'ok', latencyMs: pMs, summary: `Refined via ${llmInfo.modelName}` });
                        trace.push(`Refined via ${llmInfo.modelName} (${pMs}ms)`);
                    }
                } catch (err) {
                    tripCircuit(llmInfo.provider, err.message);
                    steps.push({ type: 'polish', tool: target.name, status: 'skipped', latencyMs: Date.now() - p0, summary: 'Used structured draft (LLM unavailable)' });
                }
            }

            finalAnswer = composeDeterministicAnswer(artifacts, []);
            await persistSession(session, deps.redisClient);
            return {
                success: true,
                sessionId: session.id,
                engine,
                model: modelName,
                tool: target.name,
                toolsUsed: [target.name],
                artifacts,
                steps,
                trace,
                answer: finalAnswer,
                result: artifacts[0].result,
                memorySize: session.messages.length,
                latencyMs: Date.now() - startedAt
            };
        } catch (err) {
            return {
                success: false,
                code: 'VALIDATION_OR_TOOL_ERROR',
                error: err.message || 'Tool execution failed.',
                sessionId: session.id
            };
        }
    }

    // ------------------------------------------------------------------
    // Mode B: Autonomous Multi-Tool LangChain Agent ("auto")
    // ------------------------------------------------------------------
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) {
        return {
            success: false,
            code: 'EMPTY_PROMPT',
            error: 'Please enter a message for Pi Agent.',
            sessionId: session.id
        };
    }

    // 1. Try real LangChain Tool-Calling Loop if a valid LLM API key exists
    const llmInfo = createChatModel();
    let llmRanSuccessfully = false;

    if (llmInfo && enabledTools.length > 0) {
        const loopStart = Date.now();
        try {
            const runnable = llmInfo.model.bindTools(enabledTools);
            const conversation = [
                new SystemMessage(buildSystemPrompt(enabledTools, session.context)),
                ...session.messages.slice(-8),
                new HumanMessage(cleanPrompt)
            ];

            let lastAiText = '';
            for (let iter = 1; iter <= MAX_ITERATIONS; iter++) {
                if (Date.now() - loopStart > AGENT_TIMEOUT_MS) {
                    throw new Error('Agent iteration timeout reached');
                }
                const iterStart = Date.now();
                const aiMsg = await runnable.invoke(conversation);
                conversation.push(aiMsg);

                const calls = Array.isArray(aiMsg.tool_calls) ? aiMsg.tool_calls : [];
                if (calls.length === 0) {
                    lastAiText = typeof aiMsg.content === 'string'
                        ? aiMsg.content.trim()
                        : Array.isArray(aiMsg.content)
                            ? aiMsg.content.map(c => (typeof c === 'string' ? c : c.text || '')).join('').trim()
                            : '';
                    steps.push({
                        type: 'final',
                        tool: null,
                        status: 'ok',
                        latencyMs: Date.now() - iterStart,
                        summary: `Synthesized response (${iter} step${iter > 1 ? 's' : ''})`
                    });
                    break;
                }

                for (const call of calls) {
                    const tStart = Date.now();
                    const chosenTool = enabledTools.find(t => t.name === call.name);
                    if (!chosenTool) {
                        const obs = { error: `Tool "${call.name}" is disabled or unknown.` };
                        steps.push({ type: 'tool_call', tool: call.name, status: 'blocked', latencyMs: 0, summary: obs.error });
                        conversation.push(new ToolMessage({ content: JSON.stringify(obs), tool_call_id: call.id || call.name }));
                        continue;
                    }
                    try {
                        const rawOut = await chosenTool.invoke(call.args || {});
                        const parsed = safeJsonParse(rawOut) || rawOut;
                        const tMs = Date.now() - tStart;
                        updateSessionContext(session, chosenTool.name, call.args || {}, parsed);
                        artifacts.push({ tool: chosenTool.name, result: parsed });
                        const sum = summarizeObservation(chosenTool.name, parsed);
                        steps.push({ type: 'tool_call', tool: chosenTool.name, status: 'ok', latencyMs: tMs, summary: sum });
                        trace.push(`${chosenTool.name} (${tMs}ms)`);
                        conversation.push(new ToolMessage({ content: compactObservationForLLM(chosenTool.name, parsed), tool_call_id: call.id || chosenTool.name }));
                    } catch (toolErr) {
                        const tMs = Date.now() - tStart;
                        const obs = { error: toolErr.message || 'Invalid tool arguments' };
                        steps.push({ type: 'tool_call', tool: chosenTool.name, status: 'error', latencyMs: tMs, summary: obs.error });
                        conversation.push(new ToolMessage({ content: JSON.stringify(obs), tool_call_id: call.id || chosenTool.name }));
                    }
                }
            }

            engine = llmInfo.engine;
            modelName = llmInfo.modelName;
            finalAnswer = lastAiText || composeDeterministicAnswer(artifacts, []);
            llmRanSuccessfully = true;
            trace.unshift(`LangChain Agent: ${llmInfo.modelName}`);
        } catch (err) {
            tripCircuit(llmInfo.provider, err.message);
            // Preserve valid tool artifacts if rate limit hit only during final synthesis!
            if (artifacts.length > 0 && /\b429\b|rate limit/i.test(String(err.message || ''))) {
                steps.push({
                    type: 'final',
                    tool: null,
                    status: 'warn',
                    latencyMs: Date.now() - loopStart,
                    summary: `Preserved ${artifacts.length} tool result(s) (rate limit hit on final summary)`
                });
                engine = llmInfo.engine;
                modelName = llmInfo.modelName;
                finalAnswer = composeDeterministicAnswer(artifacts, []);
                llmRanSuccessfully = true;
                trace.unshift(`LangChain Agent: ${llmInfo.modelName}`);
            } else {
                artifacts.length = 0;
                steps.push({
                    type: 'fallback',
                    tool: null,
                    status: 'warn',
                    latencyMs: Date.now() - loopStart,
                    summary: `Provider ${llmInfo.provider} failed (${err.message ? err.message.slice(0, 60) : 'error'}) — switched to deterministic planner`
                });
                trace.push('Switched to deterministic LangChain planner');
            }
        }
    } else if (!llmInfo) {
        trace.push('LangChain Tool Planner (set OPENAI_API_KEY, GROQ_API_KEY, or GEMINI_API_KEY for full LLM reasoning)');
    }

    // 2. Deterministic Multi-Tool Planner (executes exact same LangChain tool instances)
    if (!llmRanSuccessfully) {
        const plan = planDeterministicSteps(cleanPrompt, session.context);
        const blockedTools = [];
        let chainedJobContext = null;

        for (const planned of plan.steps) {
            if (!isToolEnabled(planned.name, servers)) {
                blockedTools.push(planned.name);
                steps.push({
                    type: 'tool_call',
                    tool: planned.name,
                    status: 'blocked',
                    latencyMs: 0,
                    summary: `Skipped — ${SERVER_LABELS[getToolServer(planned.name)] || 'tool'} is on Standby`
                });
                continue;
            }
            const tInst = toolMap.get(planned.name);
            if (!tInst) continue;

            // Chain top live job into follow-up cold email/referral if user didn't specify a company
            const execArgs = { ...planned.args };
            if (chainedJobContext && (planned.name === 'draft_cold_email' || planned.name === 'draft_linkedin_referral')) {
                if (!execArgs.company) execArgs.company = chainedJobContext.company;
                if (!execArgs.targetRole) execArgs.targetRole = chainedJobContext.title;
            }

            const tStart = Date.now();
            try {
                const rawOut = await tInst.invoke(execArgs);
                const parsed = safeJsonParse(rawOut) || rawOut;
                const tMs = Date.now() - tStart;
                updateSessionContext(session, tInst.name, execArgs, parsed);
                artifacts.push({ tool: tInst.name, result: parsed });
                if (tInst.name === 'list_live_jobs' && Array.isArray(parsed.jobs) && parsed.jobs[0]) {
                    chainedJobContext = parsed.jobs[0];
                }
                const sum = summarizeObservation(tInst.name, parsed);
                steps.push({ type: 'tool_call', tool: tInst.name, status: 'ok', latencyMs: tMs, summary: sum });
                trace.push(`${tInst.name} (${tMs}ms)`);
            } catch (err) {
                steps.push({ type: 'tool_call', tool: tInst.name, status: 'error', latencyMs: Date.now() - tStart, summary: err.message });
            }
        }

        finalAnswer = composeDeterministicAnswer(artifacts, blockedTools);
    }

    appendConversationTurn(session, cleanPrompt, finalAnswer);
    await persistSession(session, deps.redisClient);

    const primaryArtifact = artifacts[0] || { tool: 'bot_chat', result: { answer: finalAnswer } };
    return {
        success: true,
        sessionId: session.id,
        engine,
        model: modelName,
        tool: primaryArtifact.tool,
        toolsUsed: artifacts.map(a => a.tool),
        artifacts,
        steps,
        trace,
        answer: finalAnswer,
        result: primaryArtifact.result,
        memorySize: session.messages.length,
        latencyMs: Date.now() - startedAt
    };
}

async function polishWithLangChain(model, toolName, baseResult, userPrompt, inputArgs) {
    let sys = '';
    let usr = '';
    if (toolName === 'draft_cold_email') {
        sys = 'Write plain, honest, human-sounding cold emails for Indian engineering students. Keep sentences short and direct. Use ONLY provided facts—never invent metrics or [College] placeholders. Avoid buzzwords (delve, thrive, leverage, synergy, cutting-edge) and emojis. Return ONLY JSON: {"subject":"...","body":"...","followUpBody":"...","bestPractices":["...","...","..."]}.';
        usr = `Request: ${userPrompt || 'Polish draft'}\nCurrent draft JSON: ${JSON.stringify(baseResult)}\nExtra args: ${JSON.stringify(inputArgs)}`;
    } else if (toolName === 'draft_linkedin_referral') {
        sys = 'Write concise, natural LinkedIn referral messages for Indian students. Return ONLY JSON: {"connectionNote":"<290 chars>","referralDm":"...","followUpDm":"...","checklist":["...","...","..."]}. No emojis or cliché fluff.';
        usr = `Request: ${userPrompt || 'Polish LinkedIn referral'}\nCurrent draft JSON: ${JSON.stringify(baseResult)}`;
    } else if (toolName === 'build_presentation_deck') {
        sys = `Structure exactly ${baseResult.slideCount} clear, practical slides for "${baseResult.topic}" (${baseResult.audience}). Return ONLY JSON: {"slides":[{"slideNumber":1,"title":"...","subtitle":"...","bullets":["...","...","..."],"speakerNotes":"..."}]}. No emojis or buzzwords.`;
        usr = `Extra context: ${userPrompt || baseResult.topic}`;
    } else if (toolName === 'outreach_playbook') {
        sys = 'Reply as a pragmatic senior Indian engineer mentoring a student in natural Hinglish or English. Give crisp numbered steps without buzzwords or emojis. Return ONLY JSON: {"aiAnswer":"..."}.';
        usr = `Question: ${userPrompt || baseResult.title}`;
    } else {
        return null;
    }

    const res = await model.invoke([new SystemMessage(sys), new HumanMessage(usr)]);
    const raw = typeof res.content === 'string' ? res.content : '';
    const json = safeJsonParse(raw);
    if (!json) return null;

    if (toolName === 'draft_cold_email' && json.subject && json.body) {
        return {
            ...baseResult,
            subject: String(json.subject),
            body: String(json.body),
            followUpBody: json.followUpBody ? String(json.followUpBody) : baseResult.followUpBody,
            bestPractices: Array.isArray(json.bestPractices) && json.bestPractices.length ? json.bestPractices.slice(0, 4).map(String) : baseResult.bestPractices
        };
    }
    if (toolName === 'draft_linkedin_referral' && json.connectionNote && json.referralDm) {
        let note = String(json.connectionNote).trim();
        if (note.length > 295) note = note.slice(0, 292) + '...';
        return {
            ...baseResult,
            connectionNote: note,
            connectionNoteLength: note.length,
            referralDm: String(json.referralDm),
            followUpDm: json.followUpDm ? String(json.followUpDm) : baseResult.followUpDm,
            checklist: Array.isArray(json.checklist) && json.checklist.length ? json.checklist.slice(0, 4).map(String) : baseResult.checklist
        };
    }
    if (toolName === 'build_presentation_deck' && Array.isArray(json.slides) && json.slides.length >= 3) {
        const slides = json.slides.slice(0, 10).map((s, idx) => ({
            slideNumber: idx + 1,
            title: String(s.title || `Slide ${idx + 1}`),
            subtitle: String(s.subtitle || ''),
            bullets: Array.isArray(s.bullets) ? s.bullets.slice(0, 5).map(String) : [],
            speakerNotes: String(s.speakerNotes || '')
        }));
        return { ...baseResult, slides, slideCount: slides.length };
    }
    if (toolName === 'outreach_playbook' && json.aiAnswer) {
        return { ...baseResult, aiAnswer: String(json.aiAnswer) };
    }
    return null;
}

module.exports = {
    TOOL_CATALOG,
    getAvailableProviderInfo,
    createChatModel,
    tripCircuit,
    safeJsonParse,
    isUsableApiKey,
    createPiTools,
    executePiAgent,
    clearSession,
    sanitizeSessionId,
    extractEntities,
    planDeterministicSteps
};
