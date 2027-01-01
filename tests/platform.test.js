const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const backupService = require('../src/services/backup');

const ROOT = path.resolve(__dirname, '..');

test('backupService redacts sensitive user credentials by default', async () => {
    const snapshot = await backupService.collectDatabaseSnapshot({ includeSecrets: false });
    assert.equal(snapshot.sanitized, true);
    assert.ok(snapshot.data && Array.isArray(snapshot.data.users));
    for (const u of snapshot.data.users) {
        assert.equal('password' in u, false, 'password must be stripped when includeSecrets=false');
        assert.equal('twoFactorSecret' in u, false, 'twoFactorSecret must be stripped');
        assert.equal('pending2faSecret' in u, false, 'pending2faSecret must be stripped');
    }
});

test('server.js defines /api/health, omits Dev OTP leaks, and excludes secrets from backups', () => {
    const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
    assert.match(serverSrc, /app\.get\(['"]\/api\/health['"]/);
    assert.equal(/includeSecrets:\s*true/.test(serverSrc), false, 'backups should never default to includeSecrets: true');
    assert.equal(/Dev OTP/i.test(serverSrc), false, 'Dev OTP must never appear in server code');
});

test('vercel.json, sitemap.xml, and disclaimer.html are valid and mutually consistent', () => {
    const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
    assert.ok(Array.isArray(vercelCfg.routes));
    assert.ok(vercelCfg.routes.some(r => r.src === '/disclaimer' && r.dest === '/disclaimer.html'));

    const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    assert.ok(sitemap.includes('https://techindro.com/disclaimer.html'));
    assert.ok(fs.existsSync(path.join(ROOT, 'disclaimer.html')));
});

test('.gitignore excludes secrets and local backup dumps while tracking Matter.js asset', () => {
    const gi = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
    assert.match(gi, /\.env\*/);
    assert.match(gi, /backups\//);
    assert.match(gi, /!assets\/matter\.min\.js/);
    assert.ok(fs.existsSync(path.join(ROOT, 'assets', 'matter.min.js')), 'assets/matter.min.js must exist for Course Library physics');
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    assert.match(html, /assets\/matter\.min\.js/);
});

test('dashboard.html loads api-client.js and OAuth callback persists users via dbService with client session hint', () => {
    const dashHtml = fs.readFileSync(path.join(ROOT, 'dashboard.html'), 'utf8');
    assert.match(dashHtml, /<script src="api-client\.js"><\/script>/);
    const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
    assert.match(serverSrc, /res\.cookie\('techIndroOAuthPending', '1'/);
    assert.match(serverSrc, /res\.redirect\('\/dashboard\.html\?oauth=success'\)/);
});

test('certificates use the exact uploaded certificate image asset, [Enter Your Name] placeholder, and Shubham Patel signatory', () => {
    assert.ok(fs.existsSync(path.join(ROOT, 'assets', 'tech-indro-certificate.jpg')));
    assert.ok(fs.existsSync(path.join(ROOT, 'assets', 'css', 'cert-heritage.css')));
    for (const rel of ['certificate.html', 'dashboard.html', 'programs.html']) {
        const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        assert.equal(/Satyam (Suryavanshi|Yaduvanshi|Raghuvanshi)/i.test(src), false, `${rel} must not contain old sample student name`);
        assert.equal(/Sangharsh\s+Singh/i.test(src), false, `${rel} must not contain Sangharsh Singh`);
        assert.match(src, /assets\/tech-indro-certificate\.jpg/, `${rel} must render the exact certificate image`);
    }
    const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
    assert.equal(/Satyam (Suryavanshi|Yaduvanshi|Raghuvanshi)/i.test(serverSrc), false);
    assert.equal(/Sangharsh\s+Singh/i.test(serverSrc), false);

    // Direct Asset Swap theme switcher checks (zero CSS color filters on certificate image)
    const certCss = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'cert-heritage.css'), 'utf8');
    assert.equal(/hue-rotate|sepia\(|saturate\(/i.test(certCss), false, 'cert-heritage.css must not apply CSS color filters to certificate artwork');
    assert.match(certCss, /filter:\s*none\s*!important/);

    const certHtml = fs.readFileSync(path.join(ROOT, 'certificate.html'), 'utf8');
    assert.match(certHtml, /id="certBgImage"/);
    assert.match(certHtml, /const THEME_ASSETS\s*=/);
    assert.match(certHtml, /\.\/certs\/cert-heritage\.png/);
    assert.match(certHtml, /\.\/certs\/cert-crimson\.jpg/);
    assert.match(certHtml, /\.\/certs\/cert-navy\.webp/);
    assert.match(certHtml, /\.\/certs\/cert-emerald\.png/);
    assert.match(certHtml, /preloadThemeAssets\(\)/);
    assert.match(certHtml, /function applyTheme\(/);
});
