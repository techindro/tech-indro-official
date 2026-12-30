const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const {
    TSOC_POINT_RULES,
    TSOC_PASS_MAX_PER_USER,
    ADMIN_SECRET_CONVERSION,
    DEFAULT_TSOC_SEED,
    ensureTsocStore,
    normalizeGithubHandle,
    validateAndCreateBuilderPass,
    getBuilderPassStats,
    recordBuilderPassDownload,
    calculateContributionMetrics,
    buildTsocLeaderboard,
    getPublicUserTsocStats,
    convertPointsToInrAdminOnly,
    buildAdminTsocOverview,
    validateAdminRedemption
} = require('../src/utils/tsoc-points');

test('TSOC initializes cleanly with zero fake seed contributors', () => {
    assert.strictEqual(DEFAULT_TSOC_SEED.length, 0);
    const db = {};
    ensureTsocStore(db);
    assert.deepStrictEqual(db.tsocContributions, []);
    assert.deepStrictEqual(db.tsocRedemptions, []);
});

test('TSOC earning rules match exact constants', () => {
    assert.strictEqual(TSOC_POINT_RULES.hour, 1000);
    assert.strictEqual(TSOC_POINT_RULES.small_task, 5000);
    assert.strictEqual(TSOC_POINT_RULES.big_project, 20000);

    assert.deepStrictEqual(calculateContributionMetrics('hour', 3), {
        type: 'hour',
        quantity: 3,
        hours: 3,
        points: 3000
    });
    assert.deepStrictEqual(calculateContributionMetrics('small_task', 2, 4.5), {
        type: 'small_task',
        quantity: 2,
        hours: 4.5,
        points: 10000
    });
    assert.deepStrictEqual(calculateContributionMetrics('big_project', 1, 20), {
        type: 'big_project',
        quantity: 1,
        hours: 20,
        points: 20000
    });

    assert.throws(() => calculateContributionMetrics('hour', 0));
    assert.throws(() => calculateContributionMetrics('small_task', 1.5));
    assert.throws(() => calculateContributionMetrics('invalid', 1));
});

test('TSOC leaderboard sorts by Highest Points first and hides secret cash values', () => {
    const contributions = [
        { userId: 'u1', name: 'Alice', type: 'hour', quantity: 2, hours: 2, points: 2000, createdAt: '2026-04-01T10:00:00Z' },
        { userId: 'u2', name: 'Bob', type: 'big_project', quantity: 1, hours: 15, points: 20000, createdAt: '2026-04-02T10:00:00Z' },
        { userId: 'u3', name: 'Charlie', type: 'small_task', quantity: 2, hours: 6, points: 10000, createdAt: '2026-04-03T10:00:00Z' },
        { userId: 'u1', name: 'Alice', type: 'small_task', quantity: 1, hours: 3, points: 5000, createdAt: '2026-04-04T10:00:00Z' }
    ];

    const board = buildTsocLeaderboard(contributions, []);
    assert.strictEqual(board.length, 3);
    assert.strictEqual(board[0].name, 'Bob');
    assert.strictEqual(board[0].rank, 1);
    assert.strictEqual(board[0].totalPoints, 20000);
    assert.strictEqual(board[0].totalHours, 15);

    assert.strictEqual(board[1].name, 'Charlie');
    assert.strictEqual(board[1].rank, 2);
    assert.strictEqual(board[1].totalPoints, 10000);

    assert.strictEqual(board[2].name, 'Alice');
    assert.strictEqual(board[2].rank, 3);
    assert.strictEqual(board[2].totalPoints, 7000);
    assert.strictEqual(board[2].totalHours, 5);

    const serializedBoard = JSON.stringify(board).toLowerCase();
    assert.strictEqual(serializedBoard.includes('inr'), false);
    assert.strictEqual(serializedBoard.includes('₹'), false);

    const aliceSummary = getPublicUserTsocStats({ id: 'u1', name: 'Alice' }, contributions, []);
    assert.strictEqual(aliceSummary.totalPoints, 7000);
    assert.strictEqual(aliceSummary.totalHours, 5);
    assert.strictEqual(aliceSummary.rank, 3);
    const serializedUser = JSON.stringify(aliceSummary).toLowerCase();
    assert.strictEqual(serializedUser.includes('inr'), false);
    assert.strictEqual(serializedUser.includes('₹'), false);
});

