const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoService = require('./mongo');
const {
    TSOC_PASS_MAX_PER_USER,
    normalizeGithubHandle,
    sanitizePassFullName,
    validateAndCreateBuilderPass,
    getBuilderPassStats,
    recordBuilderPassDownload
} = require('../utils/tsoc-points');

const isVercel = process.env.VERCEL === '1' || process.env.VERCEL;
const JSON_DB_FILE = isVercel ? path.join('/tmp', 'database.json') : path.join(__dirname, '../../database.json');

// Connect to MongoDB asynchronously & sync existing users
mongoService.connect().then(async () => {
    if (mongoService.isConnected()) {
        try {
            const db = readJsonDB();
            if (db.users && db.users.length) {
                await mongoService.syncUsersFromJson(db.users);
            }
        } catch (e) {
            console.warn('[MongoDB] Sync on init error:', e.message);
        }
    }
}).catch(err => {
    console.warn('[MongoDB] Background connect error:', err.message);
});

// Check for Postgres connection string (Supabase / Neon / AWS / Railway)
const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.SUPABASE_DB_URL;

let pool = null;
let isPostgresAvailable = false;

if (connectionString) {
    try {
        pool = new Pool({
            connectionString,
            ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: false },
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 5000,
        });

        // Test connection
        pool.query('SELECT NOW()')
            .then(async () => {
                isPostgresAvailable = true;
                console.log('[PostgreSQL] Connected successfully to Cloud Database.');
                await initializeTables();
            })
            .catch(err => {
                console.warn('[PostgreSQL] Connection failed, falling back to local storage:', err.message);
                isPostgresAvailable = false;
            });
    } catch (e) {
        console.warn('[PostgreSQL] Initialization error:', e.message);
    }
} else {
    console.log('[Database] DATABASE_URL not set in .env. Operating in Multi-Database (MongoDB / JSON) mode.');
}

/**
 * Initializes SQL schema for Tech Indro platform
 */
