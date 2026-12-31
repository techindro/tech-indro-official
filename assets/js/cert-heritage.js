/**
 * Tech Indro — Shared Heritage Engraved Certificate Vector Renderer
 * Hydrates `[data-heritage-cert]` containers with crisp inline SVGs:
 *   1. Ornate banknote guilloche steel-navy border + corner rosettes + faint India outline
 *   2. MSME Udyam registered enterprise badge
 *   3. Circular "TECH INDRO • BHARAT • 2026" seal with dove crest
 *   4. Rural-to-Future Bharat terraced engraving + connected TECH INDRO tricolor logo
 *   5. Lotus & wheat harvest bottom crest
 */
(function (global) {
    'use strict';

    let uidCounter = 0;

    function buildRosetteSvg(cx, cy, r) {
        const petals = [];
        for (let i = 0; i < 8; i++) {
            const angle = i * 45;
            petals.push(
                `<g transform="rotate(${angle})">` +
                `<path d="M0,${-r * 0.28} C${r * 0.24},${-r * 0.56} ${r * 0.22},${-r * 0.92} 0,${-r} C${-r * 0.22},${-r * 0.92} ${-r * 0.24},${-r * 0.56} 0,${-r * 0.28} Z" fill="#F4F0E4" stroke="currentColor" stroke-width="1.35"/>` +
                `<path d="M0,${-r * 0.34} L0,${-r * 0.9}" stroke="currentColor" stroke-width="0.7" opacity="0.7"/>` +
                `<path d="M${-r * 0.08},${-r * 0.62} L${r * 0.08},${-r * 0.62} M${-r * 0.1},${-r * 0.74} L${r * 0.1},${-r * 0.74}" stroke="currentColor" stroke-width="0.55" opacity="0.55"/>` +
                `</g>`
            );
        }
        return `<g transform="translate(${cx},${cy})">` +
            `<circle r="${r * 1.04}" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.4"/>` +
            `<circle r="${r * 0.94}" fill="#F8F5EC" stroke="currentColor" stroke-width="0.9"/>` +
            petals.join('') +
            `<circle r="${r * 0.36}" fill="#FBF9F2" stroke="currentColor" stroke-width="1.4"/>` +
            `<polygon points="0,${-r * 0.24} ${r * 0.24},0 0,${r * 0.24} ${-r * 0.24},0" fill="none" stroke="currentColor" stroke-width="1.2"/>` +
            `<circle r="${r * 0.08}" fill="currentColor"/>` +
            `</g>`;
    }

    function buildCartoucheSvg(cx, cy, rx, ry) {
        const lobes = [];
        for (let i = -3; i <= 3; i++) {
            const xOff = i * (rx * 0.22);
            const scale = 1 - Math.abs(i) * 0.15;
            lobes.push(
                `<ellipse cx="${xOff}" cy="0" rx="${rx * 0.22 * scale}" ry="${ry * scale}" fill="#F4F0E4" stroke="currentColor" stroke-width="1.15"/>`
            );
        }
        return `<g transform="translate(${cx},${cy})">` +
            `<rect x="${-rx}" y="${-ry * 0.92}" width="${rx * 2}" height="${ry * 1.84}" rx="${ry * 0.92}" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.35"/>` +
            lobes.join('') +
            `<ellipse cx="0" cy="0" rx="${rx * 0.34}" ry="${ry * 0.62}" fill="#FBF9F2" stroke="currentColor" stroke-width="1.35"/>` +
            `<ellipse cx="0" cy="0" rx="${rx * 0.16}" ry="${ry * 0.32}" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="0.9"/>` +
            `</g>`;
    }

    function buildBorderLoops() {
        const pieces = [];
        // Horizontal ornamental scroll loops (top & bottom)
        for (let x = 118; x <= 1005; x += 48) {
            if (Math.abs(x - 561.5) < 64) continue;
            for (const y of [44, 750]) {
                pieces.push(
                    `<g transform="translate(${x},${y})">` +
                    `<path d="M-22,0 C-14,-14 -4,-14 0,0 C4,14 14,14 22,0 C14,-14 4,-14 0,0 C-4,14 -14,14 -22,0 Z" fill="none" stroke="currentColor" stroke-width="1.1" opacity="0.88"/>` +
                    `<circle cx="0" cy="0" r="4" fill="#FBF9F2" stroke="currentColor" stroke-width="1.05"/>` +
                    `<path d="M-12,-7 C-6,-13 6,-13 12,-7 M-12,7 C-6,13 6,13 12,7" fill="none" stroke="currentColor" stroke-width="0.8" opacity="0.72"/>` +
                    `</g>`
                );
            }
        }
        // Vertical ornamental scroll loops (left & right)
        for (let y = 116; y <= 678; y += 52) {
            for (const x of [44, 1079]) {
                pieces.push(
                    `<g transform="translate(${x},${y})">` +
                    `<path d="M0,-22 C-14,-14 -14,-4 0,0 C14,4 14,14 0,22 C-14,14 -14,4 0,0 C14,-4 14,-14 0,-22 Z" fill="none" stroke="currentColor" stroke-width="1.1" opacity="0.88"/>` +
                    `<circle cx="0" cy="0" r="4" fill="#FBF9F2" stroke="currentColor" stroke-width="1.05"/>` +
                    `<path d="M-7,-12 C-13,-6 -13,6 -7,12 M7,-12 C13,-6 13,6 7,12" fill="none" stroke="currentColor" stroke-width="0.8" opacity="0.72"/>` +
                    `</g>`
                );
            }
        }
        return pieces.join('');
    }

    function buildBackgroundSvg(uid) {
        return `<svg class="ti-cert-bg-svg" viewBox="0 0 1123 794" preserveAspectRatio="none" aria-hidden="true">` +
            `<defs>` +
            `<pattern id="ti-guilloche-${uid}" width="48" height="24" patternUnits="userSpaceOnUse">` +
            `<path d="M0,12 Q12,2 24,12 T48,12" fill="none" stroke="currentColor" stroke-width="0.5" opacity="0.16"/>` +
            `<path d="M0,12 Q12,22 24,12 T48,12" fill="none" stroke="currentColor" stroke-width="0.5" opacity="0.16"/>` +
            `</pattern>` +
            `</defs>` +
            `<rect x="74" y="74" width="975" height="646" fill="url(#ti-guilloche-${uid})" opacity="0.35"/>` +
            // Delicate faint Bharat outline silhouette behind left-center content
            `<path d="M405,365 L425,352 L442,368 L438,388 L458,402 L472,418 L486,416 L504,432 L488,452 L472,475 L465,505 L446,538 L428,572 L416,596 L402,576 L390,545 L382,515 L368,495 L350,482 L352,462 L370,450 L365,430 L380,412 L392,388 Z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" opacity="0.09"/>` +
            // Outer dark frame band
            `<rect x="18" y="18" width="1087" height="758" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/>` +
            `<rect x="24" y="24" width="1075" height="746" rx="2" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3,2"/>` +
            `<rect x="28" y="28" width="1067" height="738" fill="none" stroke="currentColor" stroke-width="32" stroke-opacity="0.09"/>` +
            `<rect x="30" y="30" width="1063" height="734" fill="none" stroke="currentColor" stroke-width="1.6"/>` +
            `<rect x="58" y="58" width="1007" height="678" fill="none" stroke="currentColor" stroke-width="1.6"/>` +
            `<rect x="65" y="65" width="993" height="664" fill="none" stroke="currentColor" stroke-width="0.9"/>` +
            `<rect x="70" y="70" width="983" height="654" fill="none" stroke="currentColor" stroke-width="1.9"/>` +
            buildBorderLoops() +
            buildCartoucheSvg(561.5, 44, 68, 22) +
            buildCartoucheSvg(561.5, 750, 72, 22) +
            buildRosetteSvg(46, 46, 33) +
            buildRosetteSvg(1077, 46, 33) +
            buildRosetteSvg(46, 748, 33) +
            buildRosetteSvg(1077, 748, 33) +
            `</svg>`;
    }

    function buildMsmeBadgeSvg() {
        return `<svg viewBox="0 0 180 78" role="img" aria-label="MSME Udyam Registered India">` +
            // Crisp institutional column crest (clean & legally compliant)
            `<g transform="translate(88, 6)" fill="none" stroke="currentColor">` +
            `<polygon points="0,0 -20,10 20,10" stroke-width="1.6" fill="currentColor" fill-opacity="0.1"/>` +
            `<line x1="-15" y1="12" x2="-15" y2="27" stroke-width="2.1"/>` +
            `<line x1="-5" y1="12" x2="-5" y2="27" stroke-width="2.1"/>` +
            `<line x1="5" y1="12" x2="5" y2="27" stroke-width="2.1"/>` +
            `<line x1="15" y1="12" x2="15" y2="27" stroke-width="2.1"/>` +
            `<line x1="-22" y1="28.5" x2="22" y2="28.5" stroke-width="2"/>` +
            `<line x1="-25" y1="32" x2="25" y2="32" stroke-width="1.3"/>` +
            `</g>` +
            // MSME bold wordmark
            `<g transform="translate(88, 56)" text-anchor="middle">` +
            `<text x="0" y="0" font-family="'Inter',sans-serif" font-size="22" font-weight="900" letter-spacing="2.5" fill="currentColor">MSME</text>` +
            `<line x1="-42" y1="-6.5" x2="42" y2="-6.5" stroke="#FBF9F2" stroke-width="1.25"/>` +
            `<text x="0" y="10" font-family="'Inter',sans-serif" font-size="5.6" font-weight="800" letter-spacing="0.45" fill="currentColor">MICRO, SMALL &amp; MEDIUM ENTERPRISES</text>` +
            `<text x="0" y="18.5" font-family="'Inter',sans-serif" font-size="5.4" font-weight="700" letter-spacing="0.9" fill="currentColor" opacity="0.82">UDYAM REGISTERED • INDIA</text>` +
            `</g>` +
            `</svg>`;
    }

    function buildTopRightSealSvg(uid) {
        return `<svg viewBox="0 0 160 160" role="img" aria-label="Tech Indro Bharat 2026 Official Seal">` +
            `<defs>` +
            `<path id="ti-seal-top-${uid}" d="M 27,80 A 53,53 0 1,1 133,80"/>` +
            `<path id="ti-seal-bot-${uid}" d="M 23,82 A 57,57 0 0,0 137,82"/>` +
            `</defs>` +
            `<circle cx="80" cy="80" r="72" fill="#FBF9F2" stroke="currentColor" stroke-width="3.2"/>` +
            `<circle cx="80" cy="80" r="66" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="2.5,2.5"/>` +
            `<circle cx="80" cy="80" r="44" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="2.2"/>` +
            `<circle cx="80" cy="80" r="39" fill="none" stroke="currentColor" stroke-width="0.9"/>` +
            `<text font-family="'Inter',sans-serif" font-size="13.5" font-weight="800" letter-spacing="1.8" fill="currentColor">` +
            `<textPath href="#ti-seal-top-${uid}" startOffset="50%" text-anchor="middle">TECH INDRO</textPath>` +
            `</text>` +
            `<text font-family="'Inter',sans-serif" font-size="12.5" font-weight="800" letter-spacing="1.6" fill="currentColor">` +
            `<textPath href="#ti-seal-bot-${uid}" startOffset="50%" text-anchor="middle">★ BHARAT • 2026 ★</textPath>` +
            `</text>` +
            // Centered Soaring Dove Silhouette
            `<path d="M52,62 C64,58 76,66 84,74 C92,58 104,50 116,52 C106,62 98,74 96,86 C103,89 109,93 114,96 C102,99 92,98 83,93 C74,102 62,107 52,104 C61,96 66,89 68,82 C58,78 52,70 52,62 Z" fill="currentColor"/>` +
            `</svg>`;
    }

    function buildFarmerEngravingSvg() {
        return `<svg viewBox="0 0 320 128" role="img" aria-hidden="true">` +
            // Soft rising sun rays on horizon
            `<g stroke="currentColor" stroke-width="0.7" opacity="0.28">` +
            `<line x1="175" y1="68" x2="215" y2="22"/><line x1="185" y1="68" x2="245" y2="30"/>` +
            `<line x1="195" y1="68" x2="275" y2="44"/><line x1="165" y1="68" x2="178" y2="16"/>` +
            `</g>` +
            // Rolling Bharat hills & village school/home on right horizon
            `<path d="M128,84 C168,52 218,52 268,78 L312,86" fill="none" stroke="currentColor" stroke-width="1.25" opacity="0.75"/>` +
            `<path d="M148,96 C188,68 232,68 278,94" fill="none" stroke="currentColor" stroke-width="1.0" opacity="0.58"/>` +
            `<path d="M168,108 C206,84 246,84 290,110" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.45"/>` +
            `<g transform="translate(242,40)" stroke="currentColor" fill="#FBF9F2">` +
            `<polygon points="0,12 18,0 36,12" stroke-width="1.2"/>` +
            `<rect x="4" y="12" width="28" height="20" stroke-width="1.2"/>` +
            `<rect x="14" y="20" width="8" height="12" stroke-width="1"/>` +
            `<circle cx="44" cy="14" r="9" stroke-width="1"/>` +
            `</g>` +
            // Terraced foreground curves + crop lines
            `<path d="M14,98 C72,88 128,94 188,118" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>` +
            `<path d="M22,110 C78,102 130,108 178,122" fill="none" stroke="currentColor" stroke-width="1" opacity="0.5"/>` +
            `<path d="M28,92 L30,76 M36,91 L39,73 M44,90 L46,75 M52,91 L54,77 M122,94 L125,79 M130,96 L133,82" stroke="currentColor" stroke-width="0.85" opacity="0.5"/>` +
            // Builder/Farmer walking forward in turban & kurta
            `<g transform="translate(52,16)" fill="#FBF9F2" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">` +
            `<ellipse cx="32" cy="10" rx="10" ry="7.5" stroke-width="1.5"/>` +
            `<path d="M22,9 C28,5 37,5 42,10" stroke-width="1.1"/>` +
            `<circle cx="32" cy="19" r="5" stroke-width="1.35"/>` +
            `<path d="M20,27 C24,22 40,22 45,27 L49,62 L18,62 Z" stroke-width="1.5"/>` +
            `<path d="M20,28 L12,48 L19,52" stroke-width="1.4"/>` +
            `<path d="M44,28 L55,44 L48,50" stroke-width="1.4"/>` +
            `<path d="M24,62 L21,92 M41,62 L46,91" stroke-width="1.5"/>` +
            `<path d="M28,28 L28,58 M37,28 L38,58" stroke-width="0.85" opacity="0.55"/>` +
            `</g>` +
            `</svg>`;
    }

    function buildTechIndroLogoSvg(uid) {
        return `<svg viewBox="0 0 232 106" role="img" aria-label="Tech Indro">` +
            `<defs>` +
            `<clipPath id="ti-cert-o-${uid}"><circle cx="177" cy="76" r="19"/></clipPath>` +
            `<mask id="ti-cert-hole-${uid}">` +
            `<rect x="0" y="0" width="232" height="106" fill="white"/>` +
            `<circle cx="177" cy="76" r="11" fill="black"/>` +
            `</mask>` +
            `</defs>` +
            // Top Row: TE (dark) + circuit pin + C (orange) + H (orange)
            `<text x="12" y="42" font-family="'Plus Jakarta Sans','Inter',Arial,sans-serif" font-size="38" font-weight="800" fill="#1E293B" letter-spacing="3.5">TE</text>` +
            `<path d="M135,16 C118,15 108,21 108,30 C108,39 118,45 135,44" fill="none" stroke="#EA7317" stroke-width="6.8" stroke-linecap="round"/>` +
            `<line x1="78" y1="30" x2="117" y2="30" stroke="#EA7317" stroke-width="3.2"/>` +
            `<circle cx="78" cy="30" r="3.4" fill="#FBF9F2" stroke="#EA7317" stroke-width="2.1"/>` +
            `<circle cx="118" cy="30" r="3.9" fill="#FBF9F2" stroke="#EA7317" stroke-width="2.2"/>` +
            `<path d="M156,12 L156,46 M198,12 L198,46 M161,29 L198,29" fill="none" stroke="#EA7317" stroke-width="7.2" stroke-linecap="round"/>` +
            `<circle cx="163" cy="29" r="3.8" fill="#FBF9F2" stroke="#EA7317" stroke-width="2.2"/>` +
            // Dual H-to-O Bridge Connectors (matching official connected TECH INDRO logo)
            `<line x1="156" y1="45" x2="160" y2="61" stroke="#EA7317" stroke-width="6.2" stroke-linecap="round"/>` +
            `<line x1="198" y1="45" x2="194" y2="61" stroke="#EA7317" stroke-width="6.2" stroke-linecap="round"/>` +
            // Bottom Row: INDR (dark) + Tricolor O with Ashoka Chakra
            `<text x="12" y="90" font-family="'Plus Jakarta Sans','Inter',Arial,sans-serif" font-size="38" font-weight="800" fill="#1E293B" letter-spacing="2.5">INDR</text>` +
            `<g mask="url(#ti-cert-hole-${uid})"><g clip-path="url(#ti-cert-o-${uid})">` +
            `<rect x="155" y="55" width="44" height="14.5" fill="#F97316"/>` +
            `<rect x="155" y="69.5" width="44" height="13" fill="#FFFFFF"/>` +
            `<rect x="155" y="82.5" width="44" height="14.5" fill="#16A34A"/>` +
            `</g></g>` +
            `<circle cx="177" cy="76" r="19" fill="none" stroke="#1E293B" stroke-width="0.6" opacity="0.22"/>` +
            `<circle cx="177" cy="76" r="10.4" fill="none" stroke="#1D4ED8" stroke-width="1.3"/>` +
            `<circle cx="177" cy="76" r="1.8" fill="#1D4ED8"/>` +
            `<g stroke="#1D4ED8" stroke-width="0.8" opacity="0.9">` +
            `<line x1="177" y1="65.6" x2="177" y2="86.4"/>` +
            `<line x1="166.6" y1="76" x2="187.4" y2="76"/>` +
            `<line x1="169.6" y1="68.6" x2="184.4" y2="83.4"/>` +
            `<line x1="184.4" y1="68.6" x2="169.6" y2="83.4"/>` +
            `</g></svg>`;
    }

    function buildLotusCrestSvg() {
        return `<svg viewBox="0 0 210 132" role="img" aria-hidden="true">` +
            // Wheat stalks cradling crest
            `<g fill="none" stroke="currentColor" stroke-width="1.35">` +
            `<path d="M58,112 C34,92 26,64 34,34"/>` +
            `<path d="M152,112 C176,92 184,64 176,34"/>` +
            `<ellipse cx="32" cy="54" rx="4.5" ry="9" transform="rotate(-35 32 54)" fill="#FBF9F2"/>` +
            `<ellipse cx="38" cy="70" rx="4.5" ry="9" transform="rotate(-40 38 70)" fill="#FBF9F2"/>` +
            `<ellipse cx="47" cy="85" rx="4.5" ry="9" transform="rotate(-48 47 85)" fill="#FBF9F2"/>` +
            `<ellipse cx="178" cy="54" rx="4.5" ry="9" transform="rotate(35 178 54)" fill="#FBF9F2"/>` +
            `<ellipse cx="172" cy="70" rx="4.5" ry="9" transform="rotate(40 172 70)" fill="#FBF9F2"/>` +
            `<ellipse cx="163" cy="85" rx="4.5" ry="9" transform="rotate(48 163 85)" fill="#FBF9F2"/>` +
            `</g>` +
            // Lotus petals backdrop
            `<g fill="#F4F0E4" stroke="currentColor" stroke-width="1.4">` +
            `<path d="M105,16 C88,36 86,66 105,94 C124,66 122,36 105,16 Z"/>` +
            `<path d="M74,28 C66,52 74,76 105,96 C92,66 86,44 74,28 Z"/>` +
            `<path d="M136,28 C144,52 136,76 105,96 C118,66 124,44 136,28 Z"/>` +
            `<path d="M52,54 C54,74 72,90 105,98 C82,80 68,66 52,54 Z"/>` +
            `<path d="M158,54 C156,74 138,90 105,98 C128,80 142,66 158,54 Z"/>` +
            `<path d="M46,84 C62,96 82,102 105,102 C82,94 64,90 46,84 Z"/>` +
            `<path d="M164,84 C148,96 128,102 105,102 C128,94 146,90 164,84 Z"/>` +
            `</g>` +
            // Center Seal Circle + Dove
            `<circle cx="105" cy="72" r="24" fill="#FBF9F2" stroke="currentColor" stroke-width="2.2"/>` +
            `<circle cx="105" cy="72" r="19" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1"/>` +
            `<path d="M89,62 C97,60 104,65 109,70 C114,60 121,55 128,56 C122,63 117,70 116,78 C120,80 124,82 127,84 C119,86 113,85 108,82 C102,88 94,91 88,89 C94,84 97,79 99,74 C93,72 89,67 89,62 Z" fill="currentColor"/>` +
            `</svg>`;
    }

    function hydrateHeritageCerts(root) {
        const container = root || document;
        const nodes = container.querySelectorAll('[data-heritage-cert]');
        nodes.forEach((node) => {
            if (node.dataset.heritageHydrated === '1') return;
            const uid = ++uidCounter;
            const bg = node.querySelector('[data-heritage-bg]');
            const msme = node.querySelector('[data-heritage-msme]');
            const seal = node.querySelector('[data-heritage-seal]');
            const farmer = node.querySelector('[data-heritage-farmer]');
            const logo = node.querySelector('[data-heritage-logo]');
            const crest = node.querySelector('[data-heritage-crest]');

            if (bg) bg.innerHTML = buildBackgroundSvg(uid);
            if (msme) msme.innerHTML = buildMsmeBadgeSvg();
            if (seal) seal.innerHTML = buildTopRightSealSvg(uid);
            if (farmer) farmer.innerHTML = buildFarmerEngravingSvg();
            if (logo) logo.innerHTML = buildTechIndroLogoSvg(uid);
            if (crest) crest.innerHTML = buildLotusCrestSvg();
            node.dataset.heritageHydrated = '1';
        });
    }

    global.TechIndroHeritageCert = {
        hydrate: hydrateHeritageCerts,
        buildBackgroundSvg,
        buildMsmeBadgeSvg,
        buildTopRightSealSvg,
        buildFarmerEngravingSvg,
        buildTechIndroLogoSvg,
        buildLotusCrestSvg
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => hydrateHeritageCerts(document));
    } else {
        hydrateHeritageCerts(document);
    }
})(window);