test('Admin secret conversion (1000 Pts = 10 INR) & monthly 50,000 Pts = 500 INR cap enforcement', () => {
    assert.strictEqual(ADMIN_SECRET_CONVERSION.pointsPerUnit, 1000);
    assert.strictEqual(ADMIN_SECRET_CONVERSION.inrPerUnit, 10);
    assert.strictEqual(ADMIN_SECRET_CONVERSION.maxMonthlyPoints, 50000);
    assert.strictEqual(ADMIN_SECRET_CONVERSION.maxMonthlyInr, 500);
    assert.strictEqual(convertPointsToInrAdminOnly(1000), 10);
    assert.strictEqual(convertPointsToInrAdminOnly(50000), 500);

    const db = {
        users: [{ id: 'u_rich', name: 'Rich Builder', email: 'rich@techindro.com' }],
        tsocContributions: [
            { userId: 'u_rich', name: 'Rich Builder', type: 'big_project', quantity: 4, hours: 60, points: 80000, createdAt: '2026-04-02T10:00:00Z' }
        ],
        tsocRedemptions: [
            { contributorKey: 'uid:u_rich', name: 'Rich Builder', points: 30000, inrAmount: 300, monthKey: '2026-04', createdAt: '2026-04-05T10:00:00Z' }
        ]
    };

    const overview = buildAdminTsocOverview(db, '2026-04');
    assert.strictEqual(overview.contributors[0].earnedInrValue, 800);
    assert.strictEqual(overview.contributors[0].availablePoints, 50000);
    assert.strictEqual(overview.contributors[0].monthlyRedeemedPoints, 30000);
    assert.strictEqual(overview.contributors[0].remainingMonthlyPointsCap, 20000);
    assert.strictEqual(overview.contributors[0].remainingMonthlyInrCap, 200);

    // 20,000 points succeeds (reaches exact 50,000 Pts = 500 INR monthly cap)
    const okCheck = validateAdminRedemption({ db, userId: 'u_rich', pointsInput: 20000, monthKeyInput: '2026-04' });
    assert.strictEqual(okCheck.ok, true);
    assert.strictEqual(okCheck.inrAmount, 200);

    // 21,000 points exceeds 50,000 Pts/month cap for 2026-04
    const capFail = validateAdminRedemption({ db, userId: 'u_rich', pointsInput: 21000, monthKeyInput: '2026-04' });
    assert.strictEqual(capFail.ok, false);
    assert.match(capFail.error, /Monthly cash redemption limit exceeded/i);

    // Next month resets cap cleanly (up to available balance 50,000)
    const nextMonthOk = validateAdminRedemption({ db, userId: 'u_rich', pointsInput: 50000, monthKeyInput: '2026-05' });
    assert.strictEqual(nextMonthOk.ok, true);
    assert.strictEqual(nextMonthOk.inrAmount, 500);
});

test('Public HTML pages never expose secret INR cash conversion details', () => {
    const noRupeePages = ['leaderboard.html', 'dashboard.html'];
    for (const file of noRupeePages) {
        const content = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
        assert.strictEqual(content.includes('₹'), false, `${file} must not expose ₹ symbol`);
        assert.strictEqual(content.includes('/api/admin/tsoc'), false, `${file} must not reference admin TSOC API`);
    }

    const publicPages = ['leaderboard.html', 'dashboard.html', 'tsoc.html'];
    for (const file of publicPages) {
        const content = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
        assert.strictEqual(/50,?000\s*points\s*=\s*500/i.test(content), false, `${file} must not expose secret monthly redemption rule`);
        assert.strictEqual(/1,?000\s*points\s*=\s*10/i.test(content), false, `${file} must not expose secret conversion rule`);
        assert.strictEqual(content.includes('/api/admin/tsoc'), false, `${file} must not leak admin TSOC endpoints`);
    }

    const adminHtml = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
    assert.strictEqual(adminHtml.includes('1,000 Points = ₹10'), true);
    assert.strictEqual(adminHtml.includes('50,000 Points = ₹500'), true);
});

