(function () {
    if (window.__TI_I18N_LOADED__) return;
    window.__TI_I18N_LOADED__ = true;

    const FLAG_SVG = '<svg width="20" height="14" viewBox="0 0 20 14" xmlns="http://www.w3.org/2000/svg"><rect width="20" height="4.67" y="0" fill="#FF9933"/><rect width="20" height="4.67" y="4.67" fill="#FFFFFF"/><rect width="20" height="4.67" y="9.33" fill="#138808"/><circle cx="10" cy="7" r="1.7" fill="none" stroke="#000080" stroke-width="0.6"/><circle cx="10" cy="7" r="0.45" fill="#000080"/></svg>';

    const TI_INDIA_LANGUAGES = [
        { code: 'en', short: 'EN', native: 'English', english: 'English (India)', lines: ["AI-Powered", "Learning", "Platform", "for Bharat"] },
        { code: 'hi', short: 'हि', native: 'हिन्दी', english: 'Hindi', lines: ["भारत के लिए", "AI-सञ्चालित", "लर्निंग", "प्लेटफ़ॉर्म।"] },
        { code: 'bn', short: 'বা', native: 'বাংলা', english: 'Bengali', lines: ["ভারতের প্রথম", "AI-চালিত", "লার্নিং", "প্ল্যাটফর্ম"] },
        { code: 'te', short: 'తె', native: 'తెలుగు', english: 'Telugu', lines: ["భారతదేశపు తొలి", "AI-ఆధారిత", "లెర్నింగ్", "ప్లాట్‌ఫాం"] },
        { code: 'mr', short: 'म', native: 'मराठी', english: 'Marathi', lines: ["भारताचा पहिला", "AI-आधारित", "लर्निंग", "प्लॅटफॉर्म"] },
        { code: 'ta', short: 'த', native: 'தமிழ்', english: 'Tamil', lines: ["இந்தியாவின் முதல்", "AI-இயங்கும்", "கற்றல்", "தளம்"] },
        { code: 'ur', short: 'اُ', native: 'اردو', english: 'Urdu', lines: ["بھارت کا پہلا", "AI سے چلنے والا", "لرننگ", "پلیٹ فارم"] },
        { code: 'gu', short: 'ગુ', native: 'ગુજરાતી', english: 'Gujarati', lines: ["ભારતનું પ્રથમ", "AI-સંચાલિત", "લર્નિંગ", "પ્લેટફોર્મ"] },
        { code: 'kn', short: 'ಕ', native: 'ಕನ್ನಡ', english: 'Kannada', lines: ["ಭಾರತದ ಮೊದಲ", "AI-ಚಾಲಿತ", "ಕಲಿಕಾ", "ವೇದಿಕೆ"] },
        { code: 'or', short: 'ଓ', native: 'ଓଡ଼ିଆ', english: 'Odia', lines: ["ଭାରତର ପ୍ରଥମ", "AI-ଚାଳିତ", "ଶିକ୍ଷଣ", "ପ୍ଲାଟଫର୍ମ"] },
        { code: 'ml', short: 'മ', native: 'മലയാളം', english: 'Malayalam', lines: ["ഇന്ത്യയിലെ ആദ്യ", "AI-അധിഷ്ഠിത", "പഠന", "പ്ലാറ്റ്ഫോം"] },
        { code: 'pa', short: 'ਪੰ', native: 'ਪੰਜਾਬੀ', english: 'Punjabi', lines: ["ਭਾਰਤ ਦਾ ਪਹਿਲਾ", "AI-ਸੰਚਾਲਿਤ", "ਲਰਨਿੰਗ", "ਪਲੇਟਫਾਰਮ"] },
        { code: 'as', short: 'অ', native: 'অসমীয়া', english: 'Assamese', lines: ["ভাৰতৰ প্ৰথম", "AI-চালিত", "শিক্ষণ", "প্লেটফৰ্ম"] },
        { code: 'mai', short: 'मै', native: 'मैथिली', english: 'Maithili', lines: ["भारतक पहिल", "AI-सञ्चालित", "लर्निंग", "प्लेटफॉर्म"] },
        { code: 'sat', short: 'ᱥᱟ', native: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali', lines: ["ᱥᱤᱧᱚᱛ ᱨᱮᱱᱟᱜ ᱯᱩᱭᱞᱩ", "AI-ᱪᱟᱞᱟᱣ", "ᱥᱮᱪᱮᱫ", "ᱯᱞᱮᱴᱯᱷᱚᱨᱢ"] },
        { code: 'ks', short: 'कॉ', native: 'कॉशुर / کٲشُر', english: 'Kashmiri', lines: ["ہندوستانُک گوڈنیُک", "AI-بُنیادی", "لرننگ", "پلیٹ فارم"] },
        { code: 'ne', short: 'ने', native: 'नेपाली', english: 'Nepali', lines: ["भारतको पहिलो", "AI-सञ्चालित", "लर्निङ", "प्लेटफर्म"] },
        { code: 'gom', short: 'कों', native: 'कोंकणी', english: 'Konkani', lines: ["भारताचें पयलें", "AI-चलीत", "शिक्षण", "प्लॅटफॉर्म"] },
        { code: 'sd', short: 'سن', native: 'سنڌي / सिन्धी', english: 'Sindhi', lines: ["ڀارت جو پھريون", "AI-ھلندڙ", "سکيا", "پليٽ فارم"] },
        { code: 'doi', short: 'डो', native: 'डोगरी', english: 'Dogri', lines: ["भारत दा पैह्‌ला", "AI-आधारित", "लर्निंग", "प्लेटफार्म"] },
        { code: 'mni', short: 'ꯃꯩ', native: 'ꯃꯩꯇꯩꯂꯣꯟ', english: 'Manipuri (Meitei)', lines: ["ꯏꯟꯗꯤꯌꯥꯒꯤ ꯑꯍꯥꯟꯕ", "AI-ꯅ ꯆꯂꯥꯏꯕ", "ꯇꯝꯅꯕꯒꯤ", "ꯄ꯭ꯂꯦꯠꯐꯣꯔꯝ"] },
        { code: 'brx', short: 'बड़ो', native: 'बड़ो / बर’', english: 'Bodo', lines: ["भारतनि गिबि", "AI-चलायनाय", "सोलोंथाय", "प्लेटफर्म"] },
        { code: 'sa', short: 'सं', native: 'संस्कृतम्', english: 'Sanskrit', lines: ["भारतस्य प्रथमम्", "AI-चालितम्", "अध्ययन", "मञ्चम्"] }
    ];

    window.TI_INDIA_LANGUAGES = TI_INDIA_LANGUAGES;

    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'SVG', 'CANVAS', 'IFRAME', 'OPTION']);
    const BRAND_WORDS = new Set(['TECH INDRO', 'JIYA', 'TSOC', 'INDROLABS', 'CODECLASH', 'TECH4BHARAT']);

    let activeLang = localStorage.getItem('techIndroLang') || 'en';
    let memDict = {};
    let csrfTokenCache = null;
    let isMutatingDom = false;
    let translateRunId = 0;
    let mutationTimer = null;

    function loadLocalCache(lang) {
        if (lang === 'en') return {};
        try {
            const raw = localStorage.getItem('ti_tr_v1_' + lang);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveLocalCache(lang, dict) {
        if (lang === 'en') return;
        try {
            const entries = Object.entries(dict);
            const trimmed = entries.length > 900 ? Object.fromEntries(entries.slice(-900)) : dict;
            localStorage.setItem('ti_tr_v1_' + lang, JSON.stringify(trimmed));
        } catch (e) {}
    }

    function injectStylesIfMissing() {
        if (document.getElementById('ti-i18n-global-styles')) return;
        const st = document.createElement('style');
        st.id = 'ti-i18n-global-styles';
        st.textContent = `
            .ti-lang-switcher { position: relative; display: inline-flex; align-items: center; flex-shrink: 0; }
            .ti-lang-btn { display: inline-flex; align-items: center; gap: 7px; height: 38px; padding: 6px 11px; border-radius: 8px; border: 1px solid #cbd5e1; background: #f8fafc; color: #0f172a; font-size: 13px; font-weight: 700; cursor: pointer; white-space: nowrap; transition: border-color .2s, background .2s, box-shadow .2s; font-family: inherit; }
            .ti-lang-btn:hover { background: #ffffff; border-color: #94a3b8; box-shadow: 0 4px 12px rgba(15,23,42,0.08); }
            .ti-lang-dropdown { display: none; position: absolute; top: calc(100% + 10px); right: 0; width: 284px; max-width: calc(100vw - 24px); max-height: 390px; overflow-y: auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 20px 50px rgba(15,23,42,0.16); padding: 8px; z-index: 10050; text-align: left; }
            .ti-lang-dropdown.open { display: block; }
            .ti-lang-dropdown::-webkit-scrollbar { width: 6px; }
            .ti-lang-dropdown::-webkit-scrollbar-track { background: transparent; }
            .ti-lang-dropdown::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 999px; }
            .ti-lang-option { width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: none; background: transparent; border-radius: 10px; cursor: pointer; text-align: left; transition: background .15s; font-family: inherit; }
            .ti-lang-option:hover { background: #f8fafc; }
            .ti-lang-option.active { background: #f1f0ff; }
            .ti-lang-flag-badge { width: 26px; height: 18px; border-radius: 4px; flex-shrink: 0; overflow: hidden; border: 1px solid rgba(15,23,42,0.12); display: inline-flex; align-items: center; justify-content: center; background: #ffffff; }
            .ti-lang-opt-meta { display: flex; flex-direction: column; min-width: 0; line-height: 1.22; }
            .ti-lang-native { font-size: 14.5px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .ti-lang-option.active .ti-lang-native { color: #4f46e5; }
            .ti-lang-english { font-size: 12px; font-weight: 500; color: #64748b; margin-top: 2px; }
            .ti-lang-floating { position: fixed; bottom: 20px; left: 20px; z-index: 99990; }
            .ti-lang-floating .ti-lang-dropdown { top: auto; bottom: calc(100% + 10px); right: auto; left: 0; }
            [data-theme="dark"] .ti-lang-btn { background: #1e293b; border-color: #334155; color: #FFFFFF; }
            [data-theme="dark"] .ti-lang-dropdown { background: #0f172a; border-color: #334155; }
            [data-theme="dark"] .ti-lang-option:hover { background: #1e293b; }
            [data-theme="dark"] .ti-lang-option.active { background: rgba(99,102,241,0.22); }
            [data-theme="dark"] .ti-lang-native { color: #f8fafc; }
            [data-theme="dark"] .ti-lang-option.active .ti-lang-native { color: #a5b4fc; }
            [data-theme="dark"] .ti-lang-english { color: #94a3b8; }
            @media (max-width: 768px) { .ti-lang-label-text { display: none; } .ti-lang-btn { padding: 6px 8px !important; } }
        `;
        document.head.appendChild(st);
    }

    function ensureSwitcherMounted() {
        injectStylesIfMissing();
        let sw = document.getElementById('tiLangSwitcher');
        if (!sw) {
            sw = document.createElement('div');
            sw.id = 'tiLangSwitcher';
            sw.className = 'ti-lang-switcher notranslate';
            sw.setAttribute('data-no-translate', '1');
            sw.innerHTML =
                '<button type="button" class="ti-lang-btn" id="tiLangBtn" aria-haspopup="listbox" aria-expanded="false" title="Switch Language Mode (22 Indian Languages)">' +
                    '<span class="ti-lang-flag-badge" aria-hidden="true">' + FLAG_SVG + '</span>' +
                    '<span class="ti-lang-label-text" id="tiLangBtnText">EN</span>' +
                    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
                '</button>' +
                '<div class="ti-lang-dropdown" id="tiLangDropdown" role="listbox" aria-label="Select Indian Language"></div>';

            const navRight = document.querySelector('header nav .nav-right-container');
            const navActions = document.querySelector('header .nav-actions, header .header-actions, header .header-badges');
            const headerHamburger = document.querySelector('header .hamburger-btn, header #hamburgerBtn');
            const hamburger = document.getElementById('hamburgerBtn') || headerHamburger;
            const headerNav = document.querySelector('header nav') || document.querySelector('nav');
            const headerFlex = document.querySelector('header .header-wrap, header .nav-container, header .nav-wrapper, header .nav-inner');
            const adminTopbar = document.querySelector('.topbar');

            if (navRight && hamburger && navRight.contains(hamburger)) {
                navRight.insertBefore(sw, hamburger);
            } else if (navRight) {
                navRight.appendChild(sw);
            } else if (navActions) {
                const actionBurger = navActions.querySelector('#hamburgerBtn, .hamburger-btn');
                if (actionBurger) {
                    navActions.insertBefore(sw, actionBurger);
                } else {
                    navActions.appendChild(sw);
                }
            } else if (headerNav) {
                headerNav.appendChild(sw);
            } else if (headerHamburger && headerHamburger.parentElement) {
                headerHamburger.parentElement.insertBefore(sw, headerHamburger);
            } else if (headerFlex) {
                const rightCluster = Array.from(headerFlex.children).reverse().find((el) => el.tagName === 'DIV' && !el.classList.contains('brand-zone'));
                if (rightCluster) {
                    rightCluster.appendChild(sw);
                } else {
                    headerFlex.appendChild(sw);
                }
            } else if (document.querySelector('header')) {
                document.querySelector('header').appendChild(sw);
            } else if (adminTopbar) {
                let topbarRight = adminTopbar.querySelector('.ti-topbar-right');
                if (!topbarRight) {
                    topbarRight = document.createElement('div');
                    topbarRight.className = 'ti-topbar-right';
                    topbarRight.style.cssText = 'display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap;';
                    while (adminTopbar.children.length > 1) {
                        topbarRight.appendChild(adminTopbar.children[1]);
                    }
                    adminTopbar.appendChild(topbarRight);
                }
                topbarRight.insertBefore(sw, topbarRight.firstChild);
            } else {
                sw.classList.add('ti-lang-floating');
                document.body.appendChild(sw);
            }
        } else {
            sw.classList.add('notranslate');
            sw.setAttribute('data-no-translate', '1');
        }

        const btn = document.getElementById('tiLangBtn');
        if (btn && !btn.dataset.tiWired) {
            btn.dataset.tiWired = '1';
            btn.addEventListener('click', window.toggleTiLangDropdown);
        }
        renderLangDropdown();
        updateTriggerLabel();
    }

    function updateTriggerLabel() {
        const entry = TI_INDIA_LANGUAGES.find(l => l.code === activeLang) || TI_INDIA_LANGUAGES[0];
        const btnText = document.getElementById('tiLangBtnText');
        if (btnText) btnText.textContent = entry.short;
    }

    function renderLangDropdown() {
        const dd = document.getElementById('tiLangDropdown');
        if (!dd) return;
        dd.innerHTML = TI_INDIA_LANGUAGES.map(function (lang) {
            const isActive = lang.code === activeLang;
            return '<button type="button" role="option" aria-selected="' + isActive + '" class="ti-lang-option' + (isActive ? ' active' : '') + '" data-lang-code="' + lang.code + '">' +
                '<span class="ti-lang-flag-badge" aria-hidden="true">' + FLAG_SVG + '</span>' +
                '<span class="ti-lang-opt-meta">' +
                    '<span class="ti-lang-native">' + lang.native + '</span>' +
                    '<span class="ti-lang-english">' + lang.english + '</span>' +
                '</span>' +
            '</button>';
        }).join('');

        dd.querySelectorAll('.ti-lang-option').forEach(function (opt) {
            opt.addEventListener('click', function (e) {
                e.stopPropagation();
                window.selectTiLanguage(this.getAttribute('data-lang-code'));
            });
        });
    }

    function isTranslatableText(str) {
        const t = str.trim();
        if (!t || t.length < 2) return false;
        if (BRAND_WORDS.has(t.toUpperCase())) return false;
        if (/^https?:\/\//i.test(t) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return false;
        if (/^[\d\s.,:%+\-₹$€@#/*()[\]{}|<>~•→←↓↑⚡✨🚀👋✅❌—–×/]+$/.test(t)) return false;
        return /[A-Za-z]/.test(t);
    }

    function isExcludedNode(node) {
        let p = node.nodeType === 3 ? node.parentElement : node;
        while (p && p.nodeType === 1) {
            if (SKIP_TAGS.has(p.tagName)) return true;
            if (p.classList && p.classList.contains('notranslate')) return true;
            if (p.getAttribute('data-no-translate') === '1' || p.getAttribute('data-ti-hero-lock') === '1') return true;
            if (p.id === 'tiLangSwitcher' || p.id === 'tiLangDropdown') return true;
            p = p.parentElement;
        }
        return false;
    }

    function collectDomTargets() {
        const textNodes = [];
        const attrEls = [];
        const uniqueStrings = new Set();

        if (!document.body) return { textNodes, attrEls, uniqueStrings: [] };

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode: function (node) {
                if (isExcludedNode(node)) return NodeFilter.FILTER_REJECT;
                const val = node.__tiOrigText !== undefined ? node.__tiOrigText : node.nodeValue;
                if (!isTranslatableText(val)) return NodeFilter.FILTER_SKIP;
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        let cur;
        while ((cur = walker.nextNode())) {
            if (cur.__tiOrigText === undefined) {
                cur.__tiOrigText = cur.nodeValue;
            }
            const trimmed = cur.__tiOrigText.trim();
            textNodes.push(cur);
            uniqueStrings.add(trimmed);
        }

        document.querySelectorAll('input[placeholder], textarea[placeholder], [title], [aria-label]').forEach(function (el) {
            if (isExcludedNode(el)) return;
            ['placeholder', 'title', 'aria-label'].forEach(function (attr) {
                const dsKey = 'tiOrig_' + attr.replace(/-/g, '_');
                const orig = el.dataset[dsKey] !== undefined ? el.dataset[dsKey] : el.getAttribute(attr);
                if (!orig || !isTranslatableText(orig)) return;
                if (el.dataset[dsKey] === undefined) el.dataset[dsKey] = orig;
                attrEls.push({ el: el, attr: attr, orig: orig.trim(), dsKey: dsKey });
                uniqueStrings.add(orig.trim());
            });
        });

        if (document.__tiOrigTitle === undefined) {
            document.__tiOrigTitle = document.title;
        }
        if (document.__tiOrigTitle && isTranslatableText(document.__tiOrigTitle)) {
            uniqueStrings.add(document.__tiOrigTitle.trim());
        }

        return { textNodes, attrEls, uniqueStrings: Array.from(uniqueStrings) };
    }

    function applyDictToCollected(collected, dict, restoreOriginal) {
        isMutatingDom = true;
        try {
            collected.textNodes.forEach(function (node) {
                const orig = node.__tiOrigText;
                if (orig === undefined) return;
                if (restoreOriginal) {
                    if (node.nodeValue !== orig) node.nodeValue = orig;
                    return;
                }
                const trimmed = orig.trim();
                const tr = dict[trimmed];
                if (tr) {
                    const leading = orig.match(/^\s*/)[0];
                    const trailing = orig.match(/\s*$/)[0];
                    const nextVal = leading + tr + trailing;
                    if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
                }
            });

            collected.attrEls.forEach(function (item) {
                const val = restoreOriginal ? item.orig : dict[item.orig];
                if (val && item.el.getAttribute(item.attr) !== val) {
                    item.el.setAttribute(item.attr, val);
                }
            });

            if (document.__tiOrigTitle) {
                document.title = restoreOriginal
                    ? document.__tiOrigTitle
                    : (dict[document.__tiOrigTitle.trim()] || document.__tiOrigTitle);
            }
        } finally {
            isMutatingDom = false;
        }
    }

    async function getCsrfToken() {
        if (csrfTokenCache) return csrfTokenCache;
        try {
            if (window.TechIndroAuth && typeof window.TechIndroAuth.ensureCsrfToken === 'function') {
                csrfTokenCache = await window.TechIndroAuth.ensureCsrfToken();
                return csrfTokenCache;
            }
            const res = await fetch('/api/csrf-token', { credentials: 'include' });
            const d = await res.json();
            csrfTokenCache = d && d.csrfToken ? d.csrfToken : '';
            return csrfTokenCache;
        } catch (e) {
            return '';
        }
    }

    async function fetchTranslationBatch(targetLang, batch) {
        const csrf = await getCsrfToken();
        const doPost = async (tok) => fetch('/api/i18n/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(tok ? { 'X-CSRF-Token': tok } : {})
            },
            credentials: 'include',
            body: JSON.stringify({ targetLang, texts: batch })
        });

        let res = await doPost(csrf);
        if (res.status === 403) {
            csrfTokenCache = null;
            const fresh = await getCsrfToken();
            res = await doPost(fresh);
        }
        if (!res.ok) return {};
        const data = await res.json();
        return (data && data.translations) ? data.translations : {};
    }

    async function translateWholePlatform(langCode) {
        const runId = ++translateRunId;
        const entry = TI_INDIA_LANGUAGES.find(l => l.code === langCode) || TI_INDIA_LANGUAGES[0];
        activeLang = entry.code;
        localStorage.setItem('techIndroLang', entry.code);
        document.documentElement.setAttribute('lang', entry.code);

        updateTriggerLabel();
        renderLangDropdown();

        window.dispatchEvent(new CustomEvent('tiLanguageChanged', { detail: entry }));

        const collected = collectDomTargets();
        if (entry.code === 'en') {
            memDict = {};
            applyDictToCollected(collected, {}, true);
            return;
        }

        memDict = loadLocalCache(entry.code);
        // Instant pass for already-cached strings
        applyDictToCollected(collected, memDict, false);

        const missing = collected.uniqueStrings.filter(s => !memDict[s]);
        if (missing.length === 0) return;

        // Translate in clean parallel batches across the whole page
        const batchSize = 35;
        for (let i = 0; i < missing.length; i += batchSize) {
            if (runId !== translateRunId) return;
            const slice = missing.slice(i, i + batchSize);
            try {
                const trMap = await fetchTranslationBatch(entry.code, slice);
                if (runId !== translateRunId) return;
                Object.assign(memDict, trMap);
                saveLocalCache(entry.code, memDict);
                applyDictToCollected(collectDomTargets(), memDict, false);
            } catch (e) {}
        }
    }

    window.toggleTiLangDropdown = function (e) {
        if (e) e.stopPropagation();
        const dd = document.getElementById('tiLangDropdown');
        const btn = document.getElementById('tiLangBtn');
        if (!dd) return;
        const willOpen = !dd.classList.contains('open');
        dd.classList.toggle('open', willOpen);
        if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    };

    window.selectTiLanguage = function (code) {
        const dd = document.getElementById('tiLangDropdown');
        const btn = document.getElementById('tiLangBtn');
        if (dd) dd.classList.remove('open');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        translateWholePlatform(code);
    };

    document.addEventListener('click', function (e) {
        const sw = document.getElementById('tiLangSwitcher');
        const dd = document.getElementById('tiLangDropdown');
        if (dd && dd.classList.contains('open') && sw && !sw.contains(e.target)) {
            dd.classList.remove('open');
            const btn = document.getElementById('tiLangBtn');
            if (btn) btn.setAttribute('aria-expanded', 'false');
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            const dd = document.getElementById('tiLangDropdown');
            if (dd) dd.classList.remove('open');
        }
    });

    function init() {
        ensureSwitcherMounted();
        if (activeLang && activeLang !== 'en') {
            translateWholePlatform(activeLang);
        }

        if (document.body && typeof MutationObserver !== 'undefined') {
            const mo = new MutationObserver(function () {
                if (isMutatingDom || activeLang === 'en') return;
                clearTimeout(mutationTimer);
                mutationTimer = setTimeout(function () {
                    if (!isMutatingDom && activeLang !== 'en') {
                        translateWholePlatform(activeLang);
                    }
                }, 320);
            });
            mo.observe(document.body, { childList: true, subtree: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
