'use strict';

/**
 * Lazy-loaded PDF text extraction helper safe for Vercel / Linux Serverless
 * environments where optional native `@napi-rs/canvas` bindings are absent.
 */

let cachedPdfParseCtor = null;

function ensurePdfDomPolyfills() {
    if (typeof globalThis.DOMMatrix === 'undefined') {
        globalThis.DOMMatrix = class DOMMatrix {
            constructor(init) {
                this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
                if (Array.isArray(init) && init.length >= 6) {
                    [this.a, this.b, this.c, this.d, this.e, this.f] = init;
                }
                this.is2D = true;
            }
            get m11() { return this.a; }
            get m12() { return this.b; }
            get m21() { return this.c; }
            get m22() { return this.d; }
            get m41() { return this.e; }
            get m42() { return this.f; }
            translate(tx = 0, ty = 0) {
                return new globalThis.DOMMatrix([
                    this.a, this.b, this.c, this.d,
                    this.e + tx * this.a + ty * this.c,
                    this.f + tx * this.b + ty * this.d
                ]);
            }
            translateSelf(tx = 0, ty = 0) {
                const m = this.translate(tx, ty);
                this.e = m.e; this.f = m.f;
                return this;
            }
            scale(sx = 1, sy = sx) {
                return new globalThis.DOMMatrix([
                    this.a * sx, this.b * sx, this.c * sy, this.d * sy, this.e, this.f
                ]);
            }
            scaleSelf(sx = 1, sy = sx) {
                this.a *= sx; this.b *= sx; this.c *= sy; this.d *= sy;
                return this;
            }
            multiply(other) {
                const m = other || new globalThis.DOMMatrix();
                return new globalThis.DOMMatrix([
                    this.a * m.a + this.c * m.b,
                    this.b * m.a + this.d * m.b,
                    this.a * m.c + this.c * m.d,
                    this.b * m.c + this.d * m.d,
                    this.a * m.e + this.c * m.f + this.e,
                    this.b * m.e + this.d * m.f + this.f
                ]);
            }
            multiplySelf(other) {
                const m = this.multiply(other);
                this.a = m.a; this.b = m.b; this.c = m.c; this.d = m.d; this.e = m.e; this.f = m.f;
                return this;
            }
            inverse() {
                const det = this.a * this.d - this.b * this.c;
                if (!det) return new globalThis.DOMMatrix([NaN, NaN, NaN, NaN, NaN, NaN]);
                return new globalThis.DOMMatrix([
                    this.d / det,
                    -this.b / det,
                    -this.c / det,
                    this.a / det,
                    (this.c * this.f - this.d * this.e) / det,
                    (this.b * this.e - this.a * this.f) / det
                ]);
            }
            invertSelf() {
                const inv = this.inverse();
                this.a = inv.a; this.b = inv.b; this.c = inv.c; this.d = inv.d; this.e = inv.e; this.f = inv.f;
                return this;
            }
            transformPoint(pt = {}) {
                const x = pt.x || 0;
                const y = pt.y || 0;
                return {
                    x: this.a * x + this.c * y + this.e,
                    y: this.b * x + this.d * y + this.f,
                    z: pt.z || 0,
                    w: pt.w ?? 1
                };
            }
        };
    }

    if (typeof globalThis.ImageData === 'undefined') {
        globalThis.ImageData = class ImageData {
            constructor(dataOrWidth, widthOrHeight, maybeHeight) {
                if (typeof dataOrWidth === 'number') {
                    this.width = dataOrWidth;
                    this.height = widthOrHeight;
                    this.data = new Uint8ClampedArray(this.width * this.height * 4);
                } else {
                    this.data = dataOrWidth;
                    this.width = widthOrHeight;
                    this.height = maybeHeight || (dataOrWidth ? dataOrWidth.length / (widthOrHeight * 4) : 0);
                }
            }
        };
    }

    if (typeof globalThis.Path2D === 'undefined') {
        globalThis.Path2D = class Path2D {
            addPath() {}
            closePath() {}
            moveTo() {}
            lineTo() {}
            bezierCurveTo() {}
            quadraticCurveTo() {}
            arc() {}
            arcTo() {}
            ellipse() {}
            rect() {}
        };
    }
}

function getPdfParseClass() {
    if (!cachedPdfParseCtor) {
        ensurePdfDomPolyfills();
        const mod = require('pdf-parse');
        cachedPdfParseCtor = mod.PDFParse || mod.default || mod;
    }
    return cachedPdfParseCtor;
}

async function extractTextFromPdfBuffer(buffer) {
    const PDFParse = getPdfParseClass();
    const parser = new PDFParse({ data: buffer });
    try {
        const parsed = await parser.getText();
        return String((parsed && parsed.text) || '');
    } finally {
        if (typeof parser.destroy === 'function') {
            await parser.destroy().catch(() => {});
        }
    }
}

module.exports = {
    ensurePdfDomPolyfills,
    getPdfParseClass,
    extractTextFromPdfBuffer
};
