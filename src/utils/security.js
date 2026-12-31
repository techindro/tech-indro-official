const crypto = require('crypto');

const INSECURE_JWT_DEFAULTS = new Set([
    'techindro_super_secret_jwt_key_2026_secure',
    'changeme',
    'secret',
    'default',
    'jwt_secret'
]);

/**
 * Resolves JWT_SECRET from environment variables.
 * Fails fast in production/serverless runtimes when unset or weak to avoid
 * silent session invalidation across instances or predictable tokens.
 */
function resolveJwtSecret(env = process.env) {
    const raw = typeof env.JWT_SECRET === 'string' ? env.JWT_SECRET.trim() : '';
    const isProd = env.NODE_ENV === 'production' || env.VERCEL === '1' || env.VERCEL === 'true';
    const isWeak = !raw || INSECURE_JWT_DEFAULTS.has(raw) || raw.length < 16;

    if (isProd && isWeak && env.ALLOW_EPHEMERAL_JWT !== 'true') {
        throw new Error(
            '[FATAL SECURITY] JWT_SECRET must be configured (>= 16 non-default chars) in production/Vercel.'
        );
    }

    if (!raw || INSECURE_JWT_DEFAULTS.has(raw)) {
        return 'techindro_dev_secret_' + crypto.randomBytes(24).toString('hex');
    }

    return raw;
}

/**
 * Redacts sensitive tokens, passwords, OTPs, and 2FA secrets before logging.
 */
function sanitizeLogData(data) {
    if (!data) return data;
    if (typeof data === 'string') {
        return data
            .replace(/(authorization\s*[:=]\s*bearer\s+)[^\s,'"]+/gi, '$1[REDACTED]')
            .replace(/(bearer\s+)[^\s,'"]+/gi, '$1[REDACTED]')
            .replace(/(password|token|otp|cvv|secret|key|authorization|twoFactorSecret|pending2faSecret)\s*[:=]\s*['"]?[^\s,'"]+/gi, '$1=[REDACTED]');
    }
    if (data instanceof Error) {
        return {
            name: data.name || 'Error',
            message: sanitizeLogData(String(data.message || '')),
            ...(data.code ? { code: data.code } : {}),
            ...(data.stack ? { stack: sanitizeLogData(String(data.stack)) } : {})
        };
    }
    if (typeof data === 'object') {
        const clean = Array.isArray(data) ? [] : {};
        for (const [k, v] of Object.entries(data)) {
            if (/password|token|otp|cvv|secret|authorization|cookie|cardNumber|twoFactorSecret|pending2faSecret/i.test(k)) {
                clean[k] = '[REDACTED]';
            } else if (typeof v === 'object' && v !== null) {
                clean[k] = sanitizeLogData(v);
            } else {
                clean[k] = v;
            }
        }
        return clean;
    }
    return data;
}

function validatePasswordStrength(password) {
    if (!password || typeof password !== 'string') return { valid: false, message: 'Password is required' };
    if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters long.' };
    if (!/[A-Z]/.test(password)) return { valid: false, message: 'Password must contain at least one uppercase letter (A-Z).' };
    if (!/[a-z]/.test(password)) return { valid: false, message: 'Password must contain at least one lowercase letter (a-z).' };
    if (!/[0-9]/.test(password)) return { valid: false, message: 'Password must contain at least one number (0-9).' };
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        return { valid: false, message: 'Password must contain at least one special character (!@#$%^&*).' };
    }
    return { valid: true };
}

function sanitizeHtml(str) {
    if (typeof str !== 'string') return str;
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

module.exports = {
    INSECURE_JWT_DEFAULTS,
    resolveJwtSecret,
    sanitizeLogData,
    validatePasswordStrength,
    sanitizeHtml
};