test('Builder Pass enforces login, 1 pass per GitHub handle, and max 3 passes per user', () => {
    const db = {};
    ensureTsocStore(db);
    assert.deepStrictEqual(db.tsocBuilderPasses, []);

    assert.strictEqual(normalizeGithubHandle('@Octo-Cat'), 'octo-cat');
    assert.strictEqual(normalizeGithubHandle('https://github.com/torvalds/'), 'torvalds');
    assert.strictEqual(normalizeGithubHandle('-bad-start'), null);
    assert.strictEqual(normalizeGithubHandle(''), null);

    // 1. Logged-out users cannot claim
    const unauth = validateAndCreateBuilderPass({
        db,
        userId: '',
        fullNameInput: 'Guest User',
        githubInput: '@guestdev'
    });
    assert.strictEqual(unauth.ok, false);
    assert.strictEqual(unauth.status, 401);

    // 2. First pass succeeds
    const p1 = validateAndCreateBuilderPass({
        db,
        userId: 'user_a',
        userEmail: 'a@techindro.com',
        fullNameInput: 'Aarav Sharma',
        githubInput: '@aarav-dev',
        editionInput: 'cream'
    });
    assert.strictEqual(p1.ok, true);
    assert.strictEqual(p1.pass.serialLabel, '#0001');
    assert.strictEqual(p1.pass.githubHandle, 'aarav-dev');
    assert.strictEqual(p1.remainingPasses, 2);

    // 3. Same GitHub handle blocked for same user & different user
    const dupSelf = validateAndCreateBuilderPass({
        db,
        userId: 'user_a',
        fullNameInput: 'Aarav Another Name',
        githubInput: 'https://github.com/Aarav-Dev'
    });
    assert.strictEqual(dupSelf.ok, false);
    assert.strictEqual(dupSelf.status, 409);
    assert.strictEqual(dupSelf.code, 'GITHUB_ALREADY_CLAIMED_BY_YOU');

    const dupOther = validateAndCreateBuilderPass({
        db,
        userId: 'user_b',
        fullNameInput: 'Impersonator',
        githubInput: '@aarav-dev'
    });
    assert.strictEqual(dupOther.ok, false);
    assert.strictEqual(dupOther.status, 409);
    assert.strictEqual(dupOther.code, 'GITHUB_ALREADY_CLAIMED');

    // 4. User A claims 2nd & 3rd passes with unique GitHub handles
    const p2 = validateAndCreateBuilderPass({ db, userId: 'user_a', fullNameInput: 'Aarav Sharma', githubInput: '@aarav-ai' });
    const p3 = validateAndCreateBuilderPass({ db, userId: 'user_a', fullNameInput: 'Aarav Sharma', githubInput: '@aarav-oss', editionInput: 'blue' });
    assert.strictEqual(p2.ok, true);
    assert.strictEqual(p2.pass.serialLabel, '#0002');
    assert.strictEqual(p3.ok, true);
    assert.strictEqual(p3.pass.serialLabel, '#0003');
    assert.strictEqual(p3.remainingPasses, 0);

    // 5. 4th pass blocked for User A (max 3 per user)
    assert.strictEqual(TSOC_PASS_MAX_PER_USER, 3);
    const p4Blocked = validateAndCreateBuilderPass({ db, userId: 'user_a', fullNameInput: 'Aarav Sharma', githubInput: '@aarav-fourth' });
    assert.strictEqual(p4Blocked.ok, false);
    assert.strictEqual(p4Blocked.status, 403);
    assert.strictEqual(p4Blocked.code, 'USER_PASS_LIMIT_REACHED');

    // 6. Another user can still claim with a fresh GitHub handle
    const otherOk = validateAndCreateBuilderPass({ db, userId: 'user_b', fullNameInput: 'Priya Nair', githubInput: '@priya-ml' });
    assert.strictEqual(otherOk.ok, true);
    assert.strictEqual(otherOk.pass.serialLabel, '#0004');

    // 7. Sanitization & case-insensitive GitHub URL normalization
    assert.strictEqual(normalizeGithubHandle('https://github.com/Torvalds?tab=stars'), 'torvalds');
    const scriptNameOk = validateAndCreateBuilderPass({ db, userId: 'user_b', fullNameInput: '<b>Vikram</b>   Rao', githubInput: 'https://github.com/Priya-ML' });
    assert.strictEqual(scriptNameOk.ok, false);
    assert.strictEqual(scriptNameOk.code, 'GITHUB_ALREADY_CLAIMED_BY_YOU');

    // 8. Download counters: zero initially, real per-pass & total increment, BOLA-protected
    assert.strictEqual(p1.pass.downloadCount, 0);
    const dlUnauth = recordBuilderPassDownload({ db, userId: '', passId: p1.pass.id });
    assert.strictEqual(dlUnauth.ok, false);
    assert.strictEqual(dlUnauth.status, 401);

    const dlOtherBlocked = recordBuilderPassDownload({ db, userId: 'user_b', passId: p1.pass.id });
    assert.strictEqual(dlOtherBlocked.ok, false);
    assert.strictEqual(dlOtherBlocked.status, 404);

    const dl1 = recordBuilderPassDownload({ db, userId: 'user_a', passId: p1.pass.id });
    assert.strictEqual(dl1.ok, true);
    assert.strictEqual(dl1.pass.downloadCount, 1);
    assert.strictEqual(dl1.totalDownloads, 1);

    const dl2 = recordBuilderPassDownload({ db, userId: 'user_a', passId: p1.pass.id });
    assert.strictEqual(dl2.ok, true);
    assert.strictEqual(dl2.pass.downloadCount, 2);
    assert.strictEqual(dl2.totalDownloads, 2);

    const dlB = recordBuilderPassDownload({ db, userId: 'user_b', passId: otherOk.pass.id });
    assert.strictEqual(dlB.ok, true);
    assert.strictEqual(dlB.pass.downloadCount, 1);
    assert.strictEqual(dlB.totalDownloads, 3);
    assert.strictEqual(getBuilderPassStats(db).totalPassesIssued, 4);

    // 9. TSOC HTML structural verification (removed switcher badges, LinkedIn share, auth client, download counter)
    const tsocHtml = fs.readFileSync(path.join(__dirname, '..', 'tsoc.html'), 'utf8');
    assert.strictEqual(tsocHtml.includes('id="bpOptCream"'), false);
    assert.strictEqual(tsocHtml.includes('id="bpOptBlue"'), false);
    assert.strictEqual(tsocHtml.includes('id="bpBgToggleBtn"'), false);
    assert.strictEqual(tsocHtml.includes('id="bpLinkedInBtn"'), true);
    assert.strictEqual(tsocHtml.includes('id="bpDownloadCount"'), false);
    assert.strictEqual(tsocHtml.includes('Total Downloads:'), false);
    assert.strictEqual(tsocHtml.includes('/api/tsoc/builder-pass/stats'), true);
    assert.strictEqual(tsocHtml.includes('src="api-client.js"'), true);
});