async function initializeTables() {
    if (!pool) return;
    const client = await pool.connect();
    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS users (
                id VARCHAR(100) PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255) UNIQUE,
                phone VARCHAR(50),
                password VARCHAR(255),
                role VARCHAR(50) DEFAULT 'student',
                goal VARCHAR(255),
                academic_level VARCHAR(255),
                state VARCHAR(100),
                referral_code VARCHAR(100),
                provider VARCHAR(50),
                enrolled_courses JSONB DEFAULT '[]'::jsonb,
                two_factor_enabled BOOLEAN DEFAULT FALSE,
                two_factor_secret VARCHAR(255),
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            );

            -- Ensure columns exist in case table was created earlier
            ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT FALSE;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_secret VARCHAR(255);

            CREATE TABLE IF NOT EXISTS certificates (
                id VARCHAR(100) PRIMARY KEY,
                cert_id VARCHAR(100) UNIQUE NOT NULL,
                student_name VARCHAR(255) NOT NULL,
                course_name VARCHAR(255) NOT NULL,
                issue_date VARCHAR(100),
                score VARCHAR(50),
                qr_data TEXT,
                metadata JSONB DEFAULT '{}'::jsonb,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );

            CREATE TABLE IF NOT EXISTS jobs (
                id VARCHAR(100) PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                company VARCHAR(255) NOT NULL,
                location VARCHAR(255),
                url TEXT,
                salary VARCHAR(100),
                tags JSONB DEFAULT '[]'::jsonb,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );

            CREATE TABLE IF NOT EXISTS contacts (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255),
                phone VARCHAR(50),
                subject VARCHAR(255),
                message TEXT,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );

            CREATE TABLE IF NOT EXISTS mock_interviews (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(100),
                user_name VARCHAR(255),
                role VARCHAR(100),
                topic VARCHAR(100),
                overall_score NUMERIC(5,2),
                transcript JSONB DEFAULT '[]'::jsonb,
                feedback TEXT,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );

            CREATE TABLE IF NOT EXISTS site_analytics (
                key VARCHAR(100) PRIMARY KEY,
                value BIGINT DEFAULT 0,
                updated_at TIMESTAMPTZ DEFAULT NOW()
            );

            CREATE TABLE IF NOT EXISTS tsoc_builder_passes (
                id VARCHAR(100) PRIMARY KEY,
                serial_number SERIAL UNIQUE NOT NULL,
                serial_label VARCHAR(20) NOT NULL,
                user_id VARCHAR(100) NOT NULL,
                user_email VARCHAR(255),
                full_name VARCHAR(120) NOT NULL,
                github_handle VARCHAR(64) UNIQUE NOT NULL,
                edition VARCHAR(20) DEFAULT 'cream',
                download_count INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );

            ALTER TABLE tsoc_builder_passes ADD COLUMN IF NOT EXISTS download_count INTEGER NOT NULL DEFAULT 0;

            -- Indexes for fast queries
            CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
            CREATE INDEX IF NOT EXISTS idx_certificates_cert_id ON certificates(cert_id);
            CREATE INDEX IF NOT EXISTS idx_mock_interviews_user ON mock_interviews(user_id);
            CREATE INDEX IF NOT EXISTS idx_tsoc_passes_user ON tsoc_builder_passes(user_id);
        `);
        console.log('[PostgreSQL] Database tables & indexes verified/initialized.');
    } catch (err) {
        console.error('[PostgreSQL] Schema initialization error:', err.message);
    } finally {
        client.release();
    }
}

// Fallback JSON Helpers
function readJsonDB() {
    try {
        if (!fs.existsSync(JSON_DB_FILE)) {
            return { users: [], contacts: [], analytics: { totalVisits: 0 }, jobs: [], certificates: [] };
        }
        return JSON.parse(fs.readFileSync(JSON_DB_FILE, 'utf8'));
    } catch (e) {
        return { users: [], contacts: [], analytics: { totalVisits: 0 }, jobs: [], certificates: [] };
    }
}

function writeJsonDB(data) {
    try {
        fs.writeFileSync(JSON_DB_FILE, JSON.stringify(data, null, 2));
    } catch (e) {
        console.error('[JSON DB] Write error:', e.message);
    }
}

// --- Data Access Methods (Async & Universal) ---

const dbService = {
    isPostgres: () => isPostgresAvailable,
    isMongo: () => mongoService.isConnected(),
    mongo: () => mongoService,
    pool: () => pool,

    // USER OPERATIONS
    async findUserByEmail(email) {
        if (!email) return null;
        if (isPostgresAvailable && pool) {
            try {
                const res = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1', [email]);
                if (res.rows.length > 0) {
                    const row = res.rows[0];
                    return {
                        id: row.id,
                        name: row.name,
                        email: row.email,
                        phone: row.phone,
                        password: row.password,
                        role: row.role,
                        goal: row.goal,
                        academicLevel: row.academic_level,
                        state: row.state,
                        referralCode: row.referral_code,
                        provider: row.provider,
                        enrolledCourses: row.enrolled_courses || [],
                        twoFactorEnabled: !!row.two_factor_enabled,
                        twoFactorSecret: row.two_factor_secret || null,
                        createdAt: row.created_at
                    };
                }
            } catch (err) {
                console.error('[PostgreSQL] findUserByEmail error:', err.message);
            }
        }

        // Check MongoDB if connected
        if (mongoService.isConnected()) {
            try {
                const mUser = await mongoService.findUserByEmail(email);
                if (mUser) return mUser;
            } catch (err) {
                console.warn('[MongoDB] findUserByEmail error:', err.message);
            }
        }

        // Fallback to JSON
        const db = readJsonDB();
        return (db.users || []).find(u => u.email && u.email.toLowerCase() === email.toLowerCase()) || null;
    },

    async findUserById(id) {
        if (!id) return null;
        if (isPostgresAvailable && pool) {
            try {
                const res = await pool.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
                if (res.rows.length > 0) {
                    const row = res.rows[0];
                    return {
                        id: row.id,
                        name: row.name,
                        email: row.email,
                        phone: row.phone,
                        password: row.password,
                        role: row.role,
                        goal: row.goal,
                        academicLevel: row.academic_level,
                        state: row.state,
                        referralCode: row.referral_code,
                        provider: row.provider,
                        enrolledCourses: row.enrolled_courses || [],
                        twoFactorEnabled: !!row.two_factor_enabled,
                        twoFactorSecret: row.two_factor_secret || null,
                        createdAt: row.created_at
                    };
                }
            } catch (err) {
                console.error('[PostgreSQL] findUserById error:', err.message);
            }
        }

        // Check MongoDB if connected
        if (mongoService.isConnected()) {
            try {
                const mUser = await mongoService.findUserById(id);
                if (mUser) return mUser;
            } catch (err) {
                console.warn('[MongoDB] findUserById error:', err.message);
            }
        }

        const db = readJsonDB();
        return (db.users || []).find(u => String(u.id) === String(id)) || null;
    },

    async updateUser2FA(userId, enabled, secret) {
        if (!userId) return false;
        if (isPostgresAvailable && pool) {
            try {
                await pool.query(
                    'UPDATE users SET two_factor_enabled = $1, two_factor_secret = $2, updated_at = NOW() WHERE id = $3',
                    [enabled, secret, userId]
                );
            } catch (err) {
                console.error('[PostgreSQL] updateUser2FA error:', err.message);
            }
        }

        // Sync with MongoDB
        if (mongoService.isConnected()) {
            try {
                await mongoService.models.User.findOneAndUpdate(
                    { id: String(userId) },
                    { twoFactorEnabled: enabled, twoFactorSecret: secret, updatedAt: new Date() }
                );
            } catch (err) {
                console.warn('[MongoDB] updateUser2FA error:', err.message);
            }
        }

        const db = readJsonDB();
        const user = (db.users || []).find(u => String(u.id) === String(userId));
        if (user) {
            user.twoFactorEnabled = enabled;
            user.twoFactorSecret = secret;
            writeJsonDB(db);
            return true;
        }
        return true;
    },

    async createUser(user) {
        const id = user.id || Date.now().toString();
        const userObj = { ...user, id, enrolledCourses: user.enrolledCourses || [] };

        if (isPostgresAvailable && pool) {
            try {
                await pool.query(
                    `INSERT INTO users (id, name, email, phone, password, role, goal, academic_level, state, referral_code, provider, enrolled_courses)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                     ON CONFLICT (id) DO UPDATE SET
                        name = EXCLUDED.name,
                        phone = EXCLUDED.phone,
                        role = EXCLUDED.role,
                        enrolled_courses = EXCLUDED.enrolled_courses,
                        updated_at = NOW()`,
                    [
                        userObj.id,
                        userObj.name || '',
                        userObj.email || '',
                        userObj.phone || '',
                        userObj.password || '',
                        userObj.role || 'student',
                        userObj.goal || '',
                        userObj.academicLevel || '',
                        userObj.state || '',
                        userObj.referralCode || '',
                        userObj.provider || 'local',
                        JSON.stringify(userObj.enrolledCourses)
                    ]
                );
            } catch (err) {
                console.error('[PostgreSQL] createUser error:', err.message);
            }
        }

        // Sync to MongoDB
        if (mongoService.isConnected()) {
            try {
                await mongoService.saveUser(userObj);
            } catch (err) {
                console.warn('[MongoDB] createUser error:', err.message);
            }
        }

        // Fallback to JSON
        const db = readJsonDB();
        if (!db.users) db.users = [];
        const existingIdx = db.users.findIndex(u => (userObj.email && u.email === userObj.email) || u.id === userObj.id);
        if (existingIdx !== -1) {
            db.users[existingIdx] = { ...db.users[existingIdx], ...userObj };
        } else {
            db.users.push(userObj);
        }
        writeJsonDB(db);
        return userObj;
    },

    async updateUserCourses(userId, courseData) {
        if (isPostgresAvailable && pool) {
            try {
                const userRes = await pool.query('SELECT enrolled_courses FROM users WHERE id = $1', [userId]);
                if (userRes.rows.length > 0) {
                    let courses = userRes.rows[0].enrolled_courses || [];
                    if (!courses.some(c => c.courseId === courseData.courseId)) {
                        courses.push(courseData);
                        await pool.query('UPDATE users SET enrolled_courses = $1, updated_at = NOW() WHERE id = $2', [JSON.stringify(courses), userId]);
                    }
                }
            } catch (err) {
                console.error('[PostgreSQL] updateUserCourses error:', err.message);
            }
        }

        // Sync with MongoDB
        if (mongoService.isConnected()) {
            try {
                await mongoService.models.User.findOneAndUpdate(
                    { id: String(userId) },
                    { $addToSet: { enrolledCourses: courseData }, updatedAt: new Date() }
                );
            } catch (err) {
                console.warn('[MongoDB] updateUserCourses error:', err.message);
            }
        }

        const db = readJsonDB();
        const user = (db.users || []).find(u => String(u.id) === String(userId));
        if (user) {
            if (!user.enrolledCourses) user.enrolledCourses = [];
            if (!user.enrolledCourses.some(c => c.courseId === courseData.courseId)) {
                user.enrolledCourses.push(courseData);
                writeJsonDB(db);
            }
            return true;
        }
        return true;
    },

    // CERTIFICATES
    async findCertificate(certId) {
        if (!certId) return null;
        if (isPostgresAvailable && pool) {
            try {
                const res = await pool.query('SELECT * FROM certificates WHERE LOWER(cert_id) = LOWER($1) LIMIT 1', [certId]);
                if (res.rows.length > 0) {
                    const row = res.rows[0];
                    return {
                        id: row.id,
                        certId: row.cert_id,
                        studentName: row.student_name,
                        courseName: row.course_name,
                        issueDate: row.issue_date,
                        score: row.score,
                        qrData: row.qr_data,
                        metadata: row.metadata,
                        createdAt: row.created_at
                    };
                }
            } catch (err) {
                console.error('[PostgreSQL] findCertificate error:', err.message);
            }
        }

        // Check MongoDB
        if (mongoService.isConnected()) {
            try {
                const mCert = await mongoService.models.Certificate.findOne({
                    $or: [
                        { certId: new RegExp(`^${certId}$`, 'i') },
                        { id: new RegExp(`^${certId}$`, 'i') }
                    ]
                }).lean();
                if (mCert) return mCert;
            } catch (err) {
                console.warn('[MongoDB] findCertificate error:', err.message);
            }
        }

        const db = readJsonDB();
        return (db.certificates || []).find(c => (c.certId && c.certId.toLowerCase() === certId.toLowerCase()) || (c.id && c.id.toLowerCase() === certId.toLowerCase())) || null;
    },

    async saveCertificate(cert) {
        const id = cert.id || `cert_${Date.now()}`;
        const certObj = { ...cert, id };

        if (isPostgresAvailable && pool) {
            try {
                await pool.query(
                    `INSERT INTO certificates (id, cert_id, student_name, course_name, issue_date, score, qr_data, metadata)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                     ON CONFLICT (cert_id) DO UPDATE SET
                        student_name = EXCLUDED.student_name,
                        score = EXCLUDED.score,
                        metadata = EXCLUDED.metadata`,
                    [
                        certObj.id,
                        certObj.certId,
                        certObj.studentName,
                        certObj.courseName,
                        certObj.issueDate || new Date().toISOString().split('T')[0],
                        certObj.score || '100%',
                        certObj.qrData || '',
                        JSON.stringify(certObj.metadata || {})
                    ]
                );
            } catch (err) {
                console.error('[PostgreSQL] saveCertificate error:', err.message);
            }
        }

        // Sync with MongoDB
        if (mongoService.isConnected()) {
            try {
                await mongoService.models.Certificate.findOneAndUpdate(
                    { certId: certObj.certId },
                    { ...certObj },
                    { upsert: true, new: true }
                );
            } catch (err) {
                console.warn('[MongoDB] saveCertificate error:', err.message);
            }
        }

        const db = readJsonDB();
        if (!db.certificates) db.certificates = [];
        db.certificates.push(certObj);
        writeJsonDB(db);
        return certObj;
    },

    // ANALYTICS & VISITS
    async incrementVisits(count = 1) {
        if (isPostgresAvailable && pool) {
            try {
                const res = await pool.query(`
                    INSERT INTO site_analytics (key, value, updated_at)
                    VALUES ('totalVisits', $1, NOW())
                    ON CONFLICT (key) DO UPDATE SET
                        value = site_analytics.value + $1,
                        updated_at = NOW()
                    RETURNING value;
                `, [count]);
                return Number(res.rows[0]?.value || 0);
            } catch (err) {
                console.error('[PostgreSQL] incrementVisits error:', err.message);
            }
        }

        const db = readJsonDB();
        if (!db.analytics) db.analytics = { totalVisits: 0 };
        db.analytics.totalVisits = (db.analytics.totalVisits || 0) + count;
        writeJsonDB(db);
        return db.analytics.totalVisits;
    },

    async getTotalVisits() {
        if (isPostgresAvailable && pool) {
            try {
                const res = await pool.query("SELECT value FROM site_analytics WHERE key = 'totalVisits'");
                if (res.rows.length > 0) {
                    return Number(res.rows[0].value);
                }
            } catch (err) {
                console.error('[PostgreSQL] getTotalVisits error:', err.message);
            }
        }
        const db = readJsonDB();
        return db.analytics?.totalVisits || 0;
    },

    // TSOC OFFICIAL BUILDER PASSES (max 3 per user, max 1 per GitHub handle)
    async getUserTsocBuilderPasses(userId) {
        if (!userId) return [];
        const ownerId = String(userId).trim();

        if (isPostgresAvailable && pool) {
            try {
                const res = await pool.query(
                    `SELECT id, serial_number, serial_label, user_id, user_email, full_name, github_handle, edition, download_count, created_at
                     FROM tsoc_builder_passes
                     WHERE user_id = $1
                     ORDER BY serial_number DESC`,
                    [ownerId]
                );
                return res.rows.map((r) => ({
                    id: r.id,
                    serialNumber: Number(r.serial_number),
                    serialLabel: r.serial_label || ('#' + String(r.serial_number).padStart(4, '0')),
                    userId: r.user_id,
                    fullName: r.full_name,
                    githubHandle: r.github_handle,
                    edition: r.edition || 'cream',
                    downloadCount: Math.max(0, Number(r.download_count) || 0),
                    createdAt: r.created_at
                }));
            } catch (err) {
                console.error('[PostgreSQL] getUserTsocBuilderPasses error:', err.message);
            }
        }

        const db = readJsonDB();
        const passes = Array.isArray(db.tsocBuilderPasses) ? db.tsocBuilderPasses : [];
        return passes
            .filter((p) => p && String(p.userId) === ownerId)
            .sort((a, b) => (Number(b.serialNumber) || 0) - (Number(a.serialNumber) || 0))
            .map((p) => ({
                id: p.id,
                serialNumber: Number(p.serialNumber),
                serialLabel: p.serialLabel,
                userId: p.userId,
                fullName: p.fullName,
                githubHandle: p.githubHandle,
                edition: p.edition || 'cream',
                downloadCount: Math.max(0, Number(p.downloadCount) || 0),
                createdAt: p.createdAt
            }));
    },

    async claimTsocBuilderPass({ userId, userEmail, fullNameInput, githubInput, editionInput }) {
        if (isPostgresAvailable && pool) {
            if (!userId || !String(userId).trim()) {
                return { ok: false, status: 401, code: 'UNAUTHORIZED', error: 'Authentication required. Please log in first.' };
            }
            const fullName = sanitizePassFullName(fullNameInput);
            if (fullName.length < 2) {
                return { ok: false, status: 400, code: 'INVALID_NAME', error: 'Please enter your full name (at least 2 characters).' };
            }
            const githubHandle = normalizeGithubHandle(githubInput);
            if (!githubHandle) {
                return { ok: false, status: 400, code: 'INVALID_GITHUB', error: 'Please enter a valid GitHub handle (e.g. @username).' };
            }

            const ownerId = String(userId).trim();
            const edition = editionInput === 'blue' ? 'blue' : 'cream';
            const client = await pool.connect();
            try {
                await client.query('BEGIN');
                await client.query('SELECT pg_advisory_xact_lock(8842101)');

                const existingGhRes = await client.query(
                    `SELECT id, serial_number, serial_label, user_id, full_name, github_handle, edition, download_count, created_at
                     FROM tsoc_builder_passes WHERE LOWER(github_handle) = $1 LIMIT 1`,
                    [githubHandle]
                );
                if (existingGhRes.rows.length > 0) {
                    const row = existingGhRes.rows[0];
                    await client.query('ROLLBACK');
                    const existingPass = {
                        id: row.id,
                        serialNumber: Number(row.serial_number),
                        serialLabel: row.serial_label,
                        userId: row.user_id,
                        fullName: row.full_name,
                        githubHandle: row.github_handle,
                        edition: row.edition || 'cream',
                        downloadCount: Math.max(0, Number(row.download_count) || 0),
                        createdAt: row.created_at
                    };
                    if (String(row.user_id) === ownerId) {
                        return {
                            ok: false,
                            status: 409,
                            code: 'GITHUB_ALREADY_CLAIMED_BY_YOU',
                            existingPass,
                            error: `Only 1 Builder Pass is allowed per GitHub handle. You already generated ${existingPass.serialLabel} for @${githubHandle}.`
                        };
                    }
                    return {
                        ok: false,
                        status: 409,
                        code: 'GITHUB_ALREADY_CLAIMED',
                        error: `GitHub handle @${githubHandle} already has a Builder Pass issued. Only 1 pass per GitHub handle is allowed.`
                    };
                }

                const countRes = await client.query(
                    'SELECT COUNT(*)::int AS cnt FROM tsoc_builder_passes WHERE user_id = $1',
                    [ownerId]
                );
                const userCount = Number(countRes.rows[0]?.cnt || 0);
                if (userCount >= TSOC_PASS_MAX_PER_USER) {
                    await client.query('ROLLBACK');
                    return {
                        ok: false,
                        status: 403,
                        code: 'USER_PASS_LIMIT_REACHED',
                        error: `Pass limit reached: each account can create a maximum of ${TSOC_PASS_MAX_PER_USER} Builder Passes.`
                    };
                }

                const maxRes = await client.query('SELECT COALESCE(MAX(serial_number), 0)::int AS max_serial FROM tsoc_builder_passes');
                const serialNumber = Number(maxRes.rows[0]?.max_serial || 0) + 1;
                const serialLabel = '#' + String(serialNumber).padStart(4, '0');
                const id = `tbp_${crypto.randomBytes(6).toString('hex')}`;

                const insertRes = await client.query(
                    `INSERT INTO tsoc_builder_passes (id, serial_number, serial_label, user_id, user_email, full_name, github_handle, edition, download_count)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0)
                     RETURNING id, serial_number, serial_label, user_id, full_name, github_handle, edition, download_count, created_at`,
                    [id, serialNumber, serialLabel, ownerId, userEmail ? String(userEmail).trim().toLowerCase() : null, fullName, githubHandle, edition]
                );
                await client.query('COMMIT');
                const r = insertRes.rows[0];
                return {
                    ok: true,
                    status: 201,
                    pass: {
                        id: r.id,
                        serialNumber: Number(r.serial_number),
                        serialLabel: r.serial_label,
                        userId: r.user_id,
                        fullName: r.full_name,
                        githubHandle: r.github_handle,
                        edition: r.edition || 'cream',
                        downloadCount: Math.max(0, Number(r.download_count) || 0),
                        createdAt: r.created_at
                    },
                    remainingPasses: TSOC_PASS_MAX_PER_USER - (userCount + 1),
                    maxPasses: TSOC_PASS_MAX_PER_USER
                };
            } catch (err) {
                try { await client.query('ROLLBACK'); } catch (_) {}
                console.error('[PostgreSQL] claimTsocBuilderPass error:', err.message);
            } finally {
                client.release();
            }
        }

        const db = readJsonDB();
        const result = validateAndCreateBuilderPass({
            db,
            userId,
            userEmail,
            fullNameInput,
            githubInput,
            editionInput
        });
        if (result.ok) {
            writeJsonDB(db);
        }
        return result;
    },

    async getPublicTsocBuilderPassStats() {
        if (isPostgresAvailable && pool) {
            try {
                const res = await pool.query(
                    'SELECT COUNT(*)::int AS total_passes, COALESCE(SUM(download_count), 0)::bigint AS total_downloads FROM tsoc_builder_passes'
                );
                return {
                    totalPassesIssued: Number(res.rows[0]?.total_passes || 0),
                    totalDownloads: Number(res.rows[0]?.total_downloads || 0)
                };
            } catch (err) {
                console.error('[PostgreSQL] getPublicTsocBuilderPassStats error:', err.message);
            }
        }
        return getBuilderPassStats(readJsonDB());
    },

    async recordTsocBuilderPassDownload({ userId, passId }) {
        if (!userId || !String(userId).trim()) {
            return { ok: false, status: 401, code: 'UNAUTHORIZED', error: 'Authentication required to download Builder Pass.' };
        }
        const ownerId = String(userId).trim();
        const cleanPassId = String(passId || '').trim();

        if (isPostgresAvailable && pool) {
            try {
                const upRes = await pool.query(
                    `UPDATE tsoc_builder_passes
                     SET download_count = download_count + 1
                     WHERE id = $1 AND user_id = $2
                     RETURNING id, serial_number, serial_label, user_id, full_name, github_handle, edition, download_count, created_at`,
                    [cleanPassId, ownerId]
                );
                if (upRes.rows.length === 0) {
                    return { ok: false, status: 404, code: 'PASS_NOT_FOUND', error: 'Builder Pass not found for your account.' };
                }
                const stats = await this.getPublicTsocBuilderPassStats();
                const r = upRes.rows[0];
                return {
                    ok: true,
                    status: 200,
                    pass: {
                        id: r.id,
                        serialNumber: Number(r.serial_number),
                        serialLabel: r.serial_label,
                        userId: r.user_id,
                        fullName: r.full_name,
                        githubHandle: r.github_handle,
                        edition: r.edition || 'cream',
                        downloadCount: Math.max(0, Number(r.download_count) || 0),
                        createdAt: r.created_at
                    },
                    totalDownloads: stats.totalDownloads,
                    totalPassesIssued: stats.totalPassesIssued
                };
            } catch (err) {
                console.error('[PostgreSQL] recordTsocBuilderPassDownload error:', err.message);
            }
        }

        const db = readJsonDB();
        const result = recordBuilderPassDownload({ db, userId: ownerId, passId: cleanPassId });
        if (result.ok) {
            writeJsonDB(db);
        }
        return result;
    },

    // RAW PASSTHROUGH / COMPATIBILITY
    readDB: readJsonDB,
    writeDB: writeJsonDB
};

module.exports = dbService;
