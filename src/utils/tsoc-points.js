/**
 * TSOC (Tech Indro Summer of Code) Points & Admin Redemption Domain Logic.
 *
 * Security boundary:
 * - Public / student functions NEVER expose INR conversion rates, cash values,
 *   or monthly redemption caps.
 * - Secret INR conversion functions are explicitly prefixed for admin-only use
 *   and must ONLY be invoked behind RBAC `requireRole('admin')` endpoints.
 */

const crypto = require('crypto');

const TSOC_POINT_RULES = Object.freeze({
    hour: 1000,
    small_task: 5000,
    big_project: 20000
});

const TSOC_PASS_MAX_PER_USER = 3;

function normalizeGithubHandle(raw) {
    let clean = String(raw || '').trim();
    clean = clean.replace(/^https?:\/\/(?:www\.)?github\.com\//i, '');
    clean = clean.replace(/[/?#].*$/, '').replace(/^@+/, '').trim().toLowerCase();
    if (!/^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/.test(clean)) {
        return null;
    }
    return clean;
}

function sanitizePassFullName(raw) {
    return String(raw || '')
        .replace(/[<>]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 36);
}

// Secret admin-only conversion constants (never serialize on public/student routes)
const ADMIN_SECRET_CONVERSION = Object.freeze({
    pointsPerUnit: 1000,
    inrPerUnit: 10,
    maxMonthlyPoints: 50000,
    maxMonthlyInr: 500
});

const DEFAULT_TSOC_SEED = Object.freeze([]);

function normalizeNameSlug(name) {
    return String(name || 'contributor')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'contributor';
}

function buildContributorKey({ userId, email, name }) {
    if (userId) return `uid:${String(userId).trim()}`;
    if (email) return `email:${String(email).trim().toLowerCase()}`;
    return `name:${normalizeNameSlug(name)}`;
}

function getCurrentMonthKey(dateInput) {
    const dt = dateInput ? new Date(dateInput) : new Date();
    const safeDate = Number.isNaN(dt.getTime()) ? new Date() : dt;
    const year = safeDate.getUTCFullYear();
    const month = String(safeDate.getUTCMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}

/**
 * Computes points and logged hours for a single contribution entry.
 */
function calculateContributionMetrics(type, quantityInput, optionalHoursInput) {
    const cleanType = String(type || '').trim();
    if (!Object.prototype.hasOwnProperty.call(TSOC_POINT_RULES, cleanType)) {
        throw new Error(`Invalid TSOC contribution type: '${cleanType}'. Allowed: hour, small_task, big_project.`);
    }

    const quantity = Number(quantityInput);
    if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new Error('Quantity must be a positive number.');
    }

    if (cleanType !== 'hour' && !Number.isInteger(quantity)) {
        throw new Error('Task and project counts must be whole integers.');
    }

    const points = Math.round(quantity * TSOC_POINT_RULES[cleanType]);
    let hours = 0;

    if (cleanType === 'hour') {
        hours = Math.round(quantity * 100) / 100;
    } else if (optionalHoursInput !== undefined && optionalHoursInput !== null && optionalHoursInput !== '') {
        const parsedHours = Number(optionalHoursInput);
        if (!Number.isFinite(parsedHours) || parsedHours < 0) {
            throw new Error('Logged hours must be zero or positive.');
        }
        hours = Math.round(parsedHours * 100) / 100;
    }

    return {
        type: cleanType,
        quantity,
        hours,
        points
    };
}

/**
 * Ensures database object has initialized tsocContributions and tsocRedemptions arrays.
 * Seeds initial sample contributions once only when tsocContributions has never been created.
 */
function ensureTsocStore(db) {
    let mutated = false;
    if (!db || typeof db !== 'object') {
        return { mutated: false, db };
    }
    if (!Array.isArray(db.tsocContributions)) {
        db.tsocContributions = DEFAULT_TSOC_SEED.map((entry) => ({ ...entry }));
        mutated = true;
    }
    if (!Array.isArray(db.tsocRedemptions)) {
        db.tsocRedemptions = [];
        mutated = true;
    }
    if (!Array.isArray(db.tsocBuilderPasses)) {
        db.tsocBuilderPasses = [];
        mutated = true;
    }
    if (!db.tsocPassMetrics || typeof db.tsocPassMetrics !== 'object') {
        db.tsocPassMetrics = { totalDownloads: 0 };
        mutated = true;
    }
    return { mutated, db };
}

/**
 * Enforces authentic Builder Pass issuance limits:
 * - User must be logged in (valid userId)
 * - At most 1 Builder Pass per GitHub handle across all accounts
 * - At most 3 Builder Passes per user account
 */
function validateAndCreateBuilderPass({ db, userId, userEmail, fullNameInput, githubInput, editionInput }) {
    if (!userId || !String(userId).trim()) {
        return {
            ok: false,
            status: 401,
            code: 'UNAUTHORIZED',
            error: 'Authentication required. Please log in to claim or download a Builder Pass.'
        };
    }

    const fullName = sanitizePassFullName(fullNameInput);
    if (fullName.length < 2) {
        return {
            ok: false,
            status: 400,
            code: 'INVALID_NAME',
            error: 'Please enter your full name (at least 2 characters).'
        };
    }

    const githubHandle = normalizeGithubHandle(githubInput);
    if (!githubHandle) {
        return {
            ok: false,
            status: 400,
            code: 'INVALID_GITHUB',
            error: 'Please enter a valid GitHub handle (e.g. @username).'
        };
    }

    ensureTsocStore(db);
    const passes = db.tsocBuilderPasses;
    const ownerId = String(userId).trim();

    const existingGithubPass = passes.find(
        (p) => p && String(p.githubHandle || '').trim().toLowerCase() === githubHandle
    );
    if (existingGithubPass) {
        if (String(existingGithubPass.userId) === ownerId) {
            return {
                ok: false,
                status: 409,
                code: 'GITHUB_ALREADY_CLAIMED_BY_YOU',
                existingPass: existingGithubPass,
                error: `Only 1 Builder Pass is allowed per GitHub handle. You already generated ${existingGithubPass.serialLabel} for @${githubHandle}.`
            };
        }
        return {
            ok: false,
            status: 409,
            code: 'GITHUB_ALREADY_CLAIMED',
            error: `GitHub handle @${githubHandle} already has a Builder Pass issued. Only 1 pass per GitHub handle is allowed.`
        };
    }

    const userPasses = passes.filter((p) => p && String(p.userId) === ownerId);
    if (userPasses.length >= TSOC_PASS_MAX_PER_USER) {
        return {
            ok: false,
            status: 403,
            code: 'USER_PASS_LIMIT_REACHED',
            error: `Pass limit reached: each account can create a maximum of ${TSOC_PASS_MAX_PER_USER} Builder Passes.`
        };
    }

    const maxSerial = passes.reduce((m, p) => Math.max(m, Number(p && p.serialNumber) || 0), 0);
    const serialNumber = maxSerial + 1;
    const serialLabel = '#' + String(serialNumber).padStart(4, '0');
    const edition = editionInput === 'blue' ? 'blue' : 'cream';

    const pass = {
        id: `tbp_${crypto.randomBytes(6).toString('hex')}`,
        serialNumber,
        serialLabel,
        userId: ownerId,
        userEmail: userEmail ? String(userEmail).trim().toLowerCase() : null,
        fullName,
        githubHandle,
        edition,
        downloadCount: 0,
        createdAt: new Date().toISOString()
    };

    passes.push(pass);
    return {
        ok: true,
        status: 201,
        pass,
        remainingPasses: TSOC_PASS_MAX_PER_USER - (userPasses.length + 1),
        maxPasses: TSOC_PASS_MAX_PER_USER
    };
}

function getBuilderPassStats(db) {
    const passes = db && Array.isArray(db.tsocBuilderPasses) ? db.tsocBuilderPasses : [];
    const totalDownloads = passes.reduce((sum, p) => sum + Math.max(0, Number(p && p.downloadCount) || 0), 0);
    return {
        totalPassesIssued: passes.length,
        totalDownloads
    };
}

function recordBuilderPassDownload({ db, userId, passId }) {
    if (!userId || !String(userId).trim()) {
        return {
            ok: false,
            status: 401,
            code: 'UNAUTHORIZED',
            error: 'Authentication required to download Builder Pass.'
        };
    }

    ensureTsocStore(db);
    const ownerId = String(userId).trim();
    const targetId = String(passId || '').trim();
    const pass = db.tsocBuilderPasses.find(
        (p) => p && String(p.id) === targetId && String(p.userId) === ownerId
    );
    if (!pass) {
        return {
            ok: false,
            status: 404,
            code: 'PASS_NOT_FOUND',
            error: 'Builder Pass not found for your account.'
        };
    }

    pass.downloadCount = Math.max(0, Number(pass.downloadCount) || 0) + 1;
    pass.lastDownloadedAt = new Date().toISOString();
    const stats = getBuilderPassStats(db);
    db.tsocPassMetrics.totalDownloads = stats.totalDownloads;

    return {
        ok: true,
        status: 200,
        pass,
        totalDownloads: stats.totalDownloads,
        totalPassesIssued: stats.totalPassesIssued
    };
}

/**
 * Aggregates contributions per contributor, merges multiple aliases belonging to the same user,
 * and returns public-safe leaderboard rows sorted by Highest Points first.
 */
function buildTsocLeaderboard(contributions = [], users = []) {
    const usersById = new Map();
    const usersByEmail = new Map();

    for (const user of Array.isArray(users) ? users : []) {
        if (user && user.id) usersById.set(String(user.id), user);
        if (user && user.email) usersByEmail.set(String(user.email).trim().toLowerCase(), user);
    }

    const map = new Map();

    for (const item of Array.isArray(contributions) ? contributions : []) {
        if (!item) continue;
        const matchedUser =
            (item.userId && usersById.get(String(item.userId))) ||
            (item.email && usersByEmail.get(String(item.email).trim().toLowerCase())) ||
            null;

        const resolvedUserId = matchedUser ? String(matchedUser.id) : (item.userId ? String(item.userId) : null);
        const resolvedName = (matchedUser && matchedUser.name) || item.name || 'TSOC Contributor';
        const key = buildContributorKey({
            userId: resolvedUserId,
            email: item.email,
            name: resolvedName
        });

        if (!map.has(key)) {
            map.set(key, {
                contributorKey: key,
                userId: resolvedUserId,
                name: resolvedName,
                totalHours: 0,
                totalPoints: 0,
                hoursEntries: 0,
                smallTasksCount: 0,
                bigProjectsCount: 0,
                lastActivityAt: item.createdAt || null
            });
        }

        const bucket = map.get(key);
        const safePoints = Math.max(0, Math.round(Number(item.points) || 0));
        const safeHours = Math.max(0, Number(item.hours) || 0);

        bucket.totalPoints += safePoints;
        bucket.totalHours = Math.round((bucket.totalHours + safeHours) * 100) / 100;

        if (item.type === 'hour') {
            bucket.hoursEntries += Number(item.quantity) || 0;
        } else if (item.type === 'small_task') {
            bucket.smallTasksCount += Number(item.quantity) || 0;
        } else if (item.type === 'big_project') {
            bucket.bigProjectsCount += Number(item.quantity) || 0;
        }

        if (item.createdAt && (!bucket.lastActivityAt || String(item.createdAt) > String(bucket.lastActivityAt))) {
            bucket.lastActivityAt = item.createdAt;
        }
    }

    const sorted = Array.from(map.values()).sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        if (b.totalHours !== a.totalHours) return b.totalHours - a.totalHours;
        return String(a.name).localeCompare(String(b.name));
    });

    return sorted.map((row, idx) => ({
        rank: idx + 1,
        contributorKey: row.contributorKey,
        name: row.name,
        totalHours: row.totalHours,
        totalPoints: row.totalPoints,
        smallTasksCount: row.smallTasksCount,
        bigProjectsCount: row.bigProjectsCount
    }));
}

/**
 * Resolves a single signed-in user's public TSOC summary (Total Points, Total Hours, Rank).
 * Strictly excludes INR conversion data and monthly redemption limits.
 */
function getPublicUserTsocStats(user, contributions = [], allUsers = []) {
    const leaderboard = buildTsocLeaderboard(contributions, allUsers);
    const totalContributors = leaderboard.length;

    const uidKey = user && user.id ? buildContributorKey({ userId: user.id }) : null;
    const emailKey = user && user.email ? buildContributorKey({ email: user.email }) : null;
    const nameKey = user && user.name ? buildContributorKey({ name: user.name }) : null;

    const entry = leaderboard.find((row) =>
        (uidKey && row.contributorKey === uidKey) ||
        (emailKey && row.contributorKey === emailKey) ||
        (nameKey && row.contributorKey === nameKey)
    );

    const recentContributions = (Array.isArray(contributions) ? contributions : [])
        .filter((item) => {
            if (!item) return false;
            if (user && user.id && item.userId && String(item.userId) === String(user.id)) return true;
            if (user && user.email && item.email && String(item.email).trim().toLowerCase() === String(user.email).trim().toLowerCase()) return true;
            if (nameKey && buildContributorKey({ name: item.name }) === nameKey && !item.userId) return true;
            return false;
        })
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
        .slice(0, 10)
        .map((item) => ({
            id: item.id,
            type: item.type,
            quantity: item.quantity,
            hours: item.hours,
            points: item.points,
            note: item.note || '',
            createdAt: item.createdAt
        }));

    return {
        name: (user && user.name) || (entry && entry.name) || 'TSOC Contributor',
        totalPoints: entry ? entry.totalPoints : 0,
        totalHours: entry ? entry.totalHours : 0,
        rank: entry ? entry.rank : null,
        totalContributors,
        smallTasksCount: entry ? entry.smallTasksCount : 0,
        bigProjectsCount: entry ? entry.bigProjectsCount : 0,
        recentContributions
    };
}

/**
 * ADMIN-ONLY: Converts TSOC points into INR (1000 Points = 10₹).
 */
function convertPointsToInrAdminOnly(points) {
    const safePoints = Math.max(0, Number(points) || 0);
    return Math.round((safePoints / ADMIN_SECRET_CONVERSION.pointsPerUnit) * ADMIN_SECRET_CONVERSION.inrPerUnit * 100) / 100;
}

/**
 * ADMIN-ONLY: Builds full contributor accounting with INR values and monthly 50,000 Pts = 500₹ cap tracking.
 */
function buildAdminTsocOverview(db, monthKeyInput) {
    const monthKey = monthKeyInput || getCurrentMonthKey();
    const contributions = Array.isArray(db && db.tsocContributions) ? db.tsocContributions : [];
    const redemptions = Array.isArray(db && db.tsocRedemptions) ? db.tsocRedemptions : [];
    const users = Array.isArray(db && db.users) ? db.users : [];

    const leaderboard = buildTsocLeaderboard(contributions, users);
    const totalRedeemedAllTimeByKey = new Map();
    const redeemedThisMonthByKey = new Map();

    for (const red of redemptions) {
        if (!red) continue;
        const key = red.contributorKey || buildContributorKey({ userId: red.userId, email: red.email, name: red.name });
        const pts = Math.max(0, Math.round(Number(red.points) || 0));
        totalRedeemedAllTimeByKey.set(key, (totalRedeemedAllTimeByKey.get(key) || 0) + pts);

        const redMonth = red.monthKey || getCurrentMonthKey(red.createdAt);
        if (redMonth === monthKey) {
            redeemedThisMonthByKey.set(key, (redeemedThisMonthByKey.get(key) || 0) + pts);
        }
    }

    const contributors = leaderboard.map((row) => {
        const redeemedAllTime = totalRedeemedAllTimeByKey.get(row.contributorKey) || 0;
        const redeemedThisMonth = redeemedThisMonthByKey.get(row.contributorKey) || 0;
        const availablePoints = Math.max(0, row.totalPoints - redeemedAllTime);
        const remainingMonthlyPointsCap = Math.max(0, ADMIN_SECRET_CONVERSION.maxMonthlyPoints - redeemedThisMonth);
        const redeemableNowPoints = Math.min(availablePoints, remainingMonthlyPointsCap);

        return {
            rank: row.rank,
            contributorKey: row.contributorKey,
            name: row.name,
            totalHours: row.totalHours,
            totalPoints: row.totalPoints,
            smallTasksCount: row.smallTasksCount,
            bigProjectsCount: row.bigProjectsCount,
            earnedInrValue: convertPointsToInrAdminOnly(row.totalPoints),
            redeemedAllTimePoints: redeemedAllTime,
            redeemedAllTimeInr: convertPointsToInrAdminOnly(redeemedAllTime),
            availablePoints,
            availableInr: convertPointsToInrAdminOnly(availablePoints),
            monthlyRedeemedPoints: redeemedThisMonth,
            monthlyRedeemedInr: convertPointsToInrAdminOnly(redeemedThisMonth),
            remainingMonthlyPointsCap,
            remainingMonthlyInrCap: convertPointsToInrAdminOnly(remainingMonthlyPointsCap),
            redeemableNowPoints,
            redeemableNowInr: convertPointsToInrAdminOnly(redeemableNowPoints)
        };
    });

    const totalPointsPool = contributors.reduce((sum, c) => sum + c.totalPoints, 0);
    const totalRedeemedThisMonthPoints = contributors.reduce((sum, c) => sum + c.monthlyRedeemedPoints, 0);

    return {
        monthKey,
        rules: TSOC_POINT_RULES,
        conversion: ADMIN_SECRET_CONVERSION,
        totals: {
            contributorsCount: contributors.length,
            totalPointsPool,
            totalPoolInrValue: convertPointsToInrAdminOnly(totalPointsPool),
            totalRedeemedThisMonthPoints,
            totalRedeemedThisMonthInr: convertPointsToInrAdminOnly(totalRedeemedThisMonthPoints)
        },
        contributors,
        recentContributions: [...contributions]
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
            .slice(0, 20),
        recentRedemptions: [...redemptions]
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
            .slice(0, 20)
    };
}

/**
 * ADMIN-ONLY: Validates a monthly cash redemption against balance and the 50,000 Pts = 500₹ monthly cap.
 */
function validateAdminRedemption({ db, contributorKey, name, userId, email, pointsInput, monthKeyInput }) {
    const points = Number(pointsInput);
    if (!Number.isInteger(points) || points <= 0) {
        return { ok: false, error: 'Redemption points must be a positive whole integer.' };
    }

    const overview = buildAdminTsocOverview(db, monthKeyInput);
    const resolvedKey = contributorKey || buildContributorKey({ userId, email, name });
    const contributor = overview.contributors.find((c) => c.contributorKey === resolvedKey);

    if (!contributor) {
        return { ok: false, error: 'Contributor not found in TSOC ledger.' };
    }

    if (points > contributor.availablePoints) {
        return {
            ok: false,
            error: `Insufficient redeemable balance. Available: ${contributor.availablePoints} Points (₹${contributor.availableInr}).`
        };
    }

    if (contributor.monthlyRedeemedPoints + points > ADMIN_SECRET_CONVERSION.maxMonthlyPoints) {
        return {
            ok: false,
            error: `Monthly cash redemption limit exceeded for ${contributor.name}. Max ${ADMIN_SECRET_CONVERSION.maxMonthlyPoints} Points (₹${ADMIN_SECRET_CONVERSION.maxMonthlyInr}) per month; remaining this month: ${contributor.remainingMonthlyPointsCap} Points (₹${contributor.remainingMonthlyInrCap}).`
        };
    }

    return {
        ok: true,
        monthKey: overview.monthKey,
        contributor,
        points,
        inrAmount: convertPointsToInrAdminOnly(points)
    };
}

module.exports = {
    TSOC_POINT_RULES,
    TSOC_PASS_MAX_PER_USER,
    ADMIN_SECRET_CONVERSION,
    DEFAULT_TSOC_SEED,
    normalizeNameSlug,
    normalizeGithubHandle,
    sanitizePassFullName,
    buildContributorKey,
    getCurrentMonthKey,
    calculateContributionMetrics,
    ensureTsocStore,
    validateAndCreateBuilderPass,
    getBuilderPassStats,
    recordBuilderPassDownload,
    buildTsocLeaderboard,
    getPublicUserTsocStats,
    convertPointsToInrAdminOnly,
    buildAdminTsocOverview,
    validateAdminRedemption
};
