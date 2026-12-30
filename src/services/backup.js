/**
 * Tech Indro Database Backup & Disaster Recovery Service
 * Supports PostgreSQL, MongoDB, and JSON DB snapshots (.json and .sql export + rotation).
 */
const fs = require('fs');
const path = require('path');
const dbService = require('./db');
const mongoService = require('./mongo');

const ROOT_DIR = path.resolve(__dirname, '../..');
const IS_VERCEL = process.env.VERCEL === '1' || Boolean(process.env.VERCEL);
const BACKUP_DIR = IS_VERCEL ? path.join('/tmp', 'backups') : path.join(ROOT_DIR, 'backups');
const COURSES_FILE = path.join(ROOT_DIR, 'courses.json');

function ensureBackupDir() {
    if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
    }
}

function sqlLiteral(val) {
    if (val === null || val === undefined) return 'NULL';
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (typeof val === 'number' && Number.isFinite(val)) return String(val);
    const str = typeof val === 'string' ? val : JSON.stringify(val);
    return "'" + str.replace(/'/g, "''") + "'";
}

function sanitizeUserRecord(u, includeSecrets) {
    if (!u || typeof u !== 'object') return u;
    if (includeSecrets) return { ...u };
    const copy = { ...u };
    delete copy.password;
    delete copy.twoFactorSecret;
    delete copy.pending2faSecret;
    delete copy.otp;
    delete copy.otpCode;
    return copy;
}

async function collectDatabaseSnapshot(options = {}) {
    const includeSecrets = Boolean(options.includeSecrets);
    const jsonDb = dbService.readDB() || {};
    let courses = [];
    try {
        if (fs.existsSync(COURSES_FILE)) {
            courses = JSON.parse(fs.readFileSync(COURSES_FILE, 'utf8'));
        }
    } catch {}

    let pgUsers = [];
    let pgCerts = [];
    let pgJobs = [];
    let pgContacts = [];
    let pgAnalytics = null;
    let postgresConnected = false;

    const pgPool = typeof dbService.pool === 'function' ? dbService.pool() : dbService.pool;
    if (dbService.isPostgres && dbService.isPostgres() && pgPool) {
        try {
            postgresConnected = true;
            const [uRes, cRes, jRes, ctRes, aRes] = await Promise.all([
                pgPool.query('SELECT * FROM users ORDER BY created_at DESC NULLS LAST'),
                pgPool.query('SELECT * FROM certificates ORDER BY created_at DESC NULLS LAST'),
                pgPool.query('SELECT * FROM jobs ORDER BY created_at DESC NULLS LAST'),
                pgPool.query('SELECT * FROM contacts ORDER BY created_at DESC NULLS LAST'),
                pgPool.query('SELECT * FROM site_analytics')
            ]);
            pgUsers = (uRes.rows || []).map(r => ({
                id: r.id,
                name: r.name,
                email: r.email,
                phone: r.phone,
                password: r.password,
                role: r.role,
                goal: r.goal,
                academicLevel: r.academic_level,
                state: r.state,
                referralCode: r.referral_code,
                provider: r.provider,
                enrolledCourses: r.enrolled_courses || [],
                twoFactorEnabled: Boolean(r.two_factor_enabled),
                twoFactorSecret: r.two_factor_secret || null,
                createdAt: r.created_at,
                updatedAt: r.updated_at
            }));
            pgCerts = (cRes.rows || []).map(r => ({
                id: r.id,
                certId: r.cert_id,
                studentName: r.student_name,
                courseName: r.course_name,
                issueDate: r.issue_date,
                score: r.score,
                qrData: r.qr_data,
                metadata: r.metadata || {}
            }));
            pgJobs = jRes.rows || [];
            pgContacts = ctRes.rows || [];
            const visitsRow = (aRes.rows || []).find(r => r.key === 'totalVisits');
            if (visitsRow) pgAnalytics = { totalVisits: Number(visitsRow.value || 0) };
        } catch (err) {
            console.warn('[Backup] PostgreSQL export fallback to JSON:', err.message);
            postgresConnected = false;
        }
    }

    let mongoUsers = [];
    let mongoPosts = [];
    const mongoConnected = Boolean(mongoService.isConnected && mongoService.isConnected());
    if (mongoConnected && mongoService.models) {
        try {
            if (mongoService.models.User) {
                mongoUsers = await mongoService.models.User.find({}).lean();
            }
            if (mongoService.models.InspiroPost) {
                mongoPosts = await mongoService.models.InspiroPost.find({}).lean();
            }
        } catch (err) {
            console.warn('[Backup] MongoDB export warning:', err.message);
        }
    }

    // Merge unique users prioritizing PostgreSQL -> MongoDB -> JSON
    const userMap = new Map();
    const ingestUsers = (list) => {
        for (const u of (list || [])) {
            if (!u) continue;
            const key = String(u.email || u.id || '').toLowerCase();
            if (!key) continue;
            if (!userMap.has(key)) {
                userMap.set(key, sanitizeUserRecord(u, includeSecrets));
            }
        }
    };
    ingestUsers(pgUsers);
    ingestUsers(mongoUsers);
    ingestUsers(jsonDb.users);

    const users = Array.from(userMap.values());
    const certificates = pgCerts.length ? pgCerts : (Array.isArray(jsonDb.certificates) ? jsonDb.certificates : []);
    const jobs = pgJobs.length ? pgJobs : (Array.isArray(jsonDb.jobs) ? jsonDb.jobs : []);
    const contacts = pgContacts.length ? pgContacts : (Array.isArray(jsonDb.contacts) ? jsonDb.contacts : []);
    const inspiroPosts = mongoPosts.length ? mongoPosts : (Array.isArray(jsonDb.inspiroPosts) ? jsonDb.inspiroPosts : []);
    const analytics = pgAnalytics || jsonDb.analytics || { totalVisits: 0 };

    return {
        exportedAt: new Date().toISOString(),
        platform: 'Tech Indro',
        version: '1.0',
        storageStatus: {
            postgresConnected,
            mongoConnected,
            ephemeralServerlessFilesystem: IS_VERCEL,
            persistentCloudDbConfigured: postgresConnected || mongoConnected
        },
        sanitized: !includeSecrets,
        counts: {
            users: users.length,
            certificates: certificates.length,
            jobs: jobs.length,
            contacts: contacts.length,
            inspiroPosts: inspiroPosts.length,
            courses: Array.isArray(courses) ? courses.length : 0
        },
        data: {
            users,
            certificates,
            jobs,
            contacts,
            inspiroPosts,
            analytics,
            courses,
            jivaEvaluations: Array.isArray(jsonDb.jivaEvaluations) ? jsonDb.jivaEvaluations : [],
            roadmaps: Array.isArray(jsonDb.roadmaps) ? jsonDb.roadmaps : [],
            jobMatchLogs: Array.isArray(jsonDb.jobMatchLogs) ? jsonDb.jobMatchLogs : []
        }
    };
}

function generateSqlDump(snapshot) {
    const d = (snapshot && snapshot.data) || {};
    const lines = [
        '-- Tech Indro Database Backup SQL',
        `-- Exported At: ${snapshot?.exportedAt || new Date().toISOString()}`,
        `-- Users: ${(d.users || []).length}, Certificates: ${(d.certificates || []).length}, Jobs: ${(d.jobs || []).length}`,
        'BEGIN;',
        ''
    ];

    for (const u of (d.users || [])) {
        const id = u.id || ('usr_' + Date.now());
        const email = u.email || `${id}@placeholder.local`;
        lines.push(
            `INSERT INTO users (id, name, email, phone, password, role, goal, academic_level, state, referral_code, provider, enrolled_courses) ` +
            `VALUES (${sqlLiteral(String(id))}, ${sqlLiteral(u.name || '')}, ${sqlLiteral(email)}, ${sqlLiteral(u.phone || '')}, ` +
            `${sqlLiteral(u.password || '')}, ${sqlLiteral(u.role || 'student')}, ${sqlLiteral(u.goal || '')}, ` +
            `${sqlLiteral(u.academicLevel || '')}, ${sqlLiteral(u.state || '')}, ${sqlLiteral(u.referralCode || '')}, ` +
            `${sqlLiteral(u.provider || 'local')}, ${sqlLiteral(JSON.stringify(u.enrolledCourses || []))}::jsonb) ` +
            `ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, phone = EXCLUDED.phone, role = EXCLUDED.role, enrolled_courses = EXCLUDED.enrolled_courses, updated_at = NOW();`
        );
    }

    for (const c of (d.certificates || [])) {
        const id = c.id || c.certId || ('cert_' + Date.now());
        lines.push(
            `INSERT INTO certificates (id, cert_id, student_name, course_name, issue_date, score, qr_data, metadata) ` +
            `VALUES (${sqlLiteral(String(id))}, ${sqlLiteral(String(c.certId || id))}, ${sqlLiteral(c.studentName || '')}, ` +
            `${sqlLiteral(c.courseName || '')}, ${sqlLiteral(c.issueDate || '')}, ${sqlLiteral(String(c.score || ''))}, ` +
            `${sqlLiteral(c.qrData || '')}, ${sqlLiteral(JSON.stringify(c.metadata || {}))}::jsonb) ` +
            `ON CONFLICT (cert_id) DO UPDATE SET student_name = EXCLUDED.student_name, score = EXCLUDED.score, metadata = EXCLUDED.metadata;`
        );
    }

    for (const j of (d.jobs || [])) {
        const id = j.id || ('job_' + Math.random().toString(36).slice(2, 10));
        lines.push(
            `INSERT INTO jobs (id, title, company, location, url, salary, tags) ` +
            `VALUES (${sqlLiteral(String(id))}, ${sqlLiteral(j.title || '')}, ${sqlLiteral(j.company || '')}, ` +
            `${sqlLiteral(j.location || '')}, ${sqlLiteral(j.url || '')}, ${sqlLiteral(j.salary || '')}, ` +
            `${sqlLiteral(JSON.stringify(j.tags || []))}::jsonb) ` +
            `ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, company = EXCLUDED.company, salary = EXCLUDED.salary;`
        );
    }

    const totalVisits = Number(d.analytics?.totalVisits || 0);
    lines.push(
        `INSERT INTO site_analytics (key, value, updated_at) VALUES ('totalVisits', ${totalVisits}, NOW()) ` +
        `ON CONFLICT (key) DO UPDATE SET value = GREATEST(site_analytics.value, EXCLUDED.value), updated_at = NOW();`
    );

    lines.push('', 'COMMIT;', '');
    return lines.join('\n');
}

function rotateOldBackups(maxKeep = 15) {
    try {
        ensureBackupDir();
        const jsonFiles = fs.readdirSync(BACKUP_DIR)
            .filter(f => f.startsWith('backup-') && f.endsWith('.json'))
            .sort()
            .reverse();
        const toDelete = jsonFiles.slice(maxKeep);
        for (const jf of toDelete) {
            const base = jf.replace(/\.json$/, '');
            try { fs.unlinkSync(path.join(BACKUP_DIR, jf)); } catch {}
            try { fs.unlinkSync(path.join(BACKUP_DIR, base + '.sql')); } catch {}
        }
    } catch {}
}

function listLocalBackups() {
    try {
        if (!fs.existsSync(BACKUP_DIR)) return [];
        return fs.readdirSync(BACKUP_DIR)
            .filter(f => f.startsWith('backup-') && (f.endsWith('.json') || f.endsWith('.sql')))
            .sort()
            .reverse()
            .slice(0, 30)
            .map(name => {
                const st = fs.statSync(path.join(BACKUP_DIR, name));
                return {
                    filename: name,
                    format: name.endsWith('.sql') ? 'sql' : 'json',
                    sizeBytes: st.size,
                    createdAt: st.mtime.toISOString()
                };
            });
    } catch {
        return [];
    }
}

async function writeLocalBackupSnapshot(options = {}) {
    const reason = options.reason || 'manual';
    const maxKeep = options.maxKeep || 15;
    const includeSecrets = Boolean(options.includeSecrets);
    ensureBackupDir();

    const snapshot = await collectDatabaseSnapshot({ includeSecrets });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const jsonName = `backup-${stamp}-${reason}.json`;
    const sqlName = `backup-${stamp}-${reason}.sql`;

    const jsonPath = path.join(BACKUP_DIR, jsonName);
    const sqlPath = path.join(BACKUP_DIR, sqlName);

    fs.writeFileSync(jsonPath, JSON.stringify(snapshot, null, 2), 'utf8');
    fs.writeFileSync(sqlPath, generateSqlDump(snapshot), 'utf8');
    rotateOldBackups(maxKeep);

    return {
        success: true,
        backupDir: BACKUP_DIR,
        files: [jsonName, sqlName],
        counts: snapshot.counts,
        exportedAt: snapshot.exportedAt,
        storageStatus: snapshot.storageStatus
    };
}

module.exports = {
    BACKUP_DIR,
    collectDatabaseSnapshot,
    generateSqlDump,
    writeLocalBackupSnapshot,
    listLocalBackups
};
