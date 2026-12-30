const test = require('node:test');
const assert = require('node:assert/strict');
const {
    resolveJwtSecret,
    sanitizeLogData,
    validatePasswordStrength,
    sanitizeHtml
} = require('../src/utils/security');
const {
    extractCleanTopic,
    detectDomain,
    generateTailoredDiagram,
    generateTailoredInfographic,
    generateTailoredCode
} = require('../src/utils/ai-templates');

test('resolveJwtSecret enforces fail-fast in production/Vercel for missing or weak keys', () => {
    assert.throws(
        () => resolveJwtSecret({ NODE_ENV: 'production' }),
        /FATAL SECURITY/
    );
    assert.throws(
        () => resolveJwtSecret({ VERCEL: '1', JWT_SECRET: 'techindro_super_secret_jwt_key_2026_secure' }),
        /FATAL SECURITY/
    );
    assert.throws(
        () => resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET: 'too-short' }),
        /FATAL SECURITY/
    );

    const prodSecret = 'super-strong-prod-secret-value-at-least-32-chars';
    assert.equal(resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET: prodSecret }), prodSecret);

    const devFallback = resolveJwtSecret({ NODE_ENV: 'development' });
    assert.match(devFallback, /^techindro_dev_secret_[0-9a-f]{48}$/);
});

test('sanitizeLogData redacts passwords, tokens, OTPs, and 2FA secrets', () => {
    const cleanedObj = sanitizeLogData({
        email: 'user@techindro.com',
        password: 'MySecretPassword1!',
        twoFactorSecret: 'JBSWY3DPEHPK3PXP',
        nested: { otp: '123456', note: 'safe' }
    });
    assert.equal(cleanedObj.email, 'user@techindro.com');
    assert.equal(cleanedObj.password, '[REDACTED]');
    assert.equal(cleanedObj.twoFactorSecret, '[REDACTED]');
    assert.equal(cleanedObj.nested.otp, '[REDACTED]');
    assert.equal(cleanedObj.nested.note, 'safe');

    const cleanedStr = sanitizeLogData('Authorization: Bearer abc123xyz password=secret');
    assert.equal(cleanedStr.includes('abc123xyz'), false);
    assert.equal(cleanedStr.includes('secret'), false);
});

test('validatePasswordStrength enforces enterprise complexity rules', () => {
    assert.equal(validatePasswordStrength('').valid, false);
    assert.equal(validatePasswordStrength('short1!A').valid, true);
    assert.equal(validatePasswordStrength('lowercase1!').valid, false);
    assert.equal(validatePasswordStrength('UPPERCASE1!').valid, false);
    assert.equal(validatePasswordStrength('NoNumbers!!').valid, false);
    assert.equal(validatePasswordStrength('NoSpecial123').valid, false);
});

test('sanitizeHtml neutralizes XSS vectors', () => {
    const payload = '<script>alert("xss")</script>';
    const escaped = sanitizeHtml(payload);
    assert.equal(escaped.includes('<'), false);
    assert.equal(escaped.includes('>'), false);
    assert.ok(escaped.includes('&lt;script&gt;'));
});

test('ai-templates classify domains and generate safe Python/Kroki blocks', () => {
    assert.equal(detectDomain('How does JWT login authentication work?'), 'auth');
    assert.equal(detectDomain('Explain Binary Search Tree'), 'dsa');
    assert.equal(extractCleanTopic('Please draw diagram of Kafka pipeline'), 'Kafka pipeline');

    assert.match(generateTailoredDiagram('auth', 'JWT Auth'), /kroki:graphviz/);
    assert.match(generateTailoredInfographic('devops', 'Docker CI/CD'), /infographic/);
    const authCode = generateTailoredCode('auth', 'JWT');
    assert.equal(authCode.includes('techindro_secret_key_production'), false);
    assert.match(authCode, /os\.environ\["JWT_SECRET"\]/);
});
