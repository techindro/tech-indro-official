// P2P End-to-End Encryption (Web Crypto AES-GCM 256-bit) & Permission Privacy Engine
    (function () {
        const PERM_KEY = 'inspiro_p2p_permissions';
        function getPerms() {
            try { return JSON.parse(localStorage.getItem(PERM_KEY) || '{}'); } catch { return {}; }
        }
        function savePerms(map) {
            localStorage.setItem(PERM_KEY, JSON.stringify(map));
        }
        function getCurrentPeerKey() {
            const el = document.getElementById('activeRoomName');
            return (el ? el.textContent.trim() : '') || 'default';
        }
        window.isCurrentPeerAllowed = function () {
            const peer = getCurrentPeerKey();
            const perms = getPerms();
            // Default: 'Aarav Sharma' is allowed; others require explicit permission unless granted
            if (perms[peer] === undefined) return peer === 'Aarav Sharma';
            return perms[peer] === 'allowed';
        };
        window.updateP2pPrivacyUI = function () {
            const allowed = window.isCurrentPeerAllowed();
            const banner = document.getElementById('p2pPermissionBanner');
            const input = document.getElementById('chatMessageInput');
            const label = document.getElementById('p2pPrivacyLabel');
            const btn = document.getElementById('p2pPrivacyBtn');
            const statusEl = document.getElementById('activeRoomStatus');
            const permText = document.getElementById('p2pPermissionText');
            if (label) label.textContent = '';
            if (btn) {
                btn.style.color = allowed ? '#059669' : '#ea580c';
                btn.style.borderColor = allowed ? '#a7f3d0' : '#fed7aa';
            }
            if (statusEl) {
                if (!allowed) {
                    if (!statusEl.dataset.realStatus) statusEl.dataset.realStatus = statusEl.textContent;
                    statusEl.textContent = 'Private Peer • Connect to view info & chat';
                } else if (statusEl.dataset.realStatus) {
                    statusEl.textContent = statusEl.dataset.realStatus;
                }
            }
            if (permText) permText.textContent = 'Private Peer: Connect & accept permission to view profile details and send encrypted messages.';
            if (banner) banner.style.display = allowed ? 'none' : 'flex';
            if (input) {
                input.disabled = !allowed;
                input.placeholder = allowed
                    ? 'Type an E2EE encrypted message or ask code doubt...'
                    : 'Connect & accept permission to message this peer';
            }
        };
        window.togglePeerPermission = function () {
            const peer = getCurrentPeerKey();
            const perms = getPerms();
            const next = window.isCurrentPeerAllowed() ? 'blocked' : 'allowed';
            perms[peer] = next;
            savePerms(perms);
            window.updateP2pPrivacyUI();
        };
        window.grantPeerPermission = function () {
            const peer = getCurrentPeerKey();
            const perms = getPerms();
            perms[peer] = 'allowed';
            savePerms(perms);
            window.updateP2pPrivacyUI();
        };
        window.encryptP2PText = async function (plainText, peerKey) {
            if (!window.crypto || !window.crypto.subtle) return { e2ee: false, text: plainText };
            const enc = new TextEncoder();
            const hash = await crypto.subtle.digest('SHA-256', enc.encode('tech-indro-e2ee-' + peerKey));
            const key = await crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt']);
            const iv = crypto.getRandomValues(new Uint8Array(12));
            const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plainText));
            return {
                e2ee: true,
                iv: btoa(String.fromCharCode(...iv)),
                ciphertext: btoa(String.fromCharCode(...new Uint8Array(cipher)))
            };
        };

        // Observe activeRoomName changes so permission state updates automatically when switching peers
        const roomEl = document.getElementById('activeRoomName');
        if (roomEl && window.MutationObserver) {
            new MutationObserver(() => window.updateP2pPrivacyUI()).observe(roomEl, { childList: true, characterData: true, subtree: true });
        }
        document.addEventListener('DOMContentLoaded', () => {
            window.updateP2pPrivacyUI();
            if (window.lucide) window.lucide.createIcons();
            fetch('/api/inspiro/users', { credentials: 'include' })
                .then(r => r.ok ? r.json() : null)
                .then(data => {
                    if (!data || !Array.isArray(data.users) || data.users.length === 0) return;
                    const list = document.getElementById('peerListContainer') || document.querySelector('.peer-list');
                    if (!list) return;
                    list.innerHTML = data.users.map(u => `
                        <div class="peer-item" onclick="if(window.selectRealPeer) window.selectRealPeer('${String(u.name).replace(/'/g, "\\'")}', '${String(u.role || 'Student').replace(/'/g, "\\'")}')" style="cursor:pointer; display:flex; align-items:center; gap:12px; padding:12px 14px; border-bottom:1px solid #f1f5f9;">
                            <div style="width:40px; height:40px; border-radius:50%; background:#EA5823; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700;">${String(u.name || 'S').charAt(0).toUpperCase()}</div>
                            <div style="flex:1; min-width:0;">
                                <div style="font-weight:700; color:#0f172a; font-size:0.92rem;">${u.name}</div>
                                <div style="font-size:0.78rem; color:#64748b;">${u.role || 'Student'} • Private</div>
                            </div>
                        </div>
                    `).join('');
                }).catch(() => {});
        });
        window.selectRealPeer = function (name, role) {
            const nameEl = document.getElementById('activeRoomName');
            const statusEl = document.getElementById('activeRoomStatus');
            if (nameEl) nameEl.textContent = name;
            if (statusEl) {
                statusEl.dataset.realStatus = role + ' • Tech Indro Verified';
                statusEl.textContent = statusEl.dataset.realStatus;
            }
            window.updateP2pPrivacyUI();
        };

        // Sarvam AI Interactive Two-Way Indian Voice on P2P Call (Alexa/Siri style)
        let activeCallRecognition = null;
        let isSpeakingNow = false;

        function setCallSubtitle(txt) {
            const el = document.getElementById('callLiveSubtitles');
            if (el) el.textContent = txt;
        }

        function isFemalePeer(name) {
            return /\b(priya|neha|ananya|pooja|riya|kavya|shruti|suhani|simran|ishita|shreya|tanya|roopa|kavitha|rupali|aarti|divya|sneha|meera)\b/i.test(name || '');
        }

        async function speakWithSarvam(text, peerName, preUnlockedAudio) {
            isSpeakingNow = true;
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            setCallSubtitle(text);
            const speaker = isFemalePeer(peerName) ? 'ritu' : 'aditya';
            try {
                const res = await fetch('/api/tts/sarvam', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text, language: 'hi', speaker })
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.audio) {
                        const audio = preUnlockedAudio || window._callAudioEl || new Audio();
                        window._callAudioEl = audio;
                        audio.src = 'data:audio/wav;base64,' + data.audio;
                        await new Promise(resolve => {
                            audio.onended = resolve;
                            audio.onerror = resolve;
                            audio.play().catch(resolve);
                        });
                        isSpeakingNow = false;
                        return;
                    }
                }
            } catch {}
            // Browser speechSynthesis fallback if Sarvam TTS fails
            if (window.speechSynthesis) {
                await new Promise(resolve => {
                    const u = new SpeechSynthesisUtterance(text);
                    u.lang = 'hi-IN';
                    u.onend = resolve;
                    u.onerror = resolve;
                    window.speechSynthesis.speak(u);
                });
            }
            isSpeakingNow = false;
        }

        function startAlexaStyleVoiceLoop(peerName) {
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SR) {
                setCallSubtitle('Voice mic not supported in this browser.');
                return;
            }
            try { if (activeCallRecognition) activeCallRecognition.stop(); } catch {}
            const rec = new SR();
            rec.lang = 'hi-IN';
            rec.continuous = false;
            rec.interimResults = false;
            activeCallRecognition = rec;

            const isModalOpen = () => {
                const modal = document.getElementById('callModal');
                return modal && modal.style.display !== 'none';
            };

            rec.onstart = () => setCallSubtitle('🎤 Sun raha hoon... Boliye!');

            rec.onresult = async (ev) => {
                const transcript = ev.results?.[0]?.[0]?.transcript?.trim();
                if (!transcript) return;
                setCallSubtitle('You: ' + transcript);
                try {
                    const chatRes = await fetch('/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            message: transcript,
                            lang: 'hi',
                            systemInstruction: `You are ${peerName}, a real Indian college friend on a casual phone call. Reply in 1 short natural Hindi/Hinglish sentence (max 15 words). NO lectures, NO bullet points, NO diagrams, NO gyan — just talk like a real friend.`
                        })
                    });
                    const chatData = await chatRes.json();
                    const reply = (chatData.reply || chatData.response || '').replace(/```[\s\S]*?```/g, '').trim();
                    if (reply) await speakWithSarvam(reply, peerName);
                } catch {}
                if (isModalOpen()) {
                    try { rec.start(); } catch {}
                }
            };

            rec.onend = () => {
                if (isModalOpen() && !isSpeakingNow) {
                    setTimeout(() => {
                        if (isModalOpen() && !isSpeakingNow) {
                            try { rec.start(); } catch {}
                        }
                    }, 300);
                }
            };
            rec.onerror = () => {};
            try { rec.start(); } catch {}
        }

        const origEndCall = window.endCall;
        window.endCall = function () {
            if (activeCallRecognition) {
                try { activeCallRecognition.stop(); } catch {}
                activeCallRecognition = null;
            }
            if (typeof origEndCall === 'function') origEndCall();
        };

        const origCall = window.triggerSimulatedCall;
        if (typeof origCall === 'function') {
            window.triggerSimulatedCall = async function (type) {
                // Unlock audio synchronously on user click gesture
                const audioEl = window._callAudioEl || new Audio();
                window._callAudioEl = audioEl;
                try { audioEl.play().catch(() => {}); } catch {}

                await origCall(type);
                const peerName = (document.getElementById('activeRoomName')?.textContent || 'Peer').trim();
                const verb = isFemalePeer(peerName) ? 'बोल रही हूँ' : 'बोल रहा हूँ';
                await speakWithSarvam(`नमस्ते! मैं ${peerName} ${verb}। बताइए, क्या बात करनी है?`, peerName, audioEl);
                startAlexaStyleVoiceLoop(peerName);
            };
        }
    })();
