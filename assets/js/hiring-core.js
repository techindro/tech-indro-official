let voiceEnabled = false;
        let cachedJivaCsrf = null;
        let currentJivaRefId = '';
        let currentJivaResumeText = '';

        async function getJivaCsrfToken() {
            if (cachedJivaCsrf) return cachedJivaCsrf;
            const res = await fetch('/api/csrf-token', { credentials: 'include' });
            const d = await res.json();
            cachedJivaCsrf = d && d.csrfToken ? d.csrfToken : '';
            return cachedJivaCsrf;
        }

        function jumpToUpload(e) {
            if (e) e.preventDefault();
            const dropzone = document.getElementById('resumeDropzone');
            if (dropzone) {
                dropzone.scrollIntoView({ behavior: 'smooth', block: 'center' });
                dropzone.classList.add('dragover');
                setTimeout(() => dropzone.classList.remove('dragover'), 1200);
            }
        }

        function jumpToInterview(e) {
            if (e) e.preventDefault();
            const decisionSection = document.getElementById('decisionResultsSection');
            const interviewSection = document.getElementById('interviewCard');

            if (!decisionSection || decisionSection.style.display === 'none' || getComputedStyle(decisionSection).display === 'none') {
                showToast('Please enter your name & upload/paste your real resume first to unlock live AI screening.', 'info');
                jumpToUpload();
            } else if (interviewSection) {
                interviewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        let activeJivaAudio = null;

        function stopActiveJivaVoice() {
            if (activeJivaAudio) {
                try {
                    activeJivaAudio.pause();
                    activeJivaAudio.currentTime = 0;
                } catch (e) {}
                activeJivaAudio = null;
            }
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        }

        function toggleVoiceOutput() {
            voiceEnabled = !voiceEnabled;
            const btn = document.getElementById('voiceToggleBtn');
            const lbl = document.getElementById('voiceStatusLabel');
            if (voiceEnabled) {
                btn.classList.add('active');
                lbl.textContent = 'Voice: ON';
                speakText("Namaste, I am JIYA. Voice output is enabled.");
            } else {
                btn.classList.remove('active');
                lbl.textContent = 'Voice: OFF';
                stopActiveJivaVoice();
            }
        }

        function speakWithIndianFemaleBrowserVoice(cleanText) {
            if (!('speechSynthesis' in window)) return;
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.lang = /[\u0900-\u097F]/.test(cleanText) ? 'hi-IN' : 'en-IN';
            utterance.rate = 0.98;
            utterance.pitch = 1.08;

            const pickVoice = () => {
                const voices = window.speechSynthesis.getVoices() || [];
                const indianFemaleHints = ['neerja', 'heera', 'swara', 'veena', 'priya', 'raveena', 'kavya', 'lekha', 'kalpana', 'aditi', 'kajal'];
                let chosen = voices.find(v => {
                    const lang = (v.lang || '').toLowerCase();
                    const name = (v.name || '').toLowerCase();
                    return (lang.includes('en-in') || lang.includes('hi-in')) && indianFemaleHints.some(h => name.includes(h));
                });
                if (!chosen) {
                    chosen = voices.find(v => (v.lang || '').toLowerCase().includes('en-in') && !/rishi|prabhat|madhur|male/i.test(v.name || ''));
                }
                if (!chosen) {
                    chosen = voices.find(v => (v.lang || '').toLowerCase().includes('hi-in') && !/madhur|prabhat|male/i.test(v.name || ''));
                }
                if (!chosen) {
                    const genericFemaleHints = ['aria', 'zira', 'samantha', 'victoria', 'female'];
                    chosen = voices.find(v => (v.lang || '').toLowerCase().startsWith('en') && genericFemaleHints.some(h => (v.name || '').toLowerCase().includes(h)));
                }
                if (chosen) utterance.voice = chosen;
                window.speechSynthesis.speak(utterance);
            };

            if ((window.speechSynthesis.getVoices() || []).length === 0) {
                window.speechSynthesis.onvoiceschanged = () => {
                    window.speechSynthesis.onvoiceschanged = null;
                    pickVoice();
                };
            }
            pickVoice();
        }

        async function speakText(text) {
            const cleanText = String(text || '').replace(/[*_`#]/g, '').trim();
            if (!voiceEnabled || !cleanText) return;
            stopActiveJivaVoice();

            try {
                const langCode = /[\u0900-\u097F]/.test(cleanText) ? 'hi' : 'en';
                const res = await fetch('/api/tts/sarvam', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        text: cleanText.slice(0, 1200),
                        language: langCode,
                        speaker: 'priya',
                        pace: 1.0
                    }),
                    signal: AbortSignal.timeout(10000)
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.audio && voiceEnabled) {
                        const audio = new Audio('data:audio/wav;base64,' + data.audio);
                        activeJivaAudio = audio;
                        await audio.play();
                        return;
                    }
                }
            } catch (e) {}

            if (voiceEnabled) {
                speakWithIndianFemaleBrowserVoice(cleanText);
            }
        }

        // Modern Toast Notification Utility
        function showToast(message, type = 'info') {
            let container = document.getElementById('toastContainer');
            if (!container) {
                container = document.createElement('div');
                container.id = 'toastContainer';
                container.className = 'toast-container';
                document.body.appendChild(container);
            }
            const toast = document.createElement('div');
            toast.className = `toast-notification ${type}`;
            const iconName = type === 'error' ? 'alert-circle' : (type === 'warn' ? 'alert-triangle' : (type === 'success' ? 'check-circle-2' : 'info'));
            const iconEl = document.createElement('i');
            iconEl.setAttribute('data-lucide', iconName);
            iconEl.style.cssText = 'width: 18px; height: 18px; flex-shrink: 0;';
            const spanEl = document.createElement('span');
            spanEl.textContent = String(message || '');
            toast.appendChild(iconEl);
            toast.appendChild(spanEl);
            container.appendChild(toast);
            if (window.lucide) lucide.createIcons();

            setTimeout(() => {
                toast.style.transition = 'all 0.3s ease';
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(10px)';
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }

        // Enterprise File Processor & Sanitizer
        function processCandidateFile(file) {
            if (!file) return;

            // 1. Max size: 10MB
            const MAX_SIZE = 10 * 1024 * 1024;
            if (file.size > MAX_SIZE) {
                showToast(`File size (${(file.size / (1024*1024)).toFixed(1)} MB) exceeds 10MB limit.`, 'error');
                return;
            }

            // 2. Extension check
            const allowed = ['.pdf', '.doc', '.docx', '.txt', '.rtf', '.md'];
            const ext = '.' + file.name.split('.').pop().toLowerCase();
            if (!allowed.includes(ext)) {
                showToast(`Unsupported format (${ext}). Please upload PDF, DOCX, or TXT.`, 'warn');
                return;
            }

            // 3. UI update
            const dropLabel = document.getElementById('dropzoneLabel');
            dropLabel.textContent = '';
            const checkIcon = document.createElement('i');
            checkIcon.setAttribute('data-lucide', 'file-check');
            checkIcon.style.cssText = 'width: 18px; height: 18px; color: #16a34a;';
            dropLabel.appendChild(checkIcon);
            dropLabel.appendChild(document.createTextNode(' Selected: ' + file.name));
            document.getElementById('dropzoneSub').textContent = `${(file.size / 1024).toFixed(1)} KB — Ready to evaluate`;
            if (window.lucide) lucide.createIcons();

            // Auto-detect candidate name from file name if input is default or empty
            const rawName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ').replace(/(resume|cv|biodata)/gi, '').trim();
            if (rawName && rawName.length > 2 && rawName.length < 35) {
                const titleCased = rawName.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
                const nameInput = document.getElementById('candidateName');
                if (nameInput && !nameInput.value.trim()) {
                    nameInput.value = titleCased;
                }
            }

            const reader = new FileReader();
            if (ext === '.txt' || ext === '.md' || file.type === 'text/plain' || file.type === 'text/markdown') {
                reader.onload = function(event) {
                    const res = typeof event.target.result === 'string' ? event.target.result.trim() : '';
                    document.getElementById('resumeText').value = res;
                    if (typeof window.refreshEightfoldIntelligence === 'function') window.refreshEightfoldIntelligence();
                    appendLog('FILE', `Loaded text file: ${file.name} (${(file.size / 1024).toFixed(1)} KB).`, 'log-accent');
                    showToast(`Loaded "${file.name}".`, 'success');
                };
                reader.readAsText(file);
            } else if (ext === '.pdf' || ext === '.docx') {
                const evalBtn = document.getElementById('triggerEvaluateBtn');
                const subEl = document.getElementById('dropzoneSub');
                const logFold = document.getElementById('efLogFold');
                if (logFold) logFold.open = true;
                window.__jivaParsingResume = true;
                if (evalBtn) evalBtn.disabled = true;
                if (subEl) subEl.textContent = `Reading text from ${file.name}...`;
                appendLog('FILE', `Extracting readable text from ${file.name}...`);

                reader.onload = async function(event) {
                    try {
                        const dataUrl = typeof event.target.result === 'string' ? event.target.result : '';
                        const base64 = dataUrl.includes(',') ? dataUrl.split(',').pop() : dataUrl;
                        const csrfToken = await getJivaCsrfToken();
                        const resp = await fetch('/api/jiva-hr/parse-resume', {
                            method: 'POST',
                            credentials: 'include',
                            headers: {
                                'Content-Type': 'application/json',
                                ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {})
                            },
                            body: JSON.stringify({ filename: file.name, base64 })
                        });
                        const data = await resp.json().catch(() => ({}));
                        if (!resp.ok || !data.success || !data.text) {
                            throw new Error(data.error || `Could not parse file (${resp.status}).`);
                        }
                        document.getElementById('resumeText').value = data.text;
                        if (subEl) subEl.textContent = `Extracted ${data.words} words from ${file.name}`;
                        appendLog('FILE', `Parsed ${file.name}: ${data.words} words (${data.chars} chars).`, 'log-success');
                        if (typeof window.refreshEightfoldIntelligence === 'function') window.refreshEightfoldIntelligence();
                        showToast(`Extracted ${data.words} words from "${file.name}". Ready to evaluate.`, 'success');
                    } catch (err) {
                        document.getElementById('resumeText').value = '';
                        if (subEl) subEl.textContent = err.message || 'Could not extract text — please paste resume text below.';
                        appendLog('ERROR', `Resume parse failed: ${err.message}`, 'log-accent');
                        showToast(err.message || 'Could not parse file. Please paste resume text below.', 'warn');
                        const ta = document.getElementById('resumeText');
                        if (ta) ta.focus();
                    } finally {
                        window.__jivaParsingResume = false;
                        if (evalBtn) evalBtn.disabled = false;
                    }
                };
                reader.onerror = function() {
                    window.__jivaParsingResume = false;
                    if (evalBtn) evalBtn.disabled = false;
                    showToast(`Could not read "${file.name}".`, 'error');
                };
                reader.readAsDataURL(file);
            } else {
                document.getElementById('dropzoneSub').textContent = 'Legacy .doc format is not supported — save as .pdf/.docx or paste text below.';
                appendLog('FILE', `Unsupported legacy format: ${file.name}.`, 'log-accent');
                showToast('Please save .doc as .pdf or .docx, or paste your resume text.', 'warn');
            }
        }

        function handleFileSelect(e) {
            const file = e.target.files && e.target.files[0];
            if (file) processCandidateFile(file);
        }

        // Initialize Drag and Drop Event Handlers
        function initDropzone() {
            const dropzone = document.getElementById('resumeDropzone');
            if (!dropzone) return;

            ['dragenter', 'dragover'].forEach(eventName => {
                dropzone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dropzone.classList.add('drag-active');
                }, false);
            });

            ['dragleave', 'dragend'].forEach(eventName => {
                dropzone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dropzone.classList.remove('drag-active');
                }, false);
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.remove('drag-active');
                const dt = e.dataTransfer;
                const file = dt.files && dt.files[0];
                if (file) {
                    processCandidateFile(file);
                }
            }, false);
        }

        function appendLog(tag, msg, extraClass = '') {
            const box = document.getElementById('terminalLogs');
            if (!box) return;
            const now = new Date();
            const timeStr = `[${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}.${Math.floor(now.getMilliseconds() / 100)}]`;
            
            const div = document.createElement('div');
            div.className = 'log-entry';
            const tSpan = document.createElement('span');
            tSpan.className = 'log-time';
            tSpan.textContent = timeStr;
            const tagSpan = document.createElement('span');
            tagSpan.className = 'log-tag';
            tagSpan.textContent = `[${tag}]`;
            const msgSpan = document.createElement('span');
            msgSpan.className = 'log-text' + (extraClass ? ' ' + extraClass : '');
            msgSpan.textContent = String(msg || '');
            div.appendChild(tSpan);
            div.appendChild(tagSpan);
            div.appendChild(msgSpan);
            box.appendChild(div);
            box.scrollTop = box.scrollHeight;
        }

        async function runAutonomousEvaluation() {
            const nameInput = document.getElementById('candidateName');
            const name = nameInput ? nameInput.value.trim() : '';
            const role = document.getElementById('targetRole').value;
            const exp = document.getElementById('experienceYears').value;
            const org = document.getElementById('currentOrg').value.trim();
            const github = document.getElementById('githubUrl').value.trim();
            const portfolio = document.getElementById('portfolioUrl').value.trim();
            const resumeText = document.getElementById('resumeText').value.trim();

            if (window.__jivaParsingResume) {
                showToast('Still reading your resume file — please wait a second.', 'info');
                return;
            }
            if (!name) {
                showToast('Please enter your full name before launching evaluation.', 'warn');
                if (nameInput) nameInput.focus();
                return;
            }
            if (!resumeText || resumeText.length < 30) {
                showToast('Please upload a readable resume or paste your real projects/skills (min 30 characters).', 'warn');
                return;
            }

            const btn = document.getElementById('triggerEvaluateBtn');
            const logFold = document.getElementById('efLogFold');
            if (logFold) logFold.open = true;
            btn.disabled = true;
            btn.innerHTML = `<i data-lucide="loader" style="width: 20px; height: 20px; animation: spin 1s linear infinite;"></i> Evaluating...`;
            document.getElementById('agentStateBadge').textContent = 'RUNNING';
            document.getElementById('agentStateBadge').style.color = '#D95300';
            if (window.lucide) lucide.createIcons();

            appendLog('INGEST', `Evaluating ${name} for ${role}...`);

            try {
                const csrfToken = await getJivaCsrfToken();
                const response = await fetch('/api/jiva-hr/evaluate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {})
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        candidateName: name,
                        targetRole: role,
                        experienceYears: exp,
                        currentCompanyOrCollege: org,
                        githubUrl: github,
                        portfolioUrl: portfolio,
                        resumeText
                    }),
                    signal: AbortSignal.timeout(20000)
                });

                const resData = await response.json().catch(() => ({}));
                if (!response.ok || !resData.success || !resData.data) {
                    throw new Error(resData.error || `Server error (${response.status})`);
                }

                const evalData = resData.data;
                currentJivaRefId = evalData.offerRefId || '';
                currentJivaResumeText = resumeText;
                if (currentJivaRefId) {
                    try { localStorage.setItem('lastJivaEvalRef', currentJivaRefId); } catch (e) {}
                }
                if (Array.isArray(evalData.reasoningSteps)) {
                    evalData.reasoningSteps.forEach(step => appendLog('PARSE', step));
                }
                appendLog('DECISION', `Autonomous Verdict: ${evalData.decision || 'REVIEWED'}!`, 'log-success');
                if (evalData.offerRefId) appendLog('REF', `Evaluation Reference: ${evalData.offerRefId}`);

                renderDecision(evalData);
                showToast(`Evaluation complete: ${evalData.decision || 'REVIEWED'}`, 'success');
                document.getElementById('agentStateBadge').textContent = 'DONE';

                if (evalData.jivaHrVerdict) {
                    speakText(evalData.jivaHrVerdict);
                }
            } catch (err) {
                console.error('[JIYA Client] Evaluation error:', err.message);
                appendLog('ERROR', `Evaluation failed: ${err.message}`, 'log-accent');
                document.getElementById('agentStateBadge').textContent = 'ERROR';
                showToast(err.message || 'Could not evaluate resume right now. Please try again.', 'error');
            } finally {
                btn.disabled = false;
                btn.innerHTML = `<i data-lucide="file-search" style="width: 20px; height: 20px;"></i> Evaluate Resume`;
                if (window.lucide) lucide.createIcons();
            }
        }

        function renderDecision(data) {
            const resultsSec = document.getElementById('decisionResultsSection');
            resultsSec.style.display = 'block';
            resultsSec.scrollIntoView({ behavior: 'smooth', block: 'start' });

            const banner = document.getElementById('decisionStatusBanner');
            const badge = document.getElementById('decisionBadgeText');
            const headline = document.getElementById('decisionHeadlineText');
            const sub = document.getElementById('decisionSubText');

            banner.className = 'decision-banner ' + (data.decision === 'UPSKILL_RECOMMENDED' ? 'upskill' : (data.decision === 'CONTINGENT_ACCEPTED' ? 'contingent' : 'accepted'));
            badge.textContent = `STATUS: ${data.decision || 'EVALUATED'}`;
            headline.textContent = data.decisionHeadline || 'Candidate Evaluation Completed';
            sub.textContent = `Score: ${data.atsScore !== undefined ? data.atsScore + '%' : '--'} • Role: ${data.allocatedRole || '--'}`;

            document.getElementById('verificationHash').textContent = data.credentialHash || '--';
            document.getElementById('atsScoreVal').textContent = data.atsScore !== undefined ? `${data.atsScore}%` : '--%';
            document.getElementById('techScoreVal').textContent = data.technicalDepthScore !== undefined ? `${data.technicalDepthScore}%` : '--%';
            document.getElementById('cultureScoreVal').textContent = data.cultureFitScore !== undefined ? `${data.cultureFitScore}%` : '--%';

            const ref = data.offerRefId || '--';
            document.getElementById('offerLetterRef').textContent = 'REF: ' + ref;
            document.getElementById('offerLetterDate').textContent = 'Date: ' + new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
            document.getElementById('offerCandidateName').textContent = data.candidateName || '--';
            document.getElementById('tableCandidateName').textContent = data.candidateName || '--';
            document.getElementById('tableAllocatedRole').textContent = data.allocatedRole || '--';
            document.getElementById('tableDepartment').textContent = data.department || '--';
            document.getElementById('tableCompensation').textContent = data.recommendedBracket || '--';
            document.getElementById('tableVerdict').textContent = data.jivaHrVerdict ? `"${data.jivaHrVerdict}"` : '--';

            const skillsWrap = document.getElementById('tableSkillsList');
            skillsWrap.innerHTML = '';
            const skills = Array.isArray(data.extractedSkills) ? data.extractedSkills : [];
            window.__efLatestExtractedSkills = skills;
            const matchSkillsInput = document.getElementById('jivaMatchSkills');
            if (matchSkillsInput && !matchSkillsInput.value.trim() && skills.length > 0) {
                matchSkillsInput.value = skills.join(', ');
                if (typeof window.loadJivaAgentJobs === 'function') window.loadJivaAgentJobs();
            }
            if (typeof window.refreshEightfoldIntelligence === 'function') {
                window.refreshEightfoldIntelligence();
            }
            if (skills.length === 0) {
                const span = document.createElement('span');
                span.className = 'skill-tag';
                span.textContent = 'No matched core stack tags yet';
                skillsWrap.appendChild(span);
            } else {
                skills.forEach(s => {
                    const span = document.createElement('span');
                    span.className = 'skill-tag';
                    span.textContent = s;
                    skillsWrap.appendChild(span);
                });
            }

            const waMsg = `Hello Tech Indro Team! I just completed my autonomous evaluation with JIYA AI HR.\nName: ${data.candidateName}\nRole: ${data.allocatedRole}\nATS Score: ${data.atsScore}%\nRef ID: ${ref}`;
            document.getElementById('waConnectBtn').href = `https://wa.me/917007896695?text=${encodeURIComponent(waMsg)}`;

            const qWrap = document.getElementById('screeningQuestionsContainer');
            qWrap.innerHTML = '';
            const questions = Array.isArray(data.screeningQuestions) ? data.screeningQuestions : [];

            questions.forEach((q, idx) => {
                const safeQ = String(q || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
                const encodedQ = encodeURIComponent(String(q || '')).replace(/'/g, '%27');
                const card = document.createElement('div');
                card.className = 'interview-q-card';
                card.innerHTML = `
                    <div class="interview-q-title">
                        <span style="background: #F26207; color: white; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700;">${idx + 1}</span>
                        <span>${safeQ}</span>
                    </div>
                    <div style="display: flex; gap: 8px; margin-top: 10px; align-items: center; flex-wrap: wrap;">
                        <input type="text" id="answerInput_${idx}" class="form-input" placeholder="Type or use microphone to speak your response..." style="font-size: 0.88rem; flex: 1; min-width: 220px;">
                        <button type="button" class="btn-mic" id="micBtn_${idx}" onclick="toggleSpeechRecording(${idx})" title="Dictate Answer via Voice">
                            <i data-lucide="mic" style="width: 15px; height: 15px;"></i>
                            <span id="micLabel_${idx}">Mic</span>
                        </button>
                        <button type="button" class="btn-action" style="background: #16a34a; color: white; padding: 9px 18px; font-size: 0.85rem;" onclick="submitInterviewAnswer(${idx}, '${encodedQ}')">
                            Submit Answer
                        </button>
                    </div>
                    <div id="feedbackBox_${idx}" style="margin-top: 8px; font-size: 0.82rem; display: none;"></div>
                `;
                qWrap.appendChild(card);
            });

            if (window.lucide) lucide.createIcons();
        }

        // Speech-to-Text Microphone Recording for Interview Questions
        let activeRecognition = null;
        let activeRecognitionIdx = null;

        function toggleSpeechRecording(idx) {
            const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRec) {
                showToast('Speech recognition not supported in this browser. Please type your response.', 'warn');
                return;
            }

            const micBtn = document.getElementById(`micBtn_${idx}`);
            const micLbl = document.getElementById(`micLabel_${idx}`);
            const input = document.getElementById(`answerInput_${idx}`);

            if (activeRecognition && activeRecognitionIdx === idx) {
                // Stop current recording
                activeRecognition.stop();
                return;
            }

            if (activeRecognition) {
                activeRecognition.stop();
            }

            try {
                const recognition = new SpeechRec();
                recognition.lang = 'en-IN';
                recognition.interimResults = true;
                recognition.continuous = false;

                recognition.onstart = function() {
                    activeRecognition = recognition;
                    activeRecognitionIdx = idx;
                    micBtn.classList.add('recording');
                    micLbl.textContent = 'Listening...';
                    showToast('Microphone active — Speak your answer clearly.', 'info');
                };

                recognition.onresult = function(event) {
                    let transcript = '';
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        transcript += event.results[i][0].transcript;
                    }
                    if (transcript) {
                        input.value = transcript;
                    }
                };

                recognition.onerror = function(event) {
                    console.warn('[Speech Recognition] Error:', event.error);
                    showToast(`Mic error: ${event.error}. You can type your answer below.`, 'warn');
                    cleanupMic();
                };

                recognition.onend = function() {
                    cleanupMic();
                };

                recognition.start();

                function cleanupMic() {
                    if (micBtn) micBtn.classList.remove('recording');
                    if (micLbl) micLbl.textContent = 'Mic';
                    activeRecognition = null;
                    activeRecognitionIdx = null;
                }

            } catch (e) {
                console.error('[Speech Recognition] Initialization failed:', e);
                showToast('Could not start microphone. Please check browser permissions.', 'error');
            }
        }

        async function submitInterviewAnswer(idx, encodedQ) {
            const input = document.getElementById(`answerInput_${idx}`);
            const feedback = document.getElementById(`feedbackBox_${idx}`);
            const answer = input ? input.value.trim() : '';
            const candidate = document.getElementById('candidateName').value.trim() || 'Candidate';

            if (!answer) {
                showToast('Please type or dictate an answer first!', 'warn');
                return;
            }

            feedback.style.display = 'block';
            feedback.innerHTML = `<span style="color: #D95300; display: inline-flex; align-items: center; gap: 6px;"><i data-lucide="loader-2" style="width: 14px; height: 14px; animation: spin 1s linear infinite;"></i> Checking answer...</span>`;
            if (window.lucide) lucide.createIcons();

            try {
                const csrfToken = await getJivaCsrfToken();
                const res = await fetch('/api/jiva-hr/interview', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {})
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        candidateName: candidate,
                        role: document.getElementById('targetRole')?.value || 'Software Engineer',
                        offerRefId: currentJivaRefId,
                        resumeText: currentJivaResumeText || document.getElementById('resumeText')?.value || '',
                        questionIndex: idx,
                        question: decodeURIComponent(encodedQ),
                        answer: answer
                    }),
                    signal: AbortSignal.timeout(12000)
                });
                const resJson = await res.json();
                if (!res.ok || !resJson.success || !resJson.evaluation) {
                    throw new Error(resJson.error || `Server error (${res.status})`);
                }
                const evalResult = resJson.evaluation;

                feedback.textContent = '';
                const okBox = document.createElement('div');
                okBox.style.cssText = 'background: #f0fdf4; border: 1px solid #bbf7d0; padding: 10px; border-radius: 8px; color: #166534; display: flex; align-items: flex-start; gap: 8px;';
                const okIcon = document.createElement('i');
                okIcon.setAttribute('data-lucide', 'check-circle-2');
                okIcon.style.cssText = 'width: 18px; height: 18px; color: #16a34a; flex-shrink: 0; margin-top: 2px;';
                const okText = document.createElement('div');
                const scoreStrong = document.createElement('strong');
                scoreStrong.textContent = `Score: ${evalResult.score}/100`;
                okText.appendChild(scoreStrong);
                okText.appendChild(document.createTextNode(' — ' + String(evalResult.feedback || '')));
                okBox.appendChild(okIcon);
                okBox.appendChild(okText);
                feedback.appendChild(okBox);
                appendLog('SCREENING', `Question ${idx + 1} scored ${evalResult.score}/100.`, 'log-success');
                if (window.lucide) lucide.createIcons();
                if (voiceEnabled) speakText(evalResult.feedback);
            } catch (err) {
                feedback.textContent = '';
                const errBox = document.createElement('div');
                errBox.style.cssText = 'background: #fef2f2; border: 1px solid #fecaca; padding: 10px; border-radius: 8px; color: #b91c1c; display: flex; align-items: flex-start; gap: 8px;';
                const errIcon = document.createElement('i');
                errIcon.setAttribute('data-lucide', 'alert-circle');
                errIcon.style.cssText = 'width: 18px; height: 18px; color: #dc2626; flex-shrink: 0; margin-top: 2px;';
                const errText = document.createElement('div');
                errText.textContent = `Could not evaluate answer right now (${err && err.message ? err.message : 'unknown error'}). Please try again.`;
                errBox.appendChild(errIcon);
                errBox.appendChild(errText);
                feedback.appendChild(errBox);
                if (window.lucide) lucide.createIcons();
            }
        }

        window.addEventListener('DOMContentLoaded', () => {
            if (window.lucide) lucide.createIcons();
            initDropzone();
            try {
                const raw = localStorage.getItem('techIndroUser') || localStorage.getItem('currentUser') || localStorage.getItem('user');
                const u = raw ? JSON.parse(raw) : null;
                if (u) {
                    if (u.name) document.getElementById('candidateName').value = u.name;
                    if (u.college) document.getElementById('currentOrg').value = u.college;
                    if (u.github) document.getElementById('githubUrl').value = u.github;
                    if (u.linkedin) document.getElementById('portfolioUrl').value = u.linkedin;
                }
            } catch (e) {}

            // Initialize Jiva Autonomous Career Agents Suite
            if (typeof window.loadJivaAgentJobs === 'function') window.loadJivaAgentJobs();
            if (typeof window.initJivaRoadmap === 'function') window.initJivaRoadmap();
        });

        // Jiva Autonomous Agents Controllers
        (function() {
            let jivaAgentCsrf = '';
            let jivaLatestDiagnosis = null;
            let jivaDbgLang = 'en';
            window.jivaRoadmapState = null;
            let jivaRmTrack = 'dual';
            let jivaRmDay = 1;

            function escH(str) {
                return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            }

            async function ensureJivaCsrf() {
                const m = document.cookie.match(/(^|;\s*)techIndroCsrf=([^;]+)/);
                if (m) return decodeURIComponent(m[2]);
                if (jivaAgentCsrf) return jivaAgentCsrf;
                try {
                    const r = await fetch('/api/csrf-token', { credentials: 'include' });
                    const d = await r.json();
                    jivaAgentCsrf = d.csrfToken || '';
                } catch (e) {}
                return jivaAgentCsrf;
            }

            window.switchJivaAgentTab = function(tabKey, btnEl) {
                document.querySelectorAll('.jiva-agent-tab').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.jiva-agent-panel').forEach(p => p.classList.remove('active'));
                if (btnEl) btnEl.classList.add('active');
                const panel = document.getElementById('jivaAgentPanel-' + tabKey);
                if (panel) panel.classList.add('active');
                if (tabKey === 'roadmap' && !window.jivaRoadmapState) window.generateJivaRoadmap();
            };

            window.__jivaJobsLimit = 6;

            window.resetJobsAndLoad = function() {
                window.__jivaJobsLimit = 6;
                window.loadJivaAgentJobs();
            };

            window.setMarketSearchChip = function(term) {
                const inp = document.getElementById('jivaJobsSearch');
                if (inp) inp.value = term || '';
                window.resetJobsAndLoad();
            };

            window.loadMoreJivaJobs = function() {
                window.__jivaJobsLimit = Math.min(30, (window.__jivaJobsLimit || 6) + 6);
                window.loadJivaAgentJobs();
            };

            window.loadJivaAgentJobs = async function() {
                const listEl = document.getElementById('jivaLiveJobsList');
                const metaEl = document.getElementById('jivaJobsCountMeta');
                const noticeEl = document.getElementById('jivaJobsNotice');
                const moreBtn = document.getElementById('jivaJobsLoadMore');
                const filterType = document.getElementById('jivaJobsFilterType')?.value || '';
                const filterLoc = (document.getElementById('jivaJobsLocation')?.value || '').trim();
                const searchTerm = (document.getElementById('jivaJobsSearch')?.value || '').trim();
                const reqLimit = window.__jivaJobsLimit || 6;
                if (!listEl) return;
                listEl.innerHTML = '<div style="font-size:0.82rem; color:#667085;">Loading live openings...</div>';
                try {
                    const params = new URLSearchParams({ page: '1', limit: String(reqLimit) });
                    if (filterType) params.set('type', filterType);
                    if (filterLoc) params.set('location', filterLoc);
                    if (searchTerm) params.set('search', searchTerm);
                    const res = await fetch('/api/jobs?' + params.toString());
                    const data = await res.json();
                    const jobs = data.jobs || [];
                    const total = Number(data.pagination && data.pagination.totalJobs) || jobs.length;
                    if (metaEl) metaEl.textContent = `${total} live role${total === 1 ? '' : 's'}`;
                    if (noticeEl) {
                        if (data.fallbackApplied && data.fallbackMessage) {
                            noticeEl.style.display = 'block';
                            noticeEl.textContent = data.fallbackMessage;
                        } else {
                            noticeEl.style.display = 'none';
                            noticeEl.textContent = '';
                        }
                    }
                    if (moreBtn) {
                        moreBtn.style.display = (jobs.length < total && reqLimit < 30 && !data.fallbackApplied) ? 'block' : 'none';
                    }
                    const skills = (document.getElementById('jivaMatchSkills')?.value || '').trim();
                    const projects = (document.getElementById('jivaMatchProjects')?.value || '').trim();
                    const hasProfileInput = Boolean(skills || projects);

                    let results = [];
                    if (hasProfileInput) {
                        const csrf = await ensureJivaCsrf();
                        results = await Promise.all(jobs.map(async (job) => {
                            try {
                                const mr = await fetch('/api/agents/job-match', {
                                    method: 'POST',
                                    credentials: 'include',
                                    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
                                    body: JSON.stringify({
                                        job,
                                        candidateProfile: {
                                            name: (document.getElementById('candidateName')?.value || '').trim(),
                                            skills,
                                            projects
                                        }
                                    })
                                });
                                const md = await mr.json();
                                return { job, match: (mr.ok && md && md.match) ? md.match : null };
                            } catch (err) {
                                return { job, match: null };
                            }
                        }));
                    } else {
                        results = jobs.map(job => ({ job, match: null }));
                    }

                    if (!results.length) {
                        listEl.innerHTML = '<div style="font-size:0.86rem; color:#64748b;">No openings matched this filter right now.</div>';
                        window.__efLatestMatchResults = [];
                        if (typeof window.refreshEightfoldIntelligence === 'function') window.refreshEightfoldIntelligence();
                        return;
                    }

                    listEl.innerHTML = results.map(({ job, match }) => {
                        const rawScore = (match && typeof match.matchScore === 'number') ? match.matchScore : null;
                        const score = rawScore !== null ? Math.max(0, Math.min(100, Math.round(rawScore))) : null;
                        const dash = score !== null ? (score * 1.1938).toFixed(1) : '0';
                        const ringColor = score === null ? '#CDD2DA' : (score >= 80 ? '#0F766E' : (score >= 65 ? '#F26207' : '#D97706'));
                        const scoreLabel = score !== null ? `${score}%` : '--';
                        const payload = encodeURIComponent(JSON.stringify({ job, match })).replace(/'/g, '%27');
                        const safeJobUrl = /^https?:\/\//i.test(String(job.url || '').trim()) ? String(job.url).trim() : '#';
                        const matchedPreview = (match && Array.isArray(match.matchedSkills)) ? match.matchedSkills.slice(0, 3) : [];
                        return `
                        <div style="background:#ffffff; border:1px solid #E4E7EC; border-radius:10px; padding:11px 12px;">
                            <div style="display:flex; align-items:center; gap:10px;">
                                <div class="ef-match-ring" title="${score !== null ? `Keyword match: ${score}%` : 'Add your skills to calculate match score'}">
                                    <svg viewBox="0 0 44 44">
                                        <circle cx="22" cy="22" r="19" fill="none" stroke="#E4E7EC" stroke-width="4"></circle>
                                        <circle cx="22" cy="22" r="19" fill="none" stroke="${ringColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${dash} 120"></circle>
                                    </svg>
                                    <span>${scoreLabel}</span>
                                </div>
                                <div style="flex:1; min-width:150px;">
                                    <div style="font-weight:700; color:#0E1525; font-size:0.84rem; line-height:1.25;">${escH(job.title)}</div>
                                    <div style="font-size:0.73rem; color:#667085;">${escH(job.company)} &middot; ${escH(job.salary || job.location || 'Remote / India')}</div>
                                    ${matchedPreview.length
                                        ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">${matchedPreview.map(s => `<span style="font-size:0.65rem;font-weight:600;background:#F0FDFA;color:#0F766E;border:1px solid #99F6E4;padding:1px 6px;border-radius:999px;">${escH(s)}</span>`).join('')}</div>`
                                        : (!hasProfileInput ? `<div style="font-size:0.69rem; color:#667085; margin-top:3px;">Add skills to score</div>` : '')}
                                </div>
                            </div>
                            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-top:9px; flex-wrap:wrap;">
                                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                                    <button type="button" onclick="window.openEfMatchDrawer('${payload}')" style="background:#FFF4EC; color:#C2410C; border:1px solid #FFD4B5; border-radius:7px; padding:5px 9px; font-size:0.72rem; font-weight:600; cursor:pointer; font-family:inherit;">Details &amp; What-If</button>
                                    <button type="button" onclick="window.saveJobToEfPipeline('${payload}')" style="background:#FFFFFF; color:#344054; border:1px solid #CDD2DA; border-radius:7px; padding:5px 9px; font-size:0.72rem; font-weight:600; cursor:pointer; font-family:inherit;">Save</button>
                                    ${match ? `<button type="button" onclick="window.showJivaPitch('${payload}')" style="background:#F7F8FA; color:#0E1525; border:1px solid #E4E7EC; border-radius:7px; padding:5px 9px; font-size:0.72rem; font-weight:600; cursor:pointer; font-family:inherit;">Drafts</button>` : ''}
                                </div>
                                <a href="${escH(safeJobUrl)}" target="_blank" rel="noopener noreferrer" style="background:#0E1525; color:#ffffff; text-decoration:none; border-radius:7px; padding:5px 11px; font-size:0.72rem; font-weight:600;">Apply</a>
                            </div>
                        </div>`;
                    }).join('');

                    window.__efLatestMatchResults = results;
                    if (typeof window.refreshEightfoldIntelligence === 'function') window.refreshEightfoldIntelligence();
                } catch (e) {
                    listEl.innerHTML = '<div style="font-size:0.86rem; color:#dc2626;">Could not load live openings right now.</div>';
                }
            };

            window.showJivaPitch = function(encoded) {
                const box = document.getElementById('jivaSelectedPitchBox');
                if (!box) return;
                let item;
                try { item = JSON.parse(decodeURIComponent(encoded)); } catch (e) { return; }
                const { job, match } = item || {};
                if (!match) return;
                const scoreTxt = typeof match.matchScore === 'number' ? `${Math.round(match.matchScore)}% keyword match` : 'Unscored';
                box.innerHTML = `
                    <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:14px; padding:12px;">
                        <div style="font-weight:800; color:#0f172a; font-size:0.88rem; margin-bottom:4px;">Drafts for ${escH(job.company)} (${escH(scoreTxt)})</div>
                        <div style="font-size:0.78rem; color:#475569; margin-bottom:8px;">${escH(match.reasoning || '')}</div>
                        <label style="font-size:0.72rem; font-weight:800; color:#475569;">COVER LETTER</label>
                        <textarea readonly style="width:100%; min-height:95px; border:1px solid #cbd5e1; border-radius:8px; padding:8px; font-size:0.8rem; font-family:inherit; margin-bottom:8px;">${escH(match.coverLetter || '')}</textarea>
                        <label style="font-size:0.72rem; font-weight:800; color:#475569;">REFERRAL NOTE</label>
                        <textarea readonly style="width:100%; min-height:62px; border:1px solid #cbd5e1; border-radius:8px; padding:8px; font-size:0.8rem; font-family:inherit;">${escH(match.referralPitch || '')}</textarea>
                    </div>
                `;
            };

            function renderJivaRoadmapUI() {
                const st = window.jivaRoadmapState;
                if (!st) return;
                const logEl = document.getElementById('jivaRmLogList');
                const tabsEl = document.getElementById('jivaRmDayTabs');
                const tasksEl = document.getElementById('jivaRmTasksList');
                const progEl = document.getElementById('jivaRmProgress');
                if (!logEl || !tabsEl || !tasksEl) return;

                logEl.innerHTML = (st.agentLog || []).map(l => `<li>${escH(l)}</li>`).join('');
                const total = st.tasks.length || 1;
                const done = st.tasks.filter(t => t.done).length;
                if (progEl) progEl.textContent = `${Math.round((done / total) * 100)}% Complete (${done}/${total})`;

                tabsEl.innerHTML = [1, 2, 3, 4, 5, 6, 7].map(d => {
                    const cnt = st.tasks.filter(t => Number(t.day) === d).length;
                    return `<button type="button" class="jiva-rm-day ${jivaRmDay === d ? 'active' : ''}" onclick="window.selectJivaRmDay(${d})">Day ${d} (${cnt})</button>`;
                }).join('');

                const dayTasks = st.tasks.filter(t => Number(t.day) === jivaRmDay);
                tasksEl.innerHTML = dayTasks.length ? dayTasks.map(t => `
                    <label class="jiva-rm-task ${t.done ? 'done' : ''}">
                        <input type="checkbox" ${t.done ? 'checked' : ''} onchange="window.toggleJivaRmTask('${escH(t.id)}')" style="margin-top:3px; width:16px; height:16px; accent-color:#ff6b35;">
                        <div style="flex:1; min-width:0;">
                            <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                                <span style="font-size:0.72rem; font-weight:800; color:#ea580c; text-transform:uppercase;">${escH(t.category)}</span>
                                <span style="font-size:0.72rem; color:#64748b; font-weight:700;">${t.minutes} min</span>
                                ${t.rebalancedFrom ? `<span style="font-size:0.66rem; background:#FFF4EC; color:#C2410C; border:1px solid #FFD4B5; padding:1px 6px; border-radius:999px; font-weight:600;">Moved from ${escH(t.rebalancedFrom)}</span>` : ''}
                            </div>
                            <div style="font-size:0.88rem; font-weight:700; color:#0f172a; ${t.done ? 'text-decoration:line-through;color:#64748b;' : ''}">${escH(t.title)}</div>
                        </div>
                    </label>
                `).join('') : '<div style="font-size:0.85rem; color:#64748b;">Tasks from this day were shifted forward cleanly.</div>';
            }

            window.selectJivaRmDay = function(d) { jivaRmDay = d; renderJivaRoadmapUI(); };
            window.toggleJivaRmTask = function(id) {
                if (!window.jivaRoadmapState) return;
                const t = window.jivaRoadmapState.tasks.find(x => x.id === id);
                if (t) t.done = !t.done;
                try { localStorage.setItem('tiAutonomousRoadmap', JSON.stringify(window.jivaRoadmapState)); } catch (e) {}
                renderJivaRoadmapUI();
            };

            window.selectJivaRoadmapTrack = function(track, btn) {
                jivaRmTrack = track;
                document.querySelectorAll('.jiva-rm-track').forEach(b => b.classList.remove('active'));
                if (btn) btn.classList.add('active');
                window.generateJivaRoadmap();
            };

            window.generateJivaRoadmap = async function() {
                const dailyHours = Number(document.getElementById('jivaRmHours')?.value || 4);
                try {
                    const csrf = await ensureJivaCsrf();
                    const res = await fetch('/api/agents/roadmap', {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
                        body: JSON.stringify({ track: jivaRmTrack, dailyHours })
                    });
                    const data = await res.json();
                    if (data.success && data.roadmap) {
                        window.jivaRoadmapState = data.roadmap;
                        jivaRmDay = 1;
                        try { localStorage.setItem('tiAutonomousRoadmap', JSON.stringify(window.jivaRoadmapState)); } catch (e) {}
                        renderJivaRoadmapUI();
                    }
                } catch (e) {}
            };

            window.rebalanceJivaMissedDay = async function() {
                const dailyHours = Number(document.getElementById('jivaRmHours')?.value || 4);
                const missedDay = Math.min(6, jivaRmDay);
                try {
                    const csrf = await ensureJivaCsrf();
                    const res = await fetch('/api/agents/roadmap/rebalance', {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
                        body: JSON.stringify({
                            track: jivaRmTrack,
                            dailyHours,
                            missedDay,
                            tasks: window.jivaRoadmapState ? window.jivaRoadmapState.tasks : []
                        })
                    });
                    const data = await res.json();
                    if (data.success && data.roadmap) {
                        window.jivaRoadmapState = data.roadmap;
                        jivaRmDay = Math.min(7, missedDay + 1);
                        try { localStorage.setItem('tiAutonomousRoadmap', JSON.stringify(window.jivaRoadmapState)); } catch (e) {}
                        renderJivaRoadmapUI();
                    }
                } catch (e) {}
            };

            window.initJivaRoadmap = function() {
                try {
                    const raw = localStorage.getItem('tiAutonomousRoadmap');
                    if (raw) {
                        window.jivaRoadmapState = JSON.parse(raw);
                        jivaRmTrack = window.jivaRoadmapState.track || 'dual';
                        document.querySelectorAll('.jiva-rm-track').forEach(b => {
                            b.classList.toggle('active', b.dataset.jivaTrack === jivaRmTrack);
                        });
                        renderJivaRoadmapUI();
                        return;
                    }
                } catch (e) {}
                window.generateJivaRoadmap();
            };

            window.setJivaDbgLang = function(lang) {
                jivaDbgLang = lang === 'hi' ? 'hi' : 'en';
                const en = document.getElementById('jivaDbgEnBtn');
                const hi = document.getElementById('jivaDbgHiBtn');
                if (en && hi) {
                    en.style.background = jivaDbgLang === 'en' ? '#ffffff' : 'transparent';
                    hi.style.background = jivaDbgLang === 'hi' ? '#ffffff' : 'transparent';
                }
                if (jivaLatestDiagnosis) renderJivaDbgResult(jivaLatestDiagnosis);
            };

            function renderJivaDbgResult(d) {
                const box = document.getElementById('jivaDebuggerResultBody');
                if (!box || !d) return;
                const isClean = d.status === 'clean_optimized';
                const msg = jivaDbgLang === 'hi' ? d.explanationHi : d.explanationEn;
                const nextP = d.nextAdaptiveProblem || {};
                box.innerHTML = `
                    <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:8px;">
                        <span style="padding:3px 10px; border-radius:999px; font-size:0.74rem; font-weight:800; background:${isClean ? '#dcfce7' : '#fee2e2'}; color:${isClean ? '#166534' : '#991b1b'};">${escH(d.bugType)}</span>
                        ${d.failingLine > 0 ? `<span style="padding:3px 10px; border-radius:999px; font-size:0.74rem; font-weight:800; background:#ffedd5; color:#9a3412;">Failing Line ${d.failingLine}</span>` : ''}
                    </div>
                    ${d.failingCode ? `<pre style="background:#0f172a; color:#fca5a5; border-left:3px solid #ef4444; padding:8px 10px; border-radius:8px; font-size:0.8rem; margin:0 0 8px; overflow-x:auto;">${d.failingLine}: ${escH(d.failingCode)}</pre>` : ''}
                    <p style="margin:0 0 10px; color:#1e293b;">${escH(msg)}</p>
                    ${!isClean && d.fixedCode ? `<button type="button" onclick="window.applyJivaDbgFix()" style="background:#059669; color:#ffffff; border:none; border-radius:8px; padding:7px 12px; font-size:0.8rem; font-weight:700; cursor:pointer; margin-bottom:10px;">Apply Auto-Fix</button>` : ''}
                    ${nextP.title ? `
                        <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; padding:10px 12px;">
                            <div style="font-size:0.72rem; font-weight:800; color:#ea580c; text-transform:uppercase;">Next Adaptive Problem (${escH(nextP.difficulty)})</div>
                            <div style="font-weight:800; color:#0f172a; margin:2px 0;">${escH(nextP.title)}</div>
                            <div style="font-size:0.82rem; color:#475569;">${escH(nextP.prompt)}</div>
                        </div>
                    ` : ''}
                `;
            }

            window.applyJivaDbgFix = function() {
                const area = document.getElementById('jivaDebugCodeInput');
                if (area && jivaLatestDiagnosis?.fixedCode) {
                    area.value = jivaLatestDiagnosis.fixedCode;
                    window.runJivaDebuggerAgent();
                }
            };

            window.runJivaDebuggerAgent = async function() {
                const code = document.getElementById('jivaDebugCodeInput')?.value || '';
                const box = document.getElementById('jivaDebuggerResultBody');
                if (!box) return;
                box.innerHTML = '<div style="color:#64748b; font-weight:600;">Debugger Agent scanning code...</div>';
                try {
                    const csrf = await ensureJivaCsrf();
                    const res = await fetch('/api/agents/debug-code', {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
                        body: JSON.stringify({ language: 'python', code, terminalOutput: '' })
                    });
                    const data = await res.json();
                    if (data.success && data.diagnosis) {
                        jivaLatestDiagnosis = data.diagnosis;
                        renderJivaDbgResult(jivaLatestDiagnosis);
                    }
                } catch (e) {
                    box.innerHTML = '<div style="color:#dc2626;">Could not analyze code right now.</div>';
                }
            };
        })();
