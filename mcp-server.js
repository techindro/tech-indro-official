/**
 * Tech Indro - Standalone Model Context Protocol (MCP) Server (stdio, JSON-RPC 2.0)
 * Zero external dependencies; does not interfere with Express server.js or Vercel.
 */
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const COURSES_PATH = path.join(__dirname, 'courses.json');
const DB_PATH = path.join(__dirname, 'database.json');

function readJsonSafe(filePath, fallback) {
    try {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch {
        return fallback;
    }
}

const TOOLS = [
    {
        name: 'get_course_catalog',
        description: 'List Tech Indro courses from courses.json',
        inputSchema: {
            type: 'object',
            properties: {
                query: { type: 'string', description: 'Optional search keyword' }
            }
        }
    },
    {
        name: 'list_live_jobs',
        description: 'List synced tech jobs and internships from database.json',
        inputSchema: {
            type: 'object',
            properties: {
                keyword: { type: 'string', description: 'Optional role or company filter' },
                limit: { type: 'number', description: 'Max results (default 10)' }
            }
        }
    },
    {
        name: 'verify_certificate',
        description: 'Verify a Tech Indro certificate ID against database.json',
        inputSchema: {
            type: 'object',
            properties: {
                certId: { type: 'string', description: 'Certificate ID to verify' }
            },
            required: ['certId']
        }
    },
    {
        name: 'get_platform_stats',
        description: 'Get summary counts of courses, jobs, and verified certificates',
        inputSchema: { type: 'object', properties: {} }
    }
];

function handleToolCall(name, args = {}) {
    if (name === 'get_course_catalog') {
        const courses = readJsonSafe(COURSES_PATH, []);
        const q = (args.query || '').toLowerCase().trim();
        const filtered = q
            ? courses.filter(c =>
                (c.title || '').toLowerCase().includes(q) ||
                (c.description || '').toLowerCase().includes(q))
            : courses;
        return {
            content: [{
                type: 'text',
                text: JSON.stringify(filtered.map(c => ({ id: c.id, title: c.title, duration: c.duration })), null, 2)
            }]
        };
    }

    if (name === 'list_live_jobs') {
        const db = readJsonSafe(DB_PATH, {});
        const jobs = Array.isArray(db.jobs) ? db.jobs : [];
        const kw = (args.keyword || '').toLowerCase().trim();
        const limit = Math.min(50, Math.max(1, Number(args.limit) || 10));
        const filtered = kw
            ? jobs.filter(j =>
                (j.title || '').toLowerCase().includes(kw) ||
                (j.company || '').toLowerCase().includes(kw))
            : jobs;
        return {
            content: [{
                type: 'text',
                text: JSON.stringify(filtered.slice(0, limit).map(j => ({
                    title: j.title,
                    company: j.company,
                    location: j.location,
                    url: j.url
                })), null, 2)
            }]
        };
    }

    if (name === 'verify_certificate') {
        const db = readJsonSafe(DB_PATH, {});
        const certs = Array.isArray(db.certificates) ? db.certificates : [];
        const certId = String(args.certId || '').trim().toLowerCase();
        const found = certs.find(c => String(c.certId || '').toLowerCase() === certId);
        return {
            content: [{
                type: 'text',
                text: JSON.stringify(found ? { verified: true, certificate: found } : { verified: false, certId: args.certId }, null, 2)
            }]
        };
    }

    if (name === 'get_platform_stats') {
        const courses = readJsonSafe(COURSES_PATH, []);
        const db = readJsonSafe(DB_PATH, {});
        return {
            content: [{
                type: 'text',
                text: JSON.stringify({
                    courses: courses.length,
                    jobs: Array.isArray(db.jobs) ? db.jobs.length : 0,
                    certificates: Array.isArray(db.certificates) ? db.certificates.length : 0
                }, null, 2)
            }]
        };
    }

    throw new Error(`Unknown tool: ${name}`);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });

rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    let req;
    try {
        req = JSON.parse(trimmed);
    } catch {
        return;
    }

    const { id, method, params } = req;
    if (id === undefined) return; // Notification, no response needed

    const send = (result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
    const sendError = (code, message) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');

    try {
        if (method === 'initialize') {
            return send({
                protocolVersion: '2024-11-05',
                capabilities: { tools: {} },
                serverInfo: { name: 'tech-indro-mcp', version: '1.0.0' }
            });
        }
        if (method === 'tools/list') {
            return send({ tools: TOOLS });
        }
        if (method === 'tools/call') {
            return send(handleToolCall(params?.name, params?.arguments));
        }
        return sendError(-32601, `Method not found: ${method}`);
    } catch (err) {
        return sendError(-32000, err.message);
    }
});
