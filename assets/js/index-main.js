if (window.lucide) window.lucide.createIcons();

        async function submitTiNewsletter(e) {
            e.preventDefault();
            var emailEl = document.getElementById('tiNewsletterEmail');
            var btn = document.getElementById('tiNewsletterBtn');
            var fb = document.getElementById('tiNewsletterFeedback');
            if (!emailEl || !btn || !fb) return;
            var email = emailEl.value.trim();
            if (!email) return;

            btn.disabled = true;
            btn.textContent = 'Subscribing...';
            fb.className = 'newsletter-feedback';
            fb.textContent = '';

            try {
                var csrf = (window.TechIndroAuth && typeof window.TechIndroAuth.ensureCsrfToken === 'function')
                    ? await window.TechIndroAuth.ensureCsrfToken()
                    : '';
                var res = await fetch('/api/newsletter/subscribe', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(csrf ? { 'X-CSRF-Token': csrf } : {})
                    },
                    credentials: 'include',
                    body: JSON.stringify({ email: email, source: 'homepage' })
                });
                var data = await res.json();
                if (!res.ok) {
                    fb.className = 'newsletter-feedback err';
                    fb.textContent = data.error || 'Could not subscribe right now.';
                } else {
                    fb.className = 'newsletter-feedback ok';
                    fb.textContent = data.message || 'Subscribed! Check your inbox soon.';
                    if (!data.alreadySubscribed) emailEl.value = '';
                }
            } catch (err) {
                fb.className = 'newsletter-feedback err';
                fb.textContent = 'Network error. Please try again.';
            } finally {
                btn.disabled = false;
                btn.textContent = 'Subscribe';
            }
        }

        function setTiTheme(mode) {
            var isDark = mode === 'dark';
            if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
            else document.documentElement.removeAttribute('data-theme');
            try { localStorage.setItem('tiTheme', isDark ? 'dark' : 'light'); } catch (_) {}
            var lBtn = document.getElementById('tiThemeLightBtn');
            var dBtn = document.getElementById('tiThemeDarkBtn');
            if (lBtn) lBtn.classList.toggle('active', !isDark);
            if (dBtn) dBtn.classList.toggle('active', isDark);
        }

        (function initTiTheme() {
            try {
                if (localStorage.getItem('tiTheme') === 'dark') setTiTheme('dark');
            } catch (_) {}
        })();

        function toggleNavDrawer() {
            var d = document.getElementById('navDrawer');
            var o = document.getElementById('navDrawerOverlay');
            if (!d || !o) return;
            var open = !d.classList.contains('active');
            d.classList.toggle('active', open);
            o.classList.toggle('active', open);
            document.body.style.overflow = open ? 'hidden' : '';
        }

        function closeNavDrawer() {
            var d = document.getElementById('navDrawer');
            var o = document.getElementById('navDrawerOverlay');
            if (d) d.classList.remove('active');
            if (o) o.classList.remove('active');
            document.body.style.overflow = '';
        }

        function showIndiaStateGreeting(e, img) {
            var rect = img.getBoundingClientRect();
            var xPct = ((e.clientX - rect.left) / rect.width) * 100;
            var yPct = ((e.clientY - rect.top) / rect.height) * 100;
            var msg = 'नमस्ते • India';
            if (yPct < 36) msg = 'नमस्ते • North India';
            else if (xPct < 42 && yPct >= 36 && yPct < 65) msg = 'नमस्कार / કેમ છો • West India';
            else if (xPct >= 56 && yPct >= 36 && yPct < 62) msg = 'নমস্কার / प्रणाम • East India';
            else if (yPct >= 62 && yPct < 78) msg = 'నమస్కారం • Deccan & South';
            else if (yPct >= 78) msg = 'வணக்கம் / നമസ്കാരം • South India';
            var tip = document.getElementById('indiaMapGreeting');
            if (!tip) return;
            tip.textContent = msg;
            tip.style.left = (e.clientX - img.parentElement.getBoundingClientRect().left) + 'px';
            tip.style.top = (e.clientY - img.parentElement.getBoundingClientRect().top) + 'px';
            tip.style.display = 'block';
            clearTimeout(window._tiMapTipTimer);
            window._tiMapTipTimer = setTimeout(function() { tip.style.display = 'none'; }, 2200);
        }

        (function() {
            var items = [
                { name: 'Programs & Courses', url: 'programs.html' },
                { name: 'IndroLabs Secured Sandbox', url: '/indrolabs' },
                { name: 'JIYA AI HR & Live Jobs', url: '/jobs' },
                { name: '24/7 AI Mentor', url: 'ai-mentor.html' },
                { name: 'Pi Career Agent', url: 'mcp-hub.html' },
                { name: 'Bittu & Chittu Gamified Coding', url: 'bittu.html' },
                { name: '110+ AI Tools Directory', url: 'ai-tools.html' },
                { name: 'System Design Lab', url: 'system-design.html' },
                { name: 'Inspiro P2P Developer Network', url: 'inspiro.html' },
                { name: 'TSOC Open Source', url: 'tsoc.html' },
                { name: 'Digital Library', url: 'library.html' },
                { name: 'Verified Certificates', url: 'certificate.html' }
            ];

            window.filterTiCmd = function(q) {
                var list = document.getElementById('tiCmdList');
                if (!list) return;
                var term = (q || '').toLowerCase().trim();
                var matches = items.filter(function(it) { return it.name.toLowerCase().indexOf(term) !== -1; });
                list.innerHTML = matches.map(function(it) {
                    return '<a href="' + it.url + '" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:8px;color:#09090B;text-decoration:none;font-size:14px;font-weight:500;" onmouseover="this.style.background=\'#F4F4F5\'" onmouseout="this.style.background=\'transparent\'"><span>' + it.name + '</span><span style="font-size:12px;color:#71717A;">' + it.url + '</span></a>';
                }).join('') || '<div style="padding:14px;text-align:center;color:#71717A;font-size:13px;">No matching page</div>';
            };

            document.addEventListener('keydown', function(e) {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                    e.preventDefault();
                    var pal = document.getElementById('tiCmdPalette');
                    if (!pal) return;
                    pal.style.display = pal.style.display === 'flex' ? 'none' : 'flex';
                    if (pal.style.display === 'flex') {
                        window.filterTiCmd('');
                        setTimeout(function() {
                            var inp = document.getElementById('tiCmdInput');
                            if (inp) inp.focus();
                        }, 20);
                    }
                } else if (e.key === 'Escape') {
                    var pal = document.getElementById('tiCmdPalette');
                    if (pal) pal.style.display = 'none';
                    closeNavDrawer();
                }
            });

            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
                var targets = document.querySelectorAll('.ti-reveal');
                var io = new IntersectionObserver(function(entries) {
                    entries.forEach(function(en) {
                        if (en.isIntersecting) {
                            en.target.classList.add('ti-in');
                            io.unobserve(en.target);
                        }
                    });
                }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
                targets.forEach(function(el) { io.observe(el); });
            } else {
                document.querySelectorAll('.ti-reveal').forEach(function(el) { el.classList.add('ti-in'); });
            }

            // Smooth count-up animation for Our Impact numbers
            (function initImpactCounters() {
                var impactSection = document.getElementById('impact');
                if (!impactSection) return;
                var counters = impactSection.querySelectorAll('[data-ti-count]');
                if (!counters.length) return;
                var animated = false;

                function runCounters() {
                    if (animated) return;
                    animated = true;
                    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                        counters.forEach(function(el) {
                            el.textContent = el.getAttribute('data-ti-count') + (el.getAttribute('data-ti-suffix') || '');
                        });
                        return;
                    }
                    var duration = 1100;
                    var start = performance.now();
                    function step(now) {
                        var progress = Math.min((now - start) / duration, 1);
                        var eased = 1 - Math.pow(1 - progress, 3);
                        counters.forEach(function(el) {
                            var target = parseInt(el.getAttribute('data-ti-count'), 10) || 0;
                            var suffix = el.getAttribute('data-ti-suffix') || '';
                            var current = progress >= 1 ? target : Math.round(target * eased);
                            el.textContent = String(current) + suffix;
                        });
                        if (progress < 1) {
                            requestAnimationFrame(step);
                        }
                    }
                    requestAnimationFrame(step);
                }

                if ('IntersectionObserver' in window) {
                    var impactObserver = new IntersectionObserver(function(entries) {
                        entries.forEach(function(entry) {
                            if (entry.isIntersecting) {
                                runCounters();
                                impactObserver.disconnect();
                            }
                        });
                    }, { threshold: 0.15 });
                    impactObserver.observe(impactSection);
                } else {
                    runCounters();
                }
            })();

            // Hero H1 Smooth Typewriter Cycle (keeps static headline always visible, cycles top accent phrase smoothly)
            var typeTimeoutId = null;
            var heroLines = [
                { text: 'AI-Powered', color: '#FF8C00' },
                { text: 'Learning Platform for', color: 'var(--ink)' },
                { text: 'Bharat', color: 'var(--ink)' }
            ];
            var h1 = document.querySelector('.ti-hero h1');
            if (h1) {
                h1.setAttribute('data-ti-hero-lock', '1');
                h1.style.minHeight = h1.offsetHeight + 'px';
            }

            function startHeroTypewriter() {
                if (!h1) return;
                if (typeTimeoutId) clearTimeout(typeTimeoutId);
                h1.innerHTML = heroLines.map(function(l, idx) {
                    if (idx === 0) {
                        return '<span style="color:' + l.color + ';font-weight:800;"><span class="ti-type-text">' + l.text + '</span></span><span class="ti-type-cursor" aria-hidden="true"></span>';
                    }
                    return '<span style="color:' + l.color + ';font-weight:800;">' + l.text + '</span>';
                }).join('<br>');
                var accentSpan = h1.querySelector('.ti-type-text');
                var cursorEl = h1.querySelector('.ti-type-cursor');
                if (!accentSpan || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    if (cursorEl) cursorEl.style.display = 'none';
                    return;
                }
                var phrases = heroLines[0].text === 'AI-Powered'
                    ? ['AI-Powered', 'Mentor-Led', 'Hands-On', 'Voice-Guided']
                    : [heroLines[0].text];
                if (phrases.length <= 1) {
                    if (cursorEl) cursorEl.style.display = 'none';
                    return;
                }
                var pi = 0, ci = phrases[0].length, erasing = true;
                function step() {
                    var targetPhrase = phrases[pi];
                    if (erasing) {
                        if (cursorEl) cursorEl.style.opacity = '1';
                        if (ci > 0) {
                            accentSpan.textContent = targetPhrase.slice(0, --ci);
                            typeTimeoutId = setTimeout(step, 34);
                        } else {
                            pi = (pi + 1) % phrases.length;
                            erasing = false;
                            typeTimeoutId = setTimeout(step, 80);
                        }
                    } else {
                        var nextPhrase = phrases[pi];
                        if (ci < nextPhrase.length) {
                            accentSpan.textContent = nextPhrase.slice(0, ++ci);
                            typeTimeoutId = setTimeout(step, 62);
                        } else {
                            erasing = true;
                            if (cursorEl) cursorEl.style.opacity = '0';
                            typeTimeoutId = setTimeout(step, 4200);
                        }
                    }
                }
                if (cursorEl) cursorEl.style.opacity = '0';
                typeTimeoutId = setTimeout(step, 4200);
            }

            // Live Mini IDE Status Cycle
            var ideBox = document.querySelector('.mini-ide-preview');
            if (ideBox && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                var ideRuns = [
                    { cmd: '$ indrolabs run two_sum.py --test', out: '&#10003; 3/3 test cases passed in 14ms' },
                    { cmd: '$ indrolabs run neural_net.py --eval', out: '&#10003; Loss 0.021 converged (98.4% acc)' },
                    { cmd: '$ indrolabs test rate_limiter.ts', out: '&#10003; 10,000 req/s stress check passed' }
                ];
                var ideIdx = 0;
                setInterval(function() {
                    ideIdx = (ideIdx + 1) % ideRuns.length;
                    ideBox.innerHTML = '<div style="color:#71717A;">' + ideRuns[ideIdx].cmd + '</div><div style="color:#34D399;">' + ideRuns[ideIdx].out + '</div>';
                }, 3600);
            }

            window.addEventListener('tiLanguageChanged', function(e) {
                if (e.detail && Array.isArray(e.detail.lines) && e.detail.lines.length >= 2) {
                    var rest = e.detail.lines.slice(1).join(' ').trim();
                    var words = rest.split(/\s+/);
                    if (words.length >= 3) {
                        var lastWord = words.pop();
                        heroLines = [
                            { text: e.detail.lines[0], color: '#FF8C00' },
                            { text: words.join(' '), color: 'var(--ink)' },
                            { text: lastWord, color: 'var(--ink)' }
                        ];
                    } else {
                        heroLines = [
                            { text: e.detail.lines[0], color: '#FF8C00' },
                            { text: rest, color: 'var(--ink)' }
                        ];
                    }
                    startHeroTypewriter();
                }
            });

            startHeroTypewriter();

            // Course Library Live Data Sync (from Programs /api/courses + courses.json fallback)
            var tiCoursesCache = null;
            async function loadTiCoursesCatalog() {
                if (Array.isArray(tiCoursesCache) && tiCoursesCache.length) return tiCoursesCache;
                try {
                    var res = await fetch('/api/courses');
                    if (res.ok) {
                        var data = await res.json();
                        if (Array.isArray(data) && data.length) {
                            tiCoursesCache = data;
                            return tiCoursesCache;
                        }
                    }
                } catch (_) {}
                try {
                    var res2 = await fetch('courses.json');
                    if (res2.ok) {
                        var data2 = await res2.json();
                        if (Array.isArray(data2) && data2.length) {
                            tiCoursesCache = data2;
                            return tiCoursesCache;
                        }
                    }
                } catch (_) {}
                return [];
            }

            function matchTiCourseQuery(c, q) {
                var hay = ((c.title || '') + ' ' + (c.description || '') + ' ' + (c.instructor || '') + ' ' + (c.id || '')).toLowerCase();
                if (q === 'all') return true;
                if (q === 'javascript' || q === 'html' || q === 'css') {
                    return /software-engineering|app-development|web3-blockchain|full-stack|frontend|react|node/.test(hay);
                }
                if (q === 'aws') {
                    return /devops|sre-cloud-infra|mlops|cloud|kubernetes|docker|aws/.test(hay);
                }
                if (q === 'python') {
                    return /python|pytorch|pandas|scikit|coding-ai|data-science|data-analytics|data-engineering|robotics/.test(hay);
                }
                return hay.indexOf(q) !== -1;
            }

            function renderTiLibResults(query, list) {
                var box = document.getElementById('tiLibResults');
                if (!box) return;
                var q = String(query || '').trim().toLowerCase();
                if (!q) {
                    box.classList.remove('active');
                    box.innerHTML = '';
                    return;
                }
                var matches = list.filter(function(c) { return matchTiCourseQuery(c, q); });
                if (!matches.length) {
                    box.innerHTML = '<div style="padding:10px;font-size:0.86rem;color:#6B7280;display:flex;justify-content:space-between;align-items:center;"><span>No direct match for "' + q.replace(/[<>&"]/g, '') + '".</span><a href="programs.html" style="color:#FF6B00;font-weight:700;text-decoration:none;">Browse all 36+ programs &rarr;</a></div>';
                    box.classList.add('active');
                    return;
                }
                var top = matches.slice(0, 5);
                var html = top.map(function(c) {
                    var safeTitle = String(c.title || '').replace(/[<>&"]/g, '');
                    var safeMeta = [c.duration, c.instructor].filter(Boolean).join(' • ').replace(/[<>&"]/g, '');
                    return '<a class="ti-lib-result-item" href="course-details.html?id=' + encodeURIComponent(c.id) + '">' +
                        '<div style="min-width:0;"><div style="font-size:0.88rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + safeTitle + '</div>' +
                        '<div style="font-size:0.75rem;color:#6B7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + safeMeta + '</div></div>' +
                        '<span style="font-size:0.76rem;font-weight:700;color:#FF8C00;white-space:nowrap;flex-shrink:0;">Details &rarr;</span>' +
                    '</a>';
                }).join('');
                html += '<div style="border-top:1px solid rgba(15,23,42,0.08);margin-top:6px;padding-top:8px;display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;">' +
                    '<span style="color:#6B7280;">Showing ' + top.length + ' of ' + matches.length + ' matching programs</span>' +
                    '<a href="programs.html?search=' + encodeURIComponent(query.trim()) + '" style="color:#FF8C00;font-weight:700;text-decoration:none;">View all in Programs &rarr;</a>' +
                '</div>';
                box.innerHTML = html;
                box.classList.add('active');
            }

            window.filterTiLibrary = async function(val) {
                var list = await loadTiCoursesCatalog();
                renderTiLibResults(val, list);
            };

            window.pickTiLibTopic = async function(topic, btnEl) {
                document.querySelectorAll('#course-library .ti-lib-topic-pill').forEach(function(b) { b.classList.remove('active'); });
                if (btnEl) btnEl.classList.add('active');
                var inp = document.getElementById('tiLibSearchInput');
                if (inp) {
                    inp.value = topic === 'All' ? '' : topic;
                }
                var list = await loadTiCoursesCatalog();
                renderTiLibResults(topic, list);
            };

            window.goToProgramsSearch = function(e) {
                if (e) e.preventDefault();
                var inp = document.getElementById('tiLibSearchInput');
                var q = inp ? inp.value.trim() : '';
                window.location.href = q ? ('programs.html?search=' + encodeURIComponent(q)) : 'programs.html';
                return false;
            };

            // Vizuara-Style Matter.js Rigid-Body Physics Drop (Staggered 100ms, On Refresh & Scroll)
            var dropTray = document.getElementById('tiLibDropTray');
            if (dropTray) {
                var dropPills = Array.from(dropTray.querySelectorAll('.ti-lib-topic-pill'));

                // Distinguishes real click vs physics drag on pills
                dropPills.forEach(function(pill) {
                    var startX = 0, startY = 0;
                    pill.addEventListener('pointerdown', function(ev) {
                        startX = ev.clientX;
                        startY = ev.clientY;
                    });
                    pill.addEventListener('click', function(ev) {
                        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 8) {
                            var topic = pill.getAttribute('data-topic');
                            if (topic) window.pickTiLibTopic(topic, pill);
                        }
                    });
                });

                function applyStaticPillFallback() {
                    dropTray.style.height = 'auto';
                    dropTray.style.marginBottom = '0';
                    dropTray.style.display = 'flex';
                    dropTray.style.flexWrap = 'wrap';
                    dropTray.style.gap = '10px';
                    dropPills.forEach(function(p) {
                        p.style.position = 'static';
                        p.style.transform = 'none';
                        p.style.cursor = 'pointer';
                    });
                }

                function bootMatterDrop() {
                    var M = window.Matter;
                    var engine = null;
                    var walls = [];
                    var pillBodies = [];
                    var rafId = 0;
                    var lastFrameTime = 0;
                    var trayW = 0;
                    var trayH = 0;
                    var spawned = false;
                    var dropTimers = [];

                    function stepPhysics(now) {
                        rafId = requestAnimationFrame(stepPhysics);
                        if (!engine) return;
                        var dt = Math.max(4, Math.min(now - lastFrameTime, 33));
                        lastFrameTime = now;
                        M.Engine.update(engine, dt);
                        for (var k = 0; k < pillBodies.length; k++) {
                            var entry = pillBodies[k];
                            var el = entry.el;
                            var body = entry.body;
                            el.style.transform = 'translate(' + (body.position.x - el.offsetWidth / 2) + 'px, ' + (body.position.y - el.offsetHeight / 2) + 'px) rotate(' + body.angle + 'rad)';
                        }
                    }

                    function clearDropTimers() {
                        dropTimers.forEach(clearTimeout);
                        dropTimers = [];
                    }

                    function resetVizuaraDrop() {
                        clearDropTimers();
                        spawned = false;
                        cancelAnimationFrame(rafId);
                        if (engine && pillBodies.length) {
                            pillBodies.forEach(function(item) {
                                M.Composite.remove(engine.world, item.body);
                            });
                            pillBodies = [];
                        }
                        dropPills.forEach(function(p) {
                            p.style.transform = 'translate(-9999px, -9999px)';
                        });
                    }

                    function spawnVizuaraDrop() {
                        clearDropTimers();
                        var w = dropTray.clientWidth || 480;
                        var h = dropTray.clientHeight || 390;

                        if (!engine) {
                            engine = M.Engine.create();
                            engine.gravity.y = 0.75;
                            trayW = w;
                            trayH = h;
                            walls = [
                                M.Bodies.rectangle(w / 2, h + 40, 3 * w, 80, { isStatic: true }),
                                M.Bodies.rectangle(-40, h / 2 - 2 * h, 80, 6 * h, { isStatic: true }),
                                M.Bodies.rectangle(w + 40, h / 2 - 2 * h, 80, 6 * h, { isStatic: true }),
                                M.Bodies.rectangle(w / 2, -(3 * h) - 40, 3 * w, 80, { isStatic: true })
                            ];
                            M.Composite.add(engine.world, walls);

                            var mouse = M.Mouse.create(dropTray);
                            var mc = M.MouseConstraint.create(engine, {
                                mouse: mouse,
                                constraint: { stiffness: 0.15, damping: 0.1, render: { visible: false } }
                            });
                            M.Composite.add(engine.world, mc);
                            mouse.element.removeEventListener('wheel', mouse.mousewheel);
                            mouse.element.removeEventListener('mousewheel', mouse.mousewheel);
                            mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);
                        } else if (pillBodies.length) {
                            pillBodies.forEach(function(item) {
                                M.Composite.remove(engine.world, item.body);
                            });
                            pillBodies = [];
                        }

                        dropPills.forEach(function(p) {
                            p.style.transform = 'translate(-9999px, -9999px)';
                        });

                        spawned = true;
                        lastFrameTime = performance.now();
                        cancelAnimationFrame(rafId);
                        rafId = requestAnimationFrame(stepPhysics);

                        // Drop pills one-by-one from top (95ms stagger) into balanced 2-column zones
                        dropPills.forEach(function(el, idx) {
                            var tid = setTimeout(function() {
                                if (!engine || !spawned) return;
                                var curW = dropTray.clientWidth || w;
                                var bw = el.offsetWidth || 140;
                                var bh = el.offsetHeight || 38;
                                var colCenter = (idx % 2 === 0) ? (curW * 0.30) : (curW * 0.70);
                                var startX = colCenter + (Math.random() - 0.5) * (curW * 0.24);
                                var clampedX = Math.min(curW - bw / 2 - 10, Math.max(bw / 2 + 10, startX));
                                var body = M.Bodies.rectangle(
                                    clampedX,
                                    -bh / 2 - 2 - 10 * Math.random(),
                                    bw,
                                    bh,
                                    {
                                        chamfer: { radius: bh / 2 },
                                        restitution: 0.6,
                                        friction: 0.08,
                                        frictionAir: 0.014,
                                        angle: (Math.random() - 0.5) * 0.52
                                    }
                                );
                                pillBodies.push({ el: el, body: body });
                                M.Composite.add(engine.world, body);
                            }, idx * 95);
                            dropTimers.push(tid);
                        });
                    }

                    if ('IntersectionObserver' in window) {
                        var dropObs = new IntersectionObserver(function(entries) {
                            entries.forEach(function(entry) {
                                if (entry.isIntersecting) {
                                    if (!spawned) {
                                        spawnVizuaraDrop();
                                    } else {
                                        lastFrameTime = performance.now();
                                        cancelAnimationFrame(rafId);
                                        rafId = requestAnimationFrame(stepPhysics);
                                    }
                                } else if (spawned) {
                                    resetVizuaraDrop();
                                }
                            });
                        }, { threshold: 0.05 });
                        dropObs.observe(dropTray);
                    } else {
                        spawnVizuaraDrop();
                    }

                    if ('ResizeObserver' in window) {
                        var ro = new ResizeObserver(function() {
                            if (!engine || !spawned) return;
                            var r = dropTray.clientWidth;
                            var o = dropTray.clientHeight;
                            if (!r || !o || (Math.abs(r - trayW) < 2 && Math.abs(o - trayH) < 2)) return;
                            trayW = r;
                            trayH = o;
                            M.Body.setPosition(walls[0], { x: r / 2, y: o + 40 });
                            M.Body.setPosition(walls[1], { x: -40, y: o / 2 - 2 * o });
                            M.Body.setPosition(walls[2], { x: r + 40, y: o / 2 - 2 * o });
                            M.Body.setPosition(walls[3], { x: r / 2, y: -(3 * o) - 40 });
                            pillBodies.forEach(function(item) {
                                var bwHalf = (item.el ? item.el.offsetWidth / 2 : 40);
                                var nx = Math.min(r - bwHalf - 6, Math.max(bwHalf + 6, item.body.position.x));
                                var ny = Math.min(item.body.position.y, o - 20);
                                M.Body.setPosition(item.body, { x: nx, y: ny - 10 - 20 * Math.random() });
                                M.Body.setVelocity(item.body, { x: 0, y: 0 });
                                M.Sleeping.set(item.body, false);
                            });
                        });
                        ro.observe(dropTray);
                    }
                }

                if (typeof window.Matter !== 'undefined') {
                    bootMatterDrop();
                } else {
                    // Self-heal via whitelisted CDN if local matter.min.js ever fails to load
                    var fallbackScript = document.createElement('script');
                    fallbackScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js';
                    fallbackScript.onload = function() {
                        if (typeof window.Matter !== 'undefined') bootMatterDrop();
                        else applyStaticPillFallback();
                    };
                    fallbackScript.onerror = applyStaticPillFallback;
                    document.head.appendChild(fallbackScript);
                }
            }
        })();
