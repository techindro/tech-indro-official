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
const {
    ensurePdfDomPolyfills,
    extractTextFromPdfBuffer
} = require('../src/utils/pdf-parser');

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

    const err = new Error('Login failed with token=supersecret123');
    err.code = 'EAUTH';
    const cleanedErr = sanitizeLogData(err);
    assert.equal(cleanedErr.name, 'Error');
    assert.equal(cleanedErr.code, 'EAUTH');
    assert.equal(cleanedErr.message.includes('supersecret123'), false);
    assert.ok(cleanedErr.message.includes('[REDACTED]'));
    assert.ok(typeof cleanedErr.stack === 'string' && cleanedErr.stack.length > 0);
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

test('pdf-parser polyfills DOMMatrix/ImageData/Path2D and extracts text cleanly', async () => {
    const origDOMMatrix = globalThis.DOMMatrix;
    const origImageData = globalThis.ImageData;
    const origPath2D = globalThis.Path2D;
    try {
        delete globalThis.DOMMatrix;
        delete globalThis.ImageData;
        delete globalThis.Path2D;

        ensurePdfDomPolyfills();
        assert.equal(typeof globalThis.DOMMatrix, 'function');
        assert.equal(typeof globalThis.ImageData, 'function');
        assert.equal(typeof globalThis.Path2D, 'function');

        const m = new globalThis.DOMMatrix().translate(10, 20).scale(2, 3);
        const pt = m.transformPoint({ x: 3, y: 4 });
        assert.deepEqual({ x: pt.x, y: pt.y }, { x: 16, y: 32 });
        assert.ok(m.inverse().a === 0.5);

        const minimalPdf = Buffer.from(
            '%PDF-1.1\n' +
            '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n' +
            '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n' +
            '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n' +
            '4 0 obj << /Length 44 >> stream\nBT /F1 12 Tf 20 100 Td (Hello Tech Indro) Tj ET\nendstream endobj\n' +
            '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n' +
            'xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000241 00000 n \n0000000334 00000 n \n' +
            'trailer << /Size 6 /Root 1 0 R >>\nstartxref\n404\n%%EOF'
        );
        const extracted = await extractTextFromPdfBuffer(minimalPdf);
        assert.match(extracted, /Hello Tech Indro/);
    } finally {
        globalThis.DOMMatrix = origDOMMatrix;
        globalThis.ImageData = origImageData;
        globalThis.Path2D = origPath2D;
    }
});
