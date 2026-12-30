// Preset Developer Avatars
        const PRESET_AVATARS = [
            { id: "av_1", label: "Aarav (AI Fellow)", url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80" },
            { id: "av_2", label: "Priya (FDE Lead)", url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80" },
            { id: "av_3", label: "Rohan (Data Engineer)", url: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80" },
            { id: "av_4", label: "Bittu (Coding Champ)", url: "assets/bittu-character.jpg" },
            { id: "av_5", label: "Neha (Analytics)", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80" },
            { id: "av_6", label: "Hawa Singh (Cyber Sec)", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80" },
            { id: "av_7", label: "Aisha (Full Stack)", url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80" },
            { id: "av_8", label: "Dev (Systems Dev)", url: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80" }
        ];

        // Popular Skills for Quick Toggle
        const POPULAR_SKILLS = [
            "Python", "FastAPI", "Docker", "Kubernetes", "PySpark", 
            "Kafka", "React", "Node.js", "AWS", "Go", 
            "Machine Learning", "SQL", "TypeScript", "LangChain"
        ];

        // Global State
        let currentMode = 'feed'; // 'feed' | 'chat'
        let currentFeedCategory = 'all';
        let allPeers = [];
        let allPosts = [];
        let activePeer = null;

        let myProfile = {
            id: "me",
            name: "",
            role: "",
            college: "",
            program: "Forward Deployed Engineer (FDE)",
            avatar: "assets/bittu-character.jpg",
            bio: "",
            skills: [],
            github: "",
            linkedin: "",
            statusBadge: ""
        };

        let tempSelectedAvatar = myProfile.avatar;

        document.addEventListener("DOMContentLoaded", async () => {
            if (window.lucide) lucide.createIcons();
            
            // 1. Sync user profile from local storage or server
            initUserProfile();

            // 2. Load feed & peers
            await fetchFeedPosts();
            await fetchPeers();
            renderStories();

            // 3. Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                const dropdown = document.getElementById('profileDropdownMenu');
                const chip = document.getElementById('userIdentityChip');
                if (dropdown && dropdown.classList.contains('show') && !dropdown.contains(e.target) && !chip.contains(e.target)) {
                    closeProfileDropdown();
                }
            });

            // 4. Auto-check URL query for peer chat
            const urlParams = new URLSearchParams(window.location.search);
            const targetPeer = urlParams.get('chat');
            if (targetPeer) {
                switchInspiroMode('chat');
                selectPeerById(targetPeer);
            }
        });

        // Initialize User Profile
        async function initUserProfile() {
            try {
                // Check Inspiro local profile
                const savedInspiro = localStorage.getItem('techIndroInspiroProfile');
                if (savedInspiro) {
                    const parsed = JSON.parse(savedInspiro);
                    myProfile = { ...myProfile, ...parsed };
                } else {
                    // Check general logged-in user
                    const generalUser = JSON.parse(localStorage.getItem('techIndroUser') || 'null');
                    if (generalUser) {
                        if (generalUser.name) myProfile.name = generalUser.name;
                        if (generalUser.avatar || generalUser.photo) myProfile.avatar = generalUser.avatar || generalUser.photo;
                        if (generalUser.college) myProfile.college = generalUser.college;
                        if (generalUser.headline || generalUser.bio) myProfile.bio = generalUser.headline || generalUser.bio;
                        if (generalUser.skills) myProfile.skills = Array.isArray(generalUser.skills) ? generalUser.skills : generalUser.skills.split(',').map(s=>s.trim());
                    }
                }

                // Check server profile
                try {
                    const res = await fetch('/api/inspiro/profile');
                    if (res.ok) {
                        const data = await res.json();
                        if (data.profile) {
                            myProfile = { ...myProfile, ...data.profile };
                        }
                    }
                } catch(e) {}

            } catch (e) {
                console.warn("Using default student profile:", e);
            }

            tempSelectedAvatar = myProfile.avatar;
            updateMyProfileUI();
        }

        // Update all UI components representing the active user
        function updateMyProfileUI() {
            // Navbar
            const navAvatar = document.getElementById('myAvatarImg');
            const navName = document.getElementById('myProfileName');
            if (navAvatar) navAvatar.src = myProfile.avatar || 'assets/bittu-character.jpg';
            if (navName) navName.innerText = (myProfile.name || 'Student').split(' ')[0];

            // Navbar Dropdown
            const dropAvatar = document.getElementById('dropdownAvatarImg');
            const dropName = document.getElementById('dropdownUserName');
            const dropRole = document.getElementById('dropdownUserRole');
            const dropBadge = document.getElementById('dropdownUserBadge');
            if (dropAvatar) dropAvatar.src = myProfile.avatar;
            if (dropName) dropName.innerText = myProfile.name;
            if (dropRole) dropRole.innerText = myProfile.role || myProfile.program;
            if (dropBadge) {
                dropBadge.innerHTML = `<i data-lucide="shield-check" style="width: 13px; height: 13px; color: #22c55e;"></i> <span>${escapeHtml(myProfile.statusBadge || "Active Student")}</span>`;
            }

            // Composer avatar
            const compAvatar = document.getElementById('composerAvatarImg');
            if (compAvatar) compAvatar.src = myProfile.avatar;

            // Composer placeholder
            const postInput = document.getElementById('postContentInput');
            if (postInput) {
                postInput.placeholder = `Share a project launch, code snippet, or ask a doubt as ${myProfile.name.split(' ')[0]}...`;
            }

            if (window.lucide) lucide.createIcons();
        }

        // Toggle Profile Dropdown
        function toggleProfileDropdown(e) {
            e.stopPropagation();
            const menu = document.getElementById('profileDropdownMenu');
            const chevron = document.getElementById('profileChevron');
            if (!menu) return;

            const isOpen = menu.classList.contains('show');
            if (isOpen) {
                closeProfileDropdown();
            } else {
                menu.classList.add('show');
                if (chevron) chevron.style.transform = 'rotate(180deg)';
            }
        }

        function closeProfileDropdown() {
            const menu = document.getElementById('profileDropdownMenu');
            const chevron = document.getElementById('profileChevron');
            if (menu) menu.classList.remove('show');
            if (chevron) chevron.style.transform = 'rotate(0deg)';
        }

        // ======================================================================
        // PROFILE EDIT MODAL LOGIC
        // ======================================================================
        function openProfileEditModal() {
            const modal = document.getElementById('profileEditModal');
            if (!modal) return;

            tempSelectedAvatar = myProfile.avatar;

            // Populate form values
            document.getElementById('editNameInput').value = myProfile.name || '';
            document.getElementById('editRoleInput').value = myProfile.role || '';
            document.getElementById('editCollegeInput').value = myProfile.college || '';
            document.getElementById('editProgramSelect').value = myProfile.program || 'Forward Deployed Engineer (FDE)';
            document.getElementById('editStatusBadgeInput').value = myProfile.statusBadge || 'Available for Collaboration';
            document.getElementById('editBioInput').value = myProfile.bio || '';
            document.getElementById('editSkillsInput').value = Array.isArray(myProfile.skills) ? myProfile.skills.join(', ') : (myProfile.skills || '');
            document.getElementById('editGithubInput').value = myProfile.github || '';
            document.getElementById('editLinkedinInput').value = myProfile.linkedin || '';
            document.getElementById('customAvatarUrlInput').value = '';

            // Render presets & skill pills
            renderAvatarPresets();
            renderSkillsPills();

            // Update live card preview
            updateLivePreview();

            modal.classList.add('show');
            if (window.lucide) lucide.createIcons();
        }

        function closeProfileEditModal() {
            const modal = document.getElementById('profileEditModal');
            if (modal) modal.classList.remove('show');
        }

        function renderAvatarPresets() {
            const grid = document.getElementById('avatarPresetsGrid');
            if (!grid) return;

            grid.innerHTML = PRESET_AVATARS.map(preset => {
                const isSelected = tempSelectedAvatar === preset.url;
                return `
                    <button type="button" class="avatar-preset-btn ${isSelected ? 'active' : ''}" onclick="selectPresetAvatar('${preset.url}')" title="${preset.label}">
                        <img src="${preset.url}" alt="${preset.label}">
                    </button>
                `;
            }).join('');
        }

        function selectPresetAvatar(url) {
            tempSelectedAvatar = url;
            renderAvatarPresets();
            updateLivePreview();
        }

        function handleAvatarFileUpload(e) {
            const file = e.target.files && e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(evt) {
                tempSelectedAvatar = evt.target.result;
                renderAvatarPresets();
                updateLivePreview();
                showToast("Photo uploaded successfully!");
            };
            reader.readAsDataURL(file);
        }

        function applyCustomAvatarUrl(url) {
            if (url && url.trim().startsWith('http')) {
                tempSelectedAvatar = url.trim();
                renderAvatarPresets();
                updateLivePreview();
            }
        }

        function renderSkillsPills() {
            const container = document.getElementById('skillsQuickPills');
            if (!container) return;

            const currentSkillsStr = document.getElementById('editSkillsInput').value;
            const currentList = currentSkillsStr.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

            container.innerHTML = POPULAR_SKILLS.map(skill => {
                const isSelected = currentList.includes(skill.toLowerCase());
                return `
                    <button type="button" class="skill-select-chip ${isSelected ? 'selected' : ''}" onclick="toggleSkillPill('${skill}')">
                        ${skill}
                    </button>
                `;
            }).join('');
        }

        function updateSkillsPillsActive() {
            renderSkillsPills();
        }

        function toggleSkillPill(skill) {
            const input = document.getElementById('editSkillsInput');
            let list = input.value.split(',').map(s => s.trim()).filter(Boolean);
            const lowerList = list.map(s => s.toLowerCase());

            const idx = lowerList.indexOf(skill.toLowerCase());
            if (idx > -1) {
                list.splice(idx, 1);
            } else {
                list.push(skill);
            }

            input.value = list.join(', ');
            renderSkillsPills();
            updateLivePreview();
        }

        function updateLivePreview() {
            const name = document.getElementById('editNameInput').value.trim() || myProfile.name;
            const role = document.getElementById('editRoleInput').value.trim() || myProfile.role;
            const college = document.getElementById('editCollegeInput').value.trim() || myProfile.college;
            const program = document.getElementById('editProgramSelect').value || myProfile.program;
            const statusBadge = document.getElementById('editStatusBadgeInput').value.trim() || "Available for Collaboration";
            const bio = document.getElementById('editBioInput').value.trim() || myProfile.bio;
            const skillsStr = document.getElementById('editSkillsInput').value;
            const skillsArr = skillsStr.split(',').map(s => s.trim()).filter(Boolean);

            // Update preview elements
            document.getElementById('previewAvatarImg').src = tempSelectedAvatar;
            document.getElementById('previewName').innerText = name;
            document.getElementById('previewRole').innerText = role;
            document.getElementById('previewCollege').innerText = college;
            document.getElementById('previewProgramTag').innerText = program;
            document.getElementById('previewStatusBadge').innerText = statusBadge;
            document.getElementById('previewBio').innerText = bio;

            // Character counter for bio
            const charCount = document.getElementById('editBioInput').value.length;
            const counterEl = document.getElementById('bioCharCounter');
            if (counterEl) counterEl.innerText = `${charCount} / 240`;

            // Skills pills
            const skillsListEl = document.getElementById('previewSkillsList');
            if (skillsListEl) {
                skillsListEl.innerHTML = skillsArr.length > 0 
                    ? skillsArr.map(s => `<span class="preview-skill-tag">${s}</span>`).join('')
                    : `<span class="preview-skill-tag">Python</span><span class="preview-skill-tag">FastAPI</span>`;
            }
        }

        async function saveUserProfile() {
            const saveBtn = document.getElementById('saveProfileBtn');
            const name = document.getElementById('editNameInput').value.trim();
            const role = document.getElementById('editRoleInput').value.trim();
            const college = document.getElementById('editCollegeInput').value.trim();
            const program = document.getElementById('editProgramSelect').value;
            const statusBadge = document.getElementById('editStatusBadgeInput').value.trim();
            const bio = document.getElementById('editBioInput').value.trim();
            const skillsStr = document.getElementById('editSkillsInput').value;
            const skills = skillsStr.split(',').map(s => s.trim()).filter(Boolean);
            const github = document.getElementById('editGithubInput').value.trim();
            const linkedin = document.getElementById('editLinkedinInput').value.trim();

            if (!name) {
                alert("Please enter your full name.");
                document.getElementById('editNameInput').focus();
                return;
            }

            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.innerHTML = `<i data-lucide="loader" class="spin" style="width: 16px; height: 16px;"></i> Saving...`;
                if (window.lucide) lucide.createIcons();
            }

            // Update local state
            myProfile = {
                ...myProfile,
                name,
                role: role || "Student Developer",
                college: college || "Tech Indro Academy",
                program,
                avatar: tempSelectedAvatar,
                statusBadge: statusBadge || "Available for Collaboration",
                bio: bio || "Mastering modern software engineering with Tech Indro.",
                skills: skills.length ? skills : ["Python", "FastAPI", "Docker"],
                github,
                linkedin
            };

            // Save to localStorage
            try {
                localStorage.setItem('techIndroInspiroProfile', JSON.stringify(myProfile));
                
                // Sync with general techIndroUser
                const existingUser = JSON.parse(localStorage.getItem('techIndroUser') || '{}');
                localStorage.setItem('techIndroUser', JSON.stringify({
                    ...existingUser,
                    name: myProfile.name,
                    avatar: myProfile.avatar,
                    photo: myProfile.avatar,
                    role: myProfile.role,
                    college: myProfile.college,
                    bio: myProfile.bio,
                    skills: myProfile.skills
                }));
            } catch(e) {}

            // Send to server
            try {
                await fetch('/api/inspiro/profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(myProfile)
                });
            } catch(e) {
                console.warn("Saved profile locally:", e);
            }

            // Update UI across page
            updateMyProfileUI();
            
            // Re-render feed posts to reflect updated name and avatar on user's posts
            allPosts.forEach(p => {
                if (p.author && (p.author.isMe || p.author.peerId === 'me' || p.author.name === name)) {
                    p.author.name = myProfile.name;
                    p.author.avatar = myProfile.avatar;
                    p.author.role = myProfile.role;
                    p.author.college = myProfile.college;
                }
            });
            renderFeedPosts(allPosts);

            // Re-render stories
            renderStories();

            closeProfileEditModal();
            showToast("Profile updated successfully!");

            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = `<i data-lucide="check" style="width: 16px; height: 16px;"></i> Save Profile Changes`;
                if (window.lucide) lucide.createIcons();
            }
        }

        // ======================================================================
        // PUBLIC PROFILE VIEW MODAL LOGIC
        // ======================================================================
        function openProfileViewModal(peerOrId) {
            const modal = document.getElementById('profileViewModal');
            if (!modal) return;

            let target = null;
            let isMe = false;

            if (peerOrId === 'me' || peerOrId === myProfile.id || peerOrId === myProfile.name) {
                target = myProfile;
                isMe = true;
            } else {
                target = allPeers.find(p => p.id === peerOrId || p.name === peerOrId);
                if (!target) {
                    // Check in posts authors
                    const post = allPosts.find(p => p.author && (p.author.peerId === peerOrId || p.author.name === peerOrId));
                    if (post) {
                        target = {
                            id: post.author.peerId || 'peer_author',
                            name: post.author.name,
                            avatar: post.author.avatar,
                            role: post.author.role,
                            college: post.author.college || 'Tech Indro Campus',
                            program: post.tags && post.tags[0] ? post.tags[0].replace('#', '') : 'Engineering Fellow',
                            bio: `Active student developer at Tech Indro. Author of "${post.title}".`,
                            skills: post.tags || ['#SoftwareEngineering'],
                            status: 'online'
                        };
                    } else {
                        target = myProfile;
                        isMe = true;
                    }
                }
            }

            // Populate view modal elements
            document.getElementById('viewModalAvatar').src = target.avatar || myProfile.avatar;
            document.getElementById('viewModalName').innerText = target.name;
            document.getElementById('viewModalFirstName').innerText = target.name.split(' ')[0];
            document.getElementById('viewModalRole').innerText = target.role || 'Student Developer';
            document.getElementById('viewModalProgram').innerText = target.program || target.badge || 'Verified Student';
            document.getElementById('viewModalCollege').innerText = target.college || 'Tech Indro Academy';
            document.getElementById('viewModalBio').innerText = target.bio || 'Building cutting-edge tech projects with Tech Indro!';
            document.getElementById('viewModalStatus').innerHTML = isMe 
                ? `<i data-lucide="circle-dot" style="width: 12px; height: 12px; color: #22c55e;"></i> ${escapeHtml(target.statusBadge || 'Online')}` 
                : (target.status === 'online' ? `<i data-lucide="circle-dot" style="width: 12px; height: 12px; color: #22c55e;"></i> Online now` : `Last seen ${escapeHtml(target.lastSeen || 'recently')}`);

            // Action button (Edit if me, Chat + Voice + Video if peer)
            const btnWrap = document.getElementById('viewModalActionBtnWrap');
            if (isMe) {
                btnWrap.innerHTML = `
                    <button class="publish-btn" onclick="closeProfileViewModal(); openProfileEditModal();" style="padding: 8px 16px; font-size: 0.85rem;">
                        <i data-lucide="edit-3" style="width: 15px; height: 15px;"></i> Edit My Profile
                    </button>
                `;
            } else {
                btnWrap.innerHTML = `
                    <div style="display: flex; gap: 8px; align-items: center;">
                        <button class="publish-btn" onclick="closeProfileViewModal(); openDirectPeerChat('${target.id}');" style="background: var(--whatsapp-green); padding: 8px 14px; font-size: 0.85rem;">
                            <i data-lucide="message-square" style="width: 15px; height: 15px;"></i> Chat on P2P
                        </button>
                        <button class="tool-btn" onclick="closeProfileViewModal(); openDirectPeerChat('${target.id}'); triggerSimulatedCall('audio');" title="Voice Call" style="padding: 8px 12px; border-radius: 99px;">
                            <i data-lucide="phone" style="width: 15px; height: 15px;"></i>
                        </button>
                        <button class="tool-btn" onclick="closeProfileViewModal(); openDirectPeerChat('${target.id}'); triggerSimulatedCall('video');" title="Video Meeting" style="padding: 8px 12px; border-radius: 99px;">
                            <i data-lucide="video" style="width: 15px; height: 15px;"></i>
                        </button>
                    </div>
                `;
            }

            // Skills pills
            const skillsContainer = document.getElementById('viewModalSkills');
            const skillsArr = Array.isArray(target.skills) ? target.skills : (target.skills ? target.skills.split(',') : ['Python', 'Docker', 'Web']);
            skillsContainer.innerHTML = skillsArr.map(s => `<span class="preview-skill-tag">${s.trim ? s.trim() : s}</span>`).join('');

            // Social links
            const socialsContainer = document.getElementById('viewModalSocials');
            let socialHtml = '';
            if (target.github) {
                socialHtml += `<a href="${target.github}" target="_blank" rel="noopener" class="tool-btn" style="text-decoration: none;"><i data-lucide="github" style="width: 14px; height: 14px;"></i> GitHub</a>`;
            }
            if (target.linkedin) {
                socialHtml += `<a href="${target.linkedin}" target="_blank" rel="noopener" class="tool-btn" style="text-decoration: none;"><i data-lucide="linkedin" style="width: 14px; height: 14px;"></i> LinkedIn</a>`;
            }
            socialsContainer.innerHTML = socialHtml;

            // Render GitHub Activity Heatmap
            const contribCount = isMe ? 428 : (target.contributions || (Math.floor(Math.random() * 200) + 280));
            document.getElementById('viewModalContribCount').innerText = `${contribCount} contributions in the last year`;
            renderContributionHeatmap('viewModalHeatmapGrid', contribCount);

            // List recent posts by this author
            const postsListContainer = document.getElementById('viewModalPostsList');
            const authorPosts = allPosts.filter(p => (isMe && (p.author.isMe || p.author.peerId === 'me' || p.author.name === myProfile.name)) || (p.author && (p.author.peerId === target.id || p.author.name === target.name)));

            if (authorPosts.length === 0) {
                postsListContainer.innerHTML = `<div style="font-size: 0.82rem; color: var(--text-muted); padding: 8px 0;">No posts shared yet.</div>`;
            } else {
                postsListContainer.innerHTML = authorPosts.slice(0, 3).map(p => `
                    <div style="background: var(--bg); border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; font-size: 0.85rem;">
                        <div style="font-weight: 800; color: var(--text-main);">${p.title}</div>
                        <div style="color: var(--text-muted); font-size: 0.78rem; margin-top: 2px;">${p.timestamp} • ${p.likes} likes • ${p.commentsCount || 0} comments</div>
                    </div>
                `).join('');
            }

            modal.classList.add('show');
            if (window.lucide) lucide.createIcons();
        }

        function closeProfileViewModal() {
            const modal = document.getElementById('profileViewModal');
            if (modal) modal.classList.remove('show');
        }

        // Toast Notification System
        let toastTimeout = null;
        function showToast(msg) {
            const toast = document.getElementById('inspiroToast');
            const msgEl = document.getElementById('toastMsg');
            if (!toast || !msgEl) return;

            msgEl.innerText = msg;
            toast.classList.add('show');

            if (toastTimeout) clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => {
                toast.classList.remove('show');
            }, 3200);
        }

        // Mode Switcher
        function switchInspiroMode(mode) {
            currentMode = mode;
            const feedView = document.getElementById('feedView');
            const chatView = document.getElementById('chatView');
            const tabFeedBtn = document.getElementById('tabFeedBtn');
            const tabChatBtn = document.getElementById('tabChatBtn');

            if (mode === 'feed') {
                feedView.style.display = 'flex';
                chatView.style.display = 'none';
                tabFeedBtn.classList.add('active');
                tabChatBtn.classList.remove('active');
            } else {
                feedView.style.display = 'none';
                chatView.style.display = 'flex';
                tabFeedBtn.classList.remove('active');
                tabChatBtn.classList.add('active');

                // If no peer selected, auto-select first peer
                if (!activePeer && allPeers.length > 0) {
                    selectPeer(allPeers[0]);
                }
            }
            if (window.lucide) lucide.createIcons();
        }

        // Fetch Posts from Express API (with static fallback)
        async function fetchFeedPosts() {
            try {
                const res = await fetch('/api/inspiro/feed');
                if (res.ok) {
                    const data = await res.json();
                    allPosts = data.posts || [];
                }
            } catch(e) {
                console.warn("Using offline feed posts fallback");
            }

            renderFeedPosts(allPosts);
        }

        // Render Stories Row
        function renderStories() {
            const storiesRail = document.getElementById('storiesRail');
            if (!storiesRail) return;

            const stories = [
                { name: myProfile.name.split(' ')[0], avatar: myProfile.avatar, tag: "Your Story", isMe: true },
                { name: "Priya", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80", tag: "FDE VPC" },
                { name: "Rohan", avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80", tag: "Kafka" },
                { name: "Ananya", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80", tag: "PyTorch" },
                { name: "Arjun", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", tag: "SRE Cloud" },
                { name: "Bittu", avatar: "assets/bittu-character.jpg", tag: "Streak" }
            ];

            storiesRail.innerHTML = stories.map(s => `
                <div class="story-item" onclick="${s.isMe ? 'openAddStoryModal()' : `openStoryNotice('${s.name}')`}" title="${s.isMe ? 'Add to your 24h story reel' : s.name}">
                    <div class="story-avatar-ring" style="${s.isMe ? 'background: linear-gradient(135deg, #ff6b35, #6366f1);' : ''}">
                        <img src="${s.avatar}" alt="${s.name}" class="story-avatar-img">
                    </div>
                    <span class="story-label">${s.isMe ? '+ You' : s.name}</span>
                </div>
            `).join('');
        }

        function openStoryNotice(name) {
            const idx = STORIES_DATA.findIndex(s => s.name.toLowerCase().includes(name.toLowerCase()));
            openStoryViewer(idx >= 0 ? idx : 0);
        }

        // Render Feed Posts
        function renderFeedPosts(posts) {
            const container = document.getElementById('postsStreamContainer');
            if (!container) return;

            if (posts.length === 0) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 3rem 1rem; background: var(--surface); border: 1px dashed var(--border); border-radius: 16px;">
                        <i data-lucide="sparkles" style="width: 32px; height: 32px; color: var(--primary); margin: 0 auto 10px; display: block;"></i>
                        <h4 style="font-weight: 800; color: var(--text-main);">No posts found in this section</h4>
                        <p style="color: var(--text-muted); font-size: 0.88rem; margin-top: 4px;">Share an update or project snippet above to kick off the conversation!</p>
                    </div>
                `;
                if (window.lucide) lucide.createIcons();
                return;
            }

            container.innerHTML = posts.map(post => {
                const isMyPost = (post.author && (post.author.isMe || post.author.peerId === 'me' || post.author.name === myProfile.name));
                return `
                <div class="post-card" id="card_${post.id}">
                    <div class="post-card-header">
                        <div class="post-author-info post-author-clickable" onclick="openProfileViewModal('${isMyPost ? 'me' : (post.author.peerId || post.author.name)}')">
                            <img src="${isMyPost ? myProfile.avatar : post.author.avatar}" alt="${post.author.name}" class="author-avatar-sm">
                            <div class="author-meta">
                                <div class="author-name-row">
                                    <span class="author-name">${isMyPost ? myProfile.name : post.author.name}</span>
                                    ${isMyPost ? '<span class="author-is-you-badge">You</span>' : ''}
                                    <span class="role-badge">${isMyPost ? myProfile.role : post.author.role}</span>
                                </div>
                                <span class="post-time-meta">${isMyPost ? myProfile.college : (post.author.college || 'Tech Indro Campus')} • ${post.timestamp}</span>
                            </div>
                        </div>
                        
                        <div style="display: flex; align-items: center; gap: 8px;">
                            ${isMyPost ? `
                                <button class="delete-post-btn" onclick="deletePost('${post.id}')" title="Delete post">
                                    <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                                </button>
                            ` : `
                                <button class="direct-chat-btn" onclick="openDirectPeerChat('${post.author.peerId || 'peer_aarav'}')">
                                    <i data-lucide="message-circle" style="width: 14px; height: 14px;"></i> Chat
                                </button>
                            `}
                        </div>
                    </div>

                    <h3 class="post-title">${post.title}</h3>
                    <p class="post-body">${post.content}</p>

                    ${post.codeSnippet ? `
                        <div class="post-code-block">
                            <div style="display: flex; gap: 6px;">
                                <button class="tool-btn" onclick="runPostCode('${post.id}', this)" style="padding: 3px 8px; font-size: 0.72rem; color: #22c55e; border-color: rgba(34,197,94,0.3); background: rgba(34,197,94,0.1);">
                                    <i data-lucide="play" style="width: 11px; height: 11px;"></i> Run Code
                                </button>
                                <button class="copy-code-btn" onclick="copySnippetCode(this)">
                                    <i data-lucide="copy" style="width: 12px; height: 12px;"></i> Copy
                                </button>
                            </div>
                            <code>${escapeHtml(post.codeSnippet)}</code>
                        </div>
                        <div class="run-code-drawer" id="runDrawer_${post.id}"></div>
                    ` : ''}

                    <div class="post-tags-row">
                        ${(post.tags || []).map(t => `<span class="tag-pill">${t}</span>`).join('')}
                    </div>

                    <div class="post-action-bar">
                        <div class="post-btn-group" style="position: relative;">
                            <div class="reactions-picker-menu">
                                <button class="reaction-item-btn" onclick="reactToPost('${post.id}', 'heart')" title="Love"><i data-lucide="heart" style="width: 17px; height: 17px; color: #ef4444; fill: #ef4444;"></i></button>
                                <button class="reaction-item-btn" onclick="reactToPost('${post.id}', 'rocket')" title="Boost"><i data-lucide="rocket" style="width: 17px; height: 17px; color: #6366f1;"></i></button>
                                <button class="reaction-item-btn" onclick="reactToPost('${post.id}', 'lightbulb')" title="Insightful"><i data-lucide="lightbulb" style="width: 17px; height: 17px; color: #eab308; fill: #eab308;"></i></button>
                                <button class="reaction-item-btn" onclick="reactToPost('${post.id}', 'flame')" title="Hot"><i data-lucide="flame" style="width: 17px; height: 17px; color: #f97316; fill: #f97316;"></i></button>
                            </div>
                            <button class="post-action-btn ${post.isLiked ? 'liked' : ''}" onclick="toggleLikePost('${post.id}')">
                                <i data-lucide="heart" style="width: 16px; height: 16px;"></i> <span id="likes_${post.id}">${post.likes}</span>
                            </button>
                            <button class="post-action-btn" onclick="toggleCommentsDrawer('${post.id}')">
                                <i data-lucide="message-square" style="width: 16px; height: 16px;"></i> <span>${post.commentsCount || 0}</span>
                            </button>
                            <button class="post-action-btn" onclick="sharePost('${post.id}')">
                                <i data-lucide="share-2" style="width: 16px; height: 16px;"></i> Share
                            </button>
                        </div>
                    </div>

                    <!-- Inline Comments Drawer -->
                    <div class="comments-section" id="comments_${post.id}">
                        <div style="display: flex; flex-direction: column; gap: 8px;" id="commentList_${post.id}">
                            ${(post.comments || []).map(c => `
                                <div class="comment-item">
                                    <img src="${c.avatar}" style="width: 28px; height: 28px; border-radius: 50%; object-fit: cover;">
                                    <div class="comment-bubble">
                                        <div class="comment-author">${c.author} • <span style="color: var(--text-muted); font-size: 0.72rem;">${c.time}</span></div>
                                        <div>${c.text}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        <div class="comment-input-row" style="margin-top: 6px;">
                            <input type="text" class="comment-input" placeholder="Write a constructive reply as ${myProfile.name.split(' ')[0]}..." id="input_comment_${post.id}" onkeydown="if(event.key==='Enter') submitComment('${post.id}')">
                            <button class="publish-btn" style="padding: 6px 12px; font-size: 0.8rem;" onclick="submitComment('${post.id}')">Reply</button>
                        </div>
                    </div>
                </div>
            `}).join('');

            if (window.lucide) lucide.createIcons();
        }

        // Delete post
        async function deletePost(postId) {
            if (!confirm("Are you sure you want to delete this post from Inspiro?")) return;

            // Optimistic local remove
            allPosts = allPosts.filter(p => p.id !== postId);
            filterFeed(currentFeedCategory);

            try {
                await fetch(`/api/inspiro/posts/${postId}`, { method: 'DELETE' });
                showToast("Post deleted successfully");
            } catch(e) {
                showToast("Post removed from feed.");
            }
        }

        // Toggle Like on Post
        async function toggleLikePost(postId) {
            try {
                const res = await fetch(`/api/inspiro/posts/${postId}/like`, { method: 'POST' });
                if (res.ok) {
                    const data = await res.json();
                    const likesEl = document.getElementById(`likes_${postId}`);
                    if (likesEl) likesEl.innerText = data.likes;
                    const btn = likesEl.closest('.post-action-btn');
                    if (data.isLiked) btn.classList.add('liked');
                    else btn.classList.remove('liked');
                }
            } catch(e) {}
        }

        // Toggle Comments Drawer
        function toggleCommentsDrawer(postId) {
            const drawer = document.getElementById(`comments_${postId}`);
            if (!drawer) return;
            drawer.style.display = drawer.style.display === 'flex' ? 'none' : 'flex';
        }

        // Submit Comment
        async function submitComment(postId) {
            const input = document.getElementById(`input_comment_${postId}`);
            if (!input || !input.value.trim()) return;

            const text = input.value.trim();
            input.value = '';

            try {
                const res = await fetch(`/api/inspiro/posts/${postId}/comments`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text, authorName: myProfile.name, authorAvatar: myProfile.avatar })
                });
                if (res.ok) {
                    const list = document.getElementById(`commentList_${postId}`);
                    if (list) {
                        const newCommentHtml = `
                            <div class="comment-item">
                                <img src="${myProfile.avatar}" style="width: 28px; height: 28px; border-radius: 50%; object-fit: cover;">
                                <div class="comment-bubble">
                                    <div class="comment-author">${myProfile.name} • <span style="color: var(--text-muted); font-size: 0.72rem;">Just now</span></div>
                                    <div>${text}</div>
                                </div>
                            </div>
                        `;
                        list.insertAdjacentHTML('beforeend', newCommentHtml);
                    }
                }
            } catch(e) {}
        }

        // Toggle Code input in composer
        function toggleCodeInput() {
            const box = document.getElementById('postCodeSnippetInput');
            box.style.display = box.style.display === 'block' ? 'none' : 'block';
            if (box.style.display === 'block') box.focus();
        }

        function addTagPrompt() {
            const tag = prompt("Enter a hashtag (e.g. #FDE, #Spark, #Hackathon):", "#ProjectShowcase");
            if (tag) {
                const input = document.getElementById('postContentInput');
                input.value += ` ${tag.startsWith('#') ? tag : '#' + tag}`;
            }
        }

        // Publish Post
        async function publishNewPost() {
            const content = document.getElementById('postContentInput').value.trim();
            const codeSnippet = document.getElementById('postCodeSnippetInput').value.trim();

            if (!content) {
                alert("Please write something before posting!");
                return;
            }

            try {
                const res = await fetch('/api/inspiro/posts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        title: content.slice(0, 60) + (content.length > 60 ? '...' : ''),
                        content,
                        codeSnippet,
                        authorName: myProfile.name,
                        authorRole: myProfile.role,
                        authorAvatar: myProfile.avatar,
                        authorCollege: myProfile.college
                    })
                });

                if (res.ok) {
                    document.getElementById('postContentInput').value = '';
                    document.getElementById('postCodeSnippetInput').value = '';
                    document.getElementById('postCodeSnippetInput').style.display = 'none';
                    await fetchFeedPosts();
                    showToast("Post published to Inspiro feed!");
                }
            } catch(e) {
                // Fallback offline post
                const offlinePost = {
                    id: `post_${Date.now()}`,
                    author: {
                        name: myProfile.name,
                        avatar: myProfile.avatar,
                        role: myProfile.role,
                        college: myProfile.college,
                        peerId: 'me',
                        isMe: true
                    },
                    timestamp: "Just now",
                    title: content.slice(0, 60) + (content.length > 60 ? '...' : ''),
                    content,
                    codeSnippet,
                    tags: ["#TechIndro", "#StudentCommunity"],
                    likes: 1,
                    isLiked: true,
                    commentsCount: 0,
                    comments: []
                };
                allPosts.unshift(offlinePost);
                renderFeedPosts(allPosts);
                document.getElementById('postContentInput').value = '';
                showToast("Post published to feed!");
                schedulePeerCommunityInteractions(offlinePost.id, content);
            }
        }

        // ======================================================================
        // COMMUNITY REALISM: AUTOMATED PEER REACTIONS & CONTEXTUAL COMMENTS
        // ======================================================================
        function generatePostCommentForTopic(text) {
            const lower = (text || '').toLowerCase();
            if (lower.includes('pytorch') || lower.includes('tensorflow') || lower.includes('deep learning') || lower.includes('loss') || lower.includes('tensor')) {
                return "Super clean implementation! Are you training on GPU using `torch.cuda.amp.autocast()`? The convergence looks fast!";
            } else if (lower.includes('k8s') || lower.includes('kubernetes') || lower.includes('vpc') || lower.includes('docker') || lower.includes('cloud')) {
                return "The infrastructure architecture looks tight! Adding PodDisruptionBudgets will prevent pod evictions during rolling updates.";
            } else if (lower.includes('spark') || lower.includes('kafka') || lower.includes('data') || lower.includes('sql') || lower.includes('pipeline')) {
                return "Nice pipeline design! Broadcast joins on dimension tables should give you a 5-10x speedup in PySpark.";
            } else if (lower.includes('java') || lower.includes('spring') || lower.includes('api')) {
                return "Clean architecture! Virtual threads in Java 21 keep throughput super high without reactive overhead.";
            }
            return "Solid progress! Let's collaborate and build something awesome on Tech Indro. Starred your post!";
        }

        function schedulePeerCommunityInteractions(postId, content) {
            // 1. Priya Patel reacts heart after 3.2s
            setTimeout(() => {
                reactToPost(postId, 'heart');
                showToast("Priya Patel loved your post!");
                playReceiveChime();
            }, 3200);

            // 2. Ananya Sen comments after 7s
            setTimeout(() => {
                const commentText = generatePostCommentForTopic(content);
                addPeerCommentToPost(postId, "Ananya Sen", "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80", commentText);
                showToast("Ananya Sen commented on your post.");
                playReceiveChime();
            }, 7200);

            // 3. Bittu Kumar reacts flame and comments after 13s
            setTimeout(() => {
                reactToPost(postId, 'flame');
                addPeerCommentToPost(postId, "Bittu Kumar", "assets/bittu-character.jpg", "Bhai shandaar work! Daily Byte streak todna mat aur leaderboard top karo!");
            }, 13000);
        }

        function addPeerCommentToPost(postId, authorName, authorAvatar, text) {
            const targetPost = allPosts.find(p => p.id === postId);
            if (targetPost) {
                if (!targetPost.comments) targetPost.comments = [];
                targetPost.comments.push({
                    author: authorName,
                    avatar: authorAvatar,
                    time: "Just now",
                    text
                });
                targetPost.commentsCount = targetPost.comments.length;
            }

            const list = document.getElementById(`commentList_${postId}`);
            if (list) {
                const newCommentHtml = `
                    <div class="comment-item">
                        <img src="${authorAvatar}" style="width: 28px; height: 28px; border-radius: 50%; object-fit: cover;">
                        <div class="comment-bubble">
                            <div class="comment-author">${authorName} • <span style="color: var(--text-muted); font-size: 0.72rem;">Just now</span></div>
                            <div>${escapeHtml(text)}</div>
                        </div>
                    </div>
                `;
                list.insertAdjacentHTML('beforeend', newCommentHtml);
            }
        }

        // ======================================================================
        // GITHUB-STYLE CONTRIBUTION HEATMAP GENERATOR
        // ======================================================================
        function renderContributionHeatmap(containerId, totalCount = 380) {
            const grid = document.getElementById(containerId);
            if (!grid) return;

            const shades = ['var(--border)', '#86efac', '#4ade80', '#22c55e', '#15803d'];
            let html = '';
            for (let i = 0; i < 26 * 7; i++) {
                const rand = Math.random();
                let color = shades[0];
                if (rand > 0.78) color = shades[4];
                else if (rand > 0.6) color = shades[3];
                else if (rand > 0.45) color = shades[2];
                else if (rand > 0.3) color = shades[1];

                html += `<div class="heatmap-cell" style="background: ${color};" title="Contributions: ${Math.floor(rand * 6)} on day ${i + 1}"></div>`;
            }
            grid.innerHTML = html;
        }

        // ======================================================================
        // PEER CHAT ENGINE LOGIC (WhatsApp-Style)
        // ======================================================================
        let currentPeerCategory = 'all';

        async function fetchPeers() {
            try {
                const res = await fetch('/api/inspiro/peers');
                if (res.ok) {
                    const data = await res.json();
                    allPeers = data.peers || [];
                }
            } catch(e) {
                console.warn("Using offline peers fallback");
            }
            renderPeersList(allPeers);
        }

        function filterPeersByCategory(cat) {
            currentPeerCategory = cat;
            document.querySelectorAll('.peer-chip-btn').forEach(b => b.classList.remove('active'));
            const activeBtn = document.getElementById(`chip_${cat}`);
            if (activeBtn) activeBtn.classList.add('active');

            const searchVal = (document.getElementById('searchPeersInput')?.value || '').toLowerCase().trim();
            applyPeerFilters(searchVal, cat);
        }

        function handleSearchPeers(query) {
            applyPeerFilters(query, currentPeerCategory);
        }

        function applyPeerFilters(query, cat) {
            const q = (query || '').toLowerCase().trim();
            let filtered = [...allPeers];

            if (cat === 'online') {
                filtered = filtered.filter(p => p.status === 'online');
            } else if (cat === 'mentors') {
                filtered = filtered.filter(p => (p.role && p.role.toLowerCase().includes('lead')) || (p.program && p.program.toLowerCase().includes('fde')));
            } else if (cat === 'unread') {
                filtered = filtered.filter(p => (p.unread || 0) > 0);
            }

            if (q) {
                filtered = filtered.filter(p => 
                    p.name.toLowerCase().includes(q) ||
                    (p.role && p.role.toLowerCase().includes(q)) ||
                    (p.program && p.program.toLowerCase().includes(q)) ||
                    (p.college && p.college.toLowerCase().includes(q)) ||
                    (p.skills && (Array.isArray(p.skills) ? p.skills.join(' ') : p.skills).toLowerCase().includes(q))
                );
            }

            renderPeersList(filtered);
        }

        function renderPeersList(peers) {
            const container = document.getElementById('peersListContainer');
            if (!container) return;

            let totalUnread = 0;
            const onlineCount = (allPeers || []).filter(p => p.status === 'online').length;
            const onlineEl = document.getElementById('countOnlinePeers');
            if (onlineEl) onlineEl.innerText = onlineCount;
            const allCountEl = document.getElementById('countAllPeers');
            if (allCountEl) allCountEl.innerText = (allPeers || []).length;

            if (peers.length === 0) {
                container.innerHTML = `
                    <div style="padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
                        No students found matching filter
                    </div>
                `;
                return;
            }

            container.innerHTML = peers.map(p => {
                totalUnread += (p.unread || 0);
                const isSelected = activePeer && activePeer.id === p.id;
                return `
                    <div class="peer-item ${isSelected ? 'active' : ''}" onclick="selectPeerById('${p.id}')">
                        <div class="peer-avatar-wrapper" onclick="event.stopPropagation(); openProfileViewModal('${p.id}');" title="View ${p.name}'s Profile">
                            <img src="${p.avatar}" alt="${p.name}" class="peer-avatar-img">
                            ${p.status === 'online' ? '<span class="online-dot"></span>' : ''}
                        </div>
                        <div class="peer-info">
                            <div class="peer-name-row">
                                <span class="peer-name">${p.name}</span>
                                <span class="peer-time">${p.lastSeen}</span>
                            </div>
                            <div class="peer-snippet-row">
                                <span class="peer-snippet">${p.role} • ${p.program}</span>
                                ${p.unread > 0 ? `<span class="unread-pill">${p.unread}</span>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            const badge = document.getElementById('navUnreadTotal');
            if (badge) badge.innerText = totalUnread || '0';
        }

        function selectPeerById(peerId) {
            const peer = allPeers.find(p => p.id === peerId);
            if (peer) selectPeer(peer);
        }

        async function selectPeer(peer) {
            activePeer = peer;
            renderPeersList(allPeers);

            // Close attachment popover if open
            closeAttachmentPopover();

            // Update chat header
            const headerAvatar = document.getElementById('activeRoomAvatar');
            headerAvatar.src = peer.avatar;
            headerAvatar.parentElement.onclick = () => openProfileViewModal(peer.id);
            headerAvatar.parentElement.style.cursor = 'pointer';
            headerAvatar.parentElement.title = `View ${peer.name}'s Profile`;

            document.getElementById('activeRoomName').innerText = peer.name;
            document.getElementById('activeRoomStatus').innerText = peer.status === 'online' ? 'Online • ' + peer.role : 'Last seen ' + peer.lastSeen;

            // In mobile, switch to chat room pane
            document.querySelector('.chat-app-container').classList.add('mobile-in-chat');

            // Load messages
            await loadMessagesForPeer(peer.id);
        }

        function exitMobileChatRoom() {
            document.querySelector('.chat-app-container').classList.remove('mobile-in-chat');
        }

        async function loadMessagesForPeer(peerId) {
            const canvas = document.getElementById('chatMessagesCanvas');
            canvas.innerHTML = `<div class="date-divider">Today</div>`;

            try {
                const res = await fetch(`/api/inspiro/messages?peerId=${peerId}`);
                if (res.ok) {
                    const data = await res.json();
                    const messages = data.messages || [];
                    messages.forEach(msg => appendMessageBubble(msg));
                    scrollChatToBottom();
                }
            } catch(e) {}
        }

        function appendMessageBubble(msg) {
            const canvas = document.getElementById('chatMessagesCanvas');
            const isMe = msg.senderId === 'me';
            const msgId = msg.id || ('m_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4));

            // Case A: Call Log Message
            if (msg.text && (msg.text.includes('Call Ended') || msg.text.includes('P2P Call') || /Call Ended/i.test(msg.text))) {
                const cleanText = msg.text.replace(/^[^\w\s]+/, '').trim();
                const callHtml = `
                    <div style="align-self: center; background: rgba(0,0,0,0.06); padding: 6px 16px; border-radius: 20px; font-size: 0.78rem; font-weight: 700; color: var(--text-muted); display: inline-flex; align-items: center; gap: 8px; margin: 4px 0;">
                        <i data-lucide="phone-call" style="width: 14px; height: 14px; color: #22c55e;"></i>
                        <span>${cleanText}</span>
                    </div>
                `;
                canvas.insertAdjacentHTML('beforeend', callHtml);
                if (window.lucide) lucide.createIcons();
                return;
            }

            // Case B: Voice Note Bubble
            const isVoice = msg.isVoice || (msg.text && msg.text.includes('[Voice Note'));
            let bubbleContent = '';

            if (isVoice) {
                const duration = msg.duration || 12;
                bubbleContent = `
                    <div class="voice-note-bubble">
                        <button class="voice-play-btn" onclick="togglePlayVoiceNote(this, ${duration})">
                            <i data-lucide="play" style="width: 16px; height: 16px; margin-left: 2px;"></i>
                        </button>
                        <div class="voice-waveform-container">
                            <div class="voice-wave-bars">
                                <span style="height: 35%;"></span>
                                <span style="height: 75%;"></span>
                                <span style="height: 95%;"></span>
                                <span style="height: 45%;"></span>
                                <span style="height: 100%;"></span>
                                <span style="height: 60%;"></span>
                                <span style="height: 85%;"></span>
                                <span style="height: 40%;"></span>
                                <span style="height: 90%;"></span>
                                <span style="height: 65%;"></span>
                                <span style="height: 45%;"></span>
                            </div>
                            <div class="voice-duration-label">0:${String(duration).padStart(2, '0')}</div>
                        </div>
                        <img src="${isMe ? myProfile.avatar : (activePeer ? activePeer.avatar : 'assets/logo.svg')}" class="voice-peer-badge" alt="Avatar">
                    </div>
                `;
            } else {
                bubbleContent = `<div>${escapeHtml(msg.text)}</div>`;

                if (msg.isCode) {
                    bubbleContent += `
                        <div class="msg-code-container" style="background: #1e1e2e; color: #f8fafc; padding: 10px 12px; border-radius: 8px; font-family: 'Fira Code', monospace; font-size: 0.8rem; margin-top: 6px; overflow-x: auto;">
                            <code>${escapeHtml(msg.codeContent || msg.text)}</code>
                        </div>
                    `;
                }

                if (msg.image) {
                    bubbleContent += `
                        <div class="msg-img-container" onclick="window.open('${msg.image}', '_blank')">
                            <img src="${msg.image}" alt="Architecture Diagram" class="msg-img-preview">
                            ${msg.imageCaption ? `<div style="font-size: 0.8rem; font-weight: 600; padding: 4px 6px;">${escapeHtml(msg.imageCaption)}</div>` : ''}
                        </div>
                    `;
                }
            }

            const checkSvg = `
                <svg id="tick_${msgId}" style="width: 14px; height: 14px; color: #94a3b8; display: inline-block; vertical-align: middle; transition: color 0.3s;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 6 7 17l-5-5"></path>
                    <path id="doubleTick_${msgId}" d="m22 10-7.5 7.5L13 16" style="opacity: 0; transition: opacity 0.2s;"></path>
                </svg>
            `;

            const bubbleHtml = `
                <div class="msg-bubble-wrap ${isMe ? 'outgoing' : 'incoming'}">
                    <div class="msg-bubble">
                        ${bubbleContent}
                        <div class="msg-meta-row">
                            <span>${msg.timestamp}</span>
                            ${isMe ? checkSvg : ''}
                        </div>
                    </div>
                </div>
            `;

            canvas.insertAdjacentHTML('beforeend', bubbleHtml);
            if (window.lucide) lucide.createIcons();

            // Progress ticks for outgoing message: Delivered in 450ms, Read in 1.4s
            if (isMe) {
                setTimeout(() => {
                    const doubleTick = document.getElementById(`doubleTick_${msgId}`);
                    if (doubleTick) doubleTick.style.opacity = '1'; // Delivered (double grey tick)
                }, 450);

                setTimeout(() => {
                    const tickEl = document.getElementById(`tick_${msgId}`);
                    if (tickEl) tickEl.style.color = '#38bdf8'; // Read receipt (double blue tick)
                }, 1400);
            }
        }

        function scrollChatToBottom() {
            const canvas = document.getElementById('chatMessagesCanvas');
            canvas.scrollTop = canvas.scrollHeight;
        }

        async function sendChatMessage(customText = null, isCode = false, codeContent = null, image = null, imageCaption = null) {
            const input = document.getElementById('chatMessageInput');
            const text = (customText !== null ? customText : (input ? input.value : '')).trim();
            if (!text || !activePeer) return;

            if (input && customText === null) input.value = '';
            closeAttachmentPopover();

            const now = new Date();
            const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            // Optimistic render
            appendMessageBubble({ senderId: 'me', text, isCode, codeContent, image, imageCaption, timestamp: timeStr });
            scrollChatToBottom();
            playSendPop();

            // Show typing indicator in both chat canvas and header status
            const typingIndicator = document.getElementById('typingIndicator');
            const typingName = document.getElementById('typingName');
            typingName.innerText = activePeer.name.split(' ')[0];
            typingIndicator.style.display = 'flex';

            const statusEl = document.getElementById('activeRoomStatus');
            const originalStatusText = statusEl ? statusEl.innerText : '';
            if (statusEl) {
                statusEl.innerHTML = `<span style="color: #22c55e; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;"><span class="typing-dot-mini"></span><span class="typing-dot-mini"></span><span class="typing-dot-mini"></span> typing...</span>`;
            }

            try {
                const res = await fetch('/api/inspiro/messages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ peerId: activePeer.id, text, isCode, isVoice: false })
                });

                if (res.ok) {
                    const data = await res.json();
                    setTimeout(() => {
                        typingIndicator.style.display = 'none';
                        if (statusEl) statusEl.innerText = activePeer.status === 'online' ? 'Online • ' + activePeer.role : originalStatusText;
                        if (data.scheduledReply) {
                            appendMessageBubble(data.scheduledReply);
                            scrollChatToBottom();
                            playReceiveChime();
                        }
                    }, 1200);
                }
            } catch(e) {
                setTimeout(() => {
                    typingIndicator.style.display = 'none';
                    if (statusEl) statusEl.innerText = activePeer.status === 'online' ? 'Online • ' + activePeer.role : originalStatusText;
                    appendMessageBubble({ senderId: activePeer.id, text: `Hey ${myProfile.name.split(' ')[0]}! Got your note. Let's build and crack this together on Tech Indro!`, timestamp: timeStr });
                    scrollChatToBottom();
                    playReceiveChime();
                }, 1000);
            }
        }

        function handleChatInputKeyDown(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendChatMessage();
            }
        }

        // ======================================================================
        // CHAT ATTACHMENTS, CODE MODAL, DIAGRAM MODAL & DOUBT MODAL
        // ======================================================================
        function insertAttachment() {
            const pop = document.getElementById('chatAttachmentPopover');
            if (!pop) return;
            pop.style.display = pop.style.display === 'flex' ? 'none' : 'flex';
        }

        function closeAttachmentPopover() {
            const pop = document.getElementById('chatAttachmentPopover');
            if (pop) pop.style.display = 'none';
        }

        // Close attachment popover on click outside
        document.addEventListener('click', (e) => {
            const pop = document.getElementById('chatAttachmentPopover');
            const btn = document.getElementById('attachmentToggleBtn');
            if (pop && pop.style.display === 'flex' && !pop.contains(e.target) && btn && !btn.contains(e.target)) {
                pop.style.display = 'none';
            }
        });

        // 1. Share Code Modal
        function openShareCodeModal() {
            closeAttachmentPopover();
            const modal = document.getElementById('shareCodeModal');
            if (modal) modal.classList.add('show');
            if (window.lucide) lucide.createIcons();
        }

        function closeShareCodeModal() {
            const modal = document.getElementById('shareCodeModal');
            if (modal) modal.classList.remove('show');
        }

        function submitSharedCode() {
            const lang = document.getElementById('snippetLangSelect').value;
            const code = document.getElementById('snippetCodeText').value.trim();
            const note = document.getElementById('snippetNoteText').value.trim();

            if (!code) {
                alert("Please paste some code to share!");
                return;
            }

            closeShareCodeModal();
            const msgText = note ? `Shared a ${lang.toUpperCase()} snippet: "${note}"` : `Shared a ${lang.toUpperCase()} code snippet:`;
            sendChatMessage(msgText, true, code);
        }

        // 2. Share Architecture Diagram Modal
        let selectedDiagramUrl = 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=800&q=80';

        function openShareDiagramModal() {
            closeAttachmentPopover();
            const modal = document.getElementById('shareDiagramModal');
            if (modal) modal.classList.add('show');
            if (window.lucide) lucide.createIcons();
        }

        function closeShareDiagramModal() {
            const modal = document.getElementById('shareDiagramModal');
            if (modal) modal.classList.remove('show');
        }

        function selectSampleDiagram(el, url, title) {
            el.parentElement.querySelectorAll('div').forEach(d => d.style.borderColor = 'var(--border)');
            el.style.borderColor = 'var(--primary)';
            selectedDiagramUrl = url;
            const cap = document.getElementById('diagramCaptionInput');
            if (cap) cap.value = title;
        }

        function submitSharedDiagram() {
            const caption = document.getElementById('diagramCaptionInput').value.trim() || "Architecture Blueprint";
            closeShareDiagramModal();
            sendChatMessage(`Shared Architecture Diagram: ${caption}`, false, null, selectedDiagramUrl, caption);
        }

        // 3. Quick Doubt Modal
        function openQuickDoubtModal() {
            closeAttachmentPopover();
            const modal = document.getElementById('quickDoubtModal');
            if (modal) modal.classList.add('show');
            if (window.lucide) lucide.createIcons();
        }

        function closeQuickDoubtModal() {
            const modal = document.getElementById('quickDoubtModal');
            if (modal) modal.classList.remove('show');
        }

        function askQuickDoubt(doubtText) {
            closeQuickDoubtModal();
            sendChatMessage(doubtText);
        }

        // 4. Add Story Modal
        function openAddStoryModal() {
            const modal = document.getElementById('addStoryModal');
            if (modal) modal.classList.add('show');
            if (window.lucide) lucide.createIcons();
        }

        function closeAddStoryModal() {
            const modal = document.getElementById('addStoryModal');
            if (modal) modal.classList.remove('show');
        }

        function publishNewStory() {
            const caption = document.getElementById('storyCaptionInput').value.trim() || "Building on Tech Indro!";
            const img = document.getElementById('storyImgInput').value.trim();

            STORIES_DATA.unshift({
                name: myProfile.name,
                avatar: myProfile.avatar,
                college: myProfile.college,
                time: "Just now",
                img: img || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
                caption: caption,
                code: null
            });

            closeAddStoryModal();
            renderStories();
            showToast("Added to your 24h Story reel!");
            openStoryViewer(0);
        }

        function filterFeed(category) {
            currentFeedCategory = category;

            // Update tab button styles
            document.querySelectorAll('.mode-tab').forEach(b => {
                const text = b.innerText.toLowerCase();
                if ((category === 'all' && text.includes('trending')) ||
                    (category === 'my_posts' && text.includes('my posts')) ||
                    (category !== 'all' && category !== 'my_posts' && text.includes(category.toLowerCase()))) {
                    b.classList.add('active');
                } else if (!b.id || b.id === 'filterMyPostsTab') {
                    b.classList.remove('active');
                }
            });

            if (category === 'all') {
                renderFeedPosts(allPosts);
            } else if (category === 'my_posts') {
                const myPosts = allPosts.filter(p => p.author && (p.author.isMe || p.author.peerId === 'me' || p.author.name === myProfile.name));
                renderFeedPosts(myPosts);
            } else {
                const filtered = allPosts.filter(p => (p.tags || []).some(t => t.toLowerCase().includes(category.toLowerCase())) || p.title.toLowerCase().includes(category.toLowerCase()));
                renderFeedPosts(filtered.length > 0 ? filtered : allPosts);
            }
        }

        function insertCodeTemplate() {
            const input = document.getElementById('chatMessageInput');
            input.value += " ```python\nprint('Hello from Tech Indro!')\n```";
            input.focus();
        }

        function sendVoiceNoteSnippet() {
            const input = document.getElementById('chatMessageInput');
            input.value = "[Audio Note: 0:18s] Shared audio explanation of the architecture";
            sendChatMessage();
        }

        function openDirectPeerChat(peerId) {
            switchInspiroMode('chat');
            selectPeerById(peerId);
        }

        // Call Simulation Modal
        function triggerSimulatedCall(type) {
            if (!activePeer) return;
            const modal = document.getElementById('callModal');
            document.getElementById('callAvatarImg').src = activePeer.avatar;
            document.getElementById('callPeerName').innerText = activePeer.name;
            document.getElementById('callStatusText').innerText = type === 'video' ? 'Connecting Video P2P Session...' : 'Ringing Peer Phone...';
            modal.style.display = 'flex';
        }

        function endCall() {
            document.getElementById('callModal').style.display = 'none';
        }

        // Search peers
        function handleSearchPeers(term) {
            const query = term.toLowerCase();
            const filtered = allPeers.filter(p => p.name.toLowerCase().includes(query) || p.role.toLowerCase().includes(query) || p.program.toLowerCase().includes(query));
            renderPeersList(filtered);
        }

        // Switch user identity for testing
        function switchUserPersona() {
            const personas = [
                { name: "Aarav Sharma", role: "AI & Full Stack Engineer", college: "IIT BHU (Varanasi)", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80", bio: "Building real-time AI agents and distributed systems." },
                { name: "Bittu Kumar", role: "Gamified Coding Champ", college: "Tech Indro Academy", avatar: "assets/bittu-character.jpg", bio: "Chai aur code dono mast chahiye! 14-day daily coding streak going strong." },
                { name: "Priya Patel", role: "Forward Deployed Engineer (FDE)", college: "NIT Surathkal", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80", bio: "Enterprise deployment junkie. Working on VPC air-gapped container rollouts." },
                { name: "Rohan Verma", role: "Modern Data Engineer", college: "DTU Delhi", avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80", bio: "Streaming petabytes with Kafka & Spark Structured Streaming. Ping me for data doubts!" }
            ];

            const currIdx = personas.findIndex(p => p.name === myProfile.name);
            const nextPersona = personas[(currIdx + 1) % personas.length];
            
            myProfile = { ...myProfile, ...nextPersona };
            tempSelectedAvatar = myProfile.avatar;
            try {
                localStorage.setItem('techIndroInspiroProfile', JSON.stringify(myProfile));
            } catch(e) {}

            updateMyProfileUI();
            renderStories();
            showToast(`Switched active persona to ${myProfile.name}!`);
        }

        function copySnippetCode(btn) {
            const code = btn.nextElementSibling.innerText;
            navigator.clipboard.writeText(code).then(() => {
                btn.innerHTML = 'Copied!';
                setTimeout(() => btn.innerHTML = '<i data-lucide="copy" style="width: 12px; height: 12px;"></i> Copy', 2000);
            });
        }

        function sharePost(id) {
            navigator.clipboard.writeText(`${window.location.origin}/inspiro.html#post_${id}`);
            showToast("Post link copied to clipboard!");
        }

        function escapeHtml(text) {
            const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
            return text.replace(/[&<>"']/g, m => map[m]);
        }

        
        // ======================================================================
        // WEB AUDIO API REALISTIC SOUND SYNTHESIZER (ZERO LATENCY, ZERO ASSETS)
        // ======================================================================
        const audioCtx = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) 
            ? new (window.AudioContext || window.webkitAudioContext)() 
            : null;

        function playSendPop() {
            if (!audioCtx) return;
            try {
                if (audioCtx.state === 'suspended') audioCtx.resume();
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.08);
                gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.08);
            } catch(e) {}
        }

        function playReceiveChime() {
            if (!audioCtx) return;
            try {
                if (audioCtx.state === 'suspended') audioCtx.resume();
                const now = audioCtx.currentTime;
                
                // Tone 1
                const osc1 = audioCtx.createOscillator();
                const gain1 = audioCtx.createGain();
                osc1.type = 'triangle';
                osc1.frequency.setValueAtTime(784, now); // G5
                gain1.gain.setValueAtTime(0.2, now);
                gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
                osc1.connect(gain1);
                gain1.connect(audioCtx.destination);
                osc1.start(now);
                osc1.stop(now + 0.25);

                // Tone 2
                const osc2 = audioCtx.createOscillator();
                const gain2 = audioCtx.createGain();
                osc2.type = 'triangle';
                osc2.frequency.setValueAtTime(1046.5, now + 0.1); // C6
                gain2.gain.setValueAtTime(0.25, now + 0.1);
                gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
                osc2.connect(gain2);
                gain2.connect(audioCtx.destination);
                osc2.start(now + 0.1);
                osc2.stop(now + 0.4);
            } catch(e) {}
        }

        let ringInterval = null;
        function startRingTone() {
            if (!audioCtx) return;
            stopRingTone();
            try {
                if (audioCtx.state === 'suspended') audioCtx.resume();
                const playRingBurst = () => {
                    const now = audioCtx.currentTime;
                    const oscA = audioCtx.createOscillator();
                    const oscB = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    oscA.type = 'sine';
                    oscB.type = 'sine';
                    oscA.frequency.setValueAtTime(440, now);
                    oscB.frequency.setValueAtTime(480, now);
                    gain.gain.setValueAtTime(0.18, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
                    oscA.connect(gain);
                    oscB.connect(gain);
                    gain.connect(audioCtx.destination);
                    oscA.start(now);
                    oscB.start(now);
                    oscA.stop(now + 1.6);
                    oscB.stop(now + 1.6);
                };
                playRingBurst();
                ringInterval = setInterval(playRingBurst, 3200);
            } catch(e) {}
        }

        function stopRingTone() {
            if (ringInterval) {
                clearInterval(ringInterval);
                ringInterval = null;
            }
        }

        function playHangupTone() {
            if (!audioCtx) return;
            try {
                if (audioCtx.state === 'suspended') audioCtx.resume();
                const now = audioCtx.currentTime;
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(425, now);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now);
                osc.stop(now + 0.3);
            } catch(e) {}
        }

        function playVoiceNoteTone(durationSec) {
            if (!audioCtx) return;
            try {
                if (audioCtx.state === 'suspended') audioCtx.resume();
                const now = audioCtx.currentTime;
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(260, now);
                osc.frequency.linearRampToValueAtTime(320, now + durationSec * 0.5);
                osc.frequency.linearRampToValueAtTime(220, now + durationSec);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now);
                osc.stop(now + durationSec);
            } catch(e) {}
        }

        // ======================================================================
        // REALISTIC WHATSAPP-STYLE VOICE NOTE RECORDING & PLAYBACK
        // ======================================================================
        let isRecordingVoice = false;
        let voiceRecSeconds = 0;
        let voiceRecInterval = null;

        function sendVoiceNoteSnippet() {
            startVoiceRecording();
        }

        function startVoiceRecording() {
            if (isRecordingVoice) return;
            isRecordingVoice = true;
            voiceRecSeconds = 0;
            const bar = document.getElementById('voiceRecordingBar');
            const timer = document.getElementById('recordingTimer');
            const input = document.getElementById('chatMessageInput');
            
            if (bar) bar.style.display = 'flex';
            if (input) input.style.display = 'none';
            if (timer) timer.innerText = '00:00';

            voiceRecInterval = setInterval(() => {
                voiceRecSeconds++;
                const mins = String(Math.floor(voiceRecSeconds / 60)).padStart(2, '0');
                const secs = String(voiceRecSeconds % 60).padStart(2, '0');
                if (timer) timer.innerText = `${mins}:${secs}`;
            }, 1000);
            
            showToast("Recording audio note... Tap checkmark to send");
        }

        function cancelVoiceRecording() {
            isRecordingVoice = false;
            clearInterval(voiceRecInterval);
            const bar = document.getElementById('voiceRecordingBar');
            const input = document.getElementById('chatMessageInput');
            if (bar) bar.style.display = 'none';
            if (input) input.style.display = 'block';
            showToast("Voice note discarded");
        }

        async function sendVoiceRecording() {
            if (!isRecordingVoice) return;
            const duration = Math.max(3, voiceRecSeconds || 6);
            cancelVoiceRecording();

            if (!activePeer) return;

            const now = new Date();
            const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const voiceMsg = {
                id: `msg_${Date.now()}`,
                senderId: 'me',
                text: `[Voice Note: ${duration}s]`,
                isVoice: true,
                duration: duration,
                timestamp: timeStr,
                statusTick: 'delivered'
            };

            appendMessageBubble(voiceMsg);
            scrollChatToBottom();
            playSendPop();

            // Typing indicator
            const typingIndicator = document.getElementById('typingIndicator');
            const typingName = document.getElementById('typingName');
            typingName.innerText = activePeer.name.split(' ')[0];
            typingIndicator.style.display = 'flex';

            try {
                const res = await fetch('/api/inspiro/messages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ peerId: activePeer.id, text: "Shared an audio note explaining the architecture design.", isVoice: true })
                });

                if (res.ok) {
                    const data = await res.json();
                    setTimeout(() => {
                        typingIndicator.style.display = 'none';
                        if (data.scheduledReply) {
                            appendMessageBubble(data.scheduledReply);
                            scrollChatToBottom();
                            playReceiveChime();
                        }
                    }, 1400);
                }
            } catch(e) {
                setTimeout(() => {
                    typingIndicator.style.display = 'none';
                    appendMessageBubble({ senderId: activePeer.id, text: `Hey ${myProfile.name.split(' ')[0]}! Heard your voice note. The architecture looks solid! Let's ship this.`, timestamp: timeStr });
                    scrollChatToBottom();
                    playReceiveChime();
                }, 1200);
            }
        }

        function togglePlayVoiceNote(btn, duration = 12) {
            const bubble = btn.closest('.voice-note-bubble');
            const isPlaying = bubble.classList.contains('playing');
            
            // Stop any other currently playing notes
            document.querySelectorAll('.voice-note-bubble.playing').forEach(b => {
                b.classList.remove('playing');
                const pBtn = b.querySelector('.voice-play-btn');
                if (pBtn) pBtn.innerHTML = '<i data-lucide="play" style="width: 16px; height: 16px; margin-left: 2px;"></i>';
            });

            if (!isPlaying) {
                bubble.classList.add('playing');
                btn.innerHTML = '<i data-lucide="pause" style="width: 16px; height: 16px;"></i>';
                if (window.lucide) lucide.createIcons();
                playVoiceNoteTone(duration);

                const label = bubble.querySelector('.voice-duration-label');
                let count = 0;
                const noteTimer = setInterval(() => {
                    count++;
                    if (count >= duration || !bubble.classList.contains('playing')) {
                        clearInterval(noteTimer);
                        bubble.classList.remove('playing');
                        btn.innerHTML = '<i data-lucide="play" style="width: 16px; height: 16px; margin-left: 2px;"></i>';
                        if (label) label.innerText = `0:${String(duration).padStart(2, '0')}`;
                        if (window.lucide) lucide.createIcons();
                    } else {
                        if (label) label.innerText = `0:${String(count).padStart(2, '0')}`;
                    }
                }, 1000);
            } else {
                bubble.classList.remove('playing');
                btn.innerHTML = '<i data-lucide="play" style="width: 16px; height: 16px; margin-left: 2px;"></i>';
                if (window.lucide) lucide.createIcons();
            }
        }

        // ======================================================================
        // HIGH-DEFINITION WEBRTC VOICE & VIDEO CALL ENGINE
        // ======================================================================
        let activeCallTimer = null;
        let activeCallSeconds = 0;
        let localMediaStream = null;
        let isMicMuted = false;
        let isCamOff = false;

        async function triggerSimulatedCall(type) {
            if (!activePeer) {
                showToast("Please select a student peer first to call!");
                return;
            }

            const modal = document.getElementById('callModal');
            const avatarImg = document.getElementById('callAvatarImg');
            const peerName = document.getElementById('callPeerName');
            const statusText = document.getElementById('callStatusText');
            const timerEl = document.getElementById('callDurationTimer');
            const subTitleEl = document.getElementById('callLiveSubtitles');
            const videoContainer = document.getElementById('callVideoContainer');
            const avatarWrapper = document.getElementById('callAvatarWrapper');
            const videoPeerAvatar = document.getElementById('callVideoPeerAvatar');
            const remoteLabel = document.getElementById('remotePeerVideoLabel');
            const typeBadge = document.getElementById('callTypeBadge');

            avatarImg.src = activePeer.avatar;
            peerName.innerText = activePeer.name;
            statusText.innerText = type === 'video' ? 'Connecting Video P2P Session...' : 'Ringing Peer Phone...';
            statusText.style.color = '#38bdf8';
            timerEl.style.display = 'none';
            subTitleEl.style.display = 'none';
            activeCallSeconds = 0;
            isMicMuted = false;
            isCamOff = false;

            typeBadge.innerHTML = type === 'video' 
                ? '<i data-lucide="video" style="width: 13px; height: 13px;"></i> Encrypted Video Session'
                : '<i data-lucide="shield-check" style="width: 13px; height: 13px;"></i> Encrypted P2P Voice Call';

            if (type === 'video') {
                videoContainer.style.display = 'block';
                avatarWrapper.style.display = 'none';
                videoPeerAvatar.src = activePeer.avatar;
                remoteLabel.innerText = activePeer.name;
                
                // Request user webcam for realistic experience
                try {
                    localMediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                    const webcamEl = document.getElementById('localWebcamVideo');
                    if (webcamEl) {
                        webcamEl.srcObject = localMediaStream;
                        webcamEl.play();
                    }
                    const fallbackEl = document.getElementById('localCamFallback');
                    if (fallbackEl) fallbackEl.style.display = 'none';
                } catch(e) {
                    console.log("Webcam permission denied or unsupported:", e);
                }
            } else {
                videoContainer.style.display = 'none';
                avatarWrapper.style.display = 'block';
            }

            modal.style.display = 'flex';
            if (window.lucide) lucide.createIcons();

            // Start telephone ringing sound
            startRingTone();

            // Answer after 2.8 seconds
            setTimeout(() => {
                if (modal.style.display !== 'flex') return; // Cancelled
                stopRingTone();
                statusText.innerText = 'Connected • P2P High-Definition Audio';
                statusText.style.color = '#4ade80';
                timerEl.style.display = 'block';

                // Display live peer speaking subtitles
                subTitleEl.style.display = 'block';
                const speakerName = activePeer.name.split(' ')[0];
                document.getElementById('subtitleSpeaker').innerText = `${speakerName}:`;
                
                const spokenPhrases = [
                    `Hey ${myProfile.name.split(' ')[0]}! Great to connect with you. Let's discuss our project architecture!`,
                    `Namaste ${myProfile.name.split(' ')[0]}! Did you see the new PyTorch & Data Engineering models? Everything is running smooth.`,
                    `Hey! I was just reviewing the VPC deployment logs. How's your cluster performing today?`
                ];
                document.getElementById('subtitleText').innerText = spokenPhrases[Math.floor(Math.random() * spokenPhrases.length)];

                // Start call duration timer
                activeCallTimer = setInterval(() => {
                    activeCallSeconds++;
                    const mins = String(Math.floor(activeCallSeconds / 60)).padStart(2, '0');
                    const secs = String(activeCallSeconds % 60).padStart(2, '0');
                    timerEl.innerText = `${mins}:${secs}`;
                }, 1000);

            }, 2800);
        }

        function toggleMuteCall() {
            isMicMuted = !isMicMuted;
            const btn = document.getElementById('muteMicBtn');
            const icon = document.getElementById('muteMicIcon');
            if (isMicMuted) {
                btn.classList.add('active-off');
                icon.setAttribute('data-lucide', 'mic-off');
                showToast("Microphone muted");
            } else {
                btn.classList.remove('active-off');
                icon.setAttribute('data-lucide', 'mic');
                showToast("Microphone unmuted");
            }
            if (window.lucide) lucide.createIcons();
        }

        function toggleCamCall() {
            isCamOff = !isCamOff;
            const btn = document.getElementById('toggleCamBtn');
            const icon = document.getElementById('toggleCamIcon');
            const webcamEl = document.getElementById('localWebcamVideo');
            const fallbackEl = document.getElementById('localCamFallback');

            if (isCamOff) {
                btn.classList.add('active-off');
                icon.setAttribute('data-lucide', 'video-off');
                if (webcamEl) webcamEl.style.display = 'none';
                if (fallbackEl) fallbackEl.style.display = 'flex';
                showToast("Camera disabled");
            } else {
                btn.classList.remove('active-off');
                icon.setAttribute('data-lucide', 'video');
                if (webcamEl) webcamEl.style.display = 'block';
                if (fallbackEl) fallbackEl.style.display = 'none';
                showToast("Camera enabled");
            }
            if (window.lucide) lucide.createIcons();
        }

        function toggleScreenShare() {
            showToast("Screen sharing session broadcast to P2P channel");
        }

        function endCall() {
            stopRingTone();
            if (activeCallTimer) {
                clearInterval(activeCallTimer);
                activeCallTimer = null;
            }

            if (localMediaStream) {
                localMediaStream.getTracks().forEach(track => track.stop());
                localMediaStream = null;
            }

            playHangupTone();
            document.getElementById('callModal').style.display = 'none';

            if (activePeer && activeCallSeconds > 0) {
                const mins = String(Math.floor(activeCallSeconds / 60)).padStart(2, '0');
                const secs = String(activeCallSeconds % 60).padStart(2, '0');
                const now = new Date();
                const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                appendMessageBubble({
                    senderId: 'me',
                    text: `P2P Call Ended • Duration ${mins}:${secs} • WebRTC Encrypted HD`,
                    timestamp: timeStr
                });
                scrollChatToBottom();
            }

            showToast("Call ended");
        }

        // ======================================================================
        // FULL-SCREEN INSTAGRAM / WHATSAPP STYLE STORIES VIEWER
        // ======================================================================
        const STORIES_DATA = [
            {
                name: "Priya Patel",
                avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
                college: "NIT Surathkal",
                time: "25m ago",
                img: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=800&q=80",
                caption: "Just deployed our zero-downtime Kubernetes cluster for FDE Client Mission! Zero pod evictions during rolling restart.",
                code: null
            },
            {
                name: "Rohan Verma",
                avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80",
                college: "DTU Delhi",
                time: "2h ago",
                img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
                caption: "Benchmarked 10M rows: PySpark vs DuckDB. Single-node DuckDB is lightning fast for local analytics!",
                code: null
            },
            {
                name: "Ananya Sen",
                avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
                college: "IIIT Hyderabad",
                time: "3h ago",
                img: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
                caption: "PyTorch custom loss function converged in 4 epochs! Attention Is All You Need never fails to amaze.",
                code: `# Custom Focal Loss in PyTorch
import torch
import torch.nn as nn

class FocalLoss(nn.Module):
    def __init__(self, alpha=0.25, gamma=2.0):
        super().__init__()
        self.alpha = alpha
        self.gamma = gamma

    def forward(self, pred, target):
        ce = nn.functional.cross_entropy(pred, target, reduction='none')
        pt = torch.exp(-ce)
        return (self.alpha * (1 - pt) ** self.gamma * ce).mean()`
            },
            {
                name: "Bittu Kumar",
                avatar: "assets/bittu-character.jpg",
                college: "Tech Indro Academy",
                time: "4h ago",
                img: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
                caption: "Day 14 Bittu-Chittu Streak Complete! Chai party with 250 IndroCoins earned. Keep the hustle alive!",
                code: null
            },
            {
                name: "Arjun Rao",
                avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
                college: "IIT Roorkee",
                time: "5h ago",
                img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
                caption: "Multi-region AWS Terraform architecture live! Failover automated with Route53 health probes.",
                code: null
            }
        ];

        let currentStoryIndex = 0;
        let storyProgressTimer = null;
        let storyProgressPercent = 0;

        function openStoryNotice(name) {
            const idx = STORIES_DATA.findIndex(s => s.name.toLowerCase().includes(name.toLowerCase()));
            openStoryViewer(idx >= 0 ? idx : 0);
        }

        function openStoryViewer(index = 0) {
            currentStoryIndex = index;
            const modal = document.getElementById('storyViewerModal');
            if (!modal) return;

            modal.style.display = 'flex';
            renderStorySlide();
        }

        function renderStorySlide() {
            clearInterval(storyProgressTimer);
            storyProgressPercent = 0;

            const story = STORIES_DATA[currentStoryIndex];
            if (!story) return;

            // Render progress bars
            const progressWrap = document.getElementById('storyProgressWrap');
            progressWrap.innerHTML = STORIES_DATA.map((_, i) => `
                <div class="story-progress-seg">
                    <div class="story-progress-fill" id="storySeg_${i}" style="width: ${i < currentStoryIndex ? '100%' : '0%'}"></div>
                </div>
            `).join('');

            // Update Author Header
            document.getElementById('storyHeaderAvatar').src = story.avatar;
            document.getElementById('storyHeaderName').innerText = story.name;
            document.getElementById('storyHeaderTime').innerText = `${story.college} • ${story.time}`;

            // Update Media & Caption
            const imgEl = document.getElementById('storyImg');
            const codeEl = document.getElementById('storyCodeSnippet');
            const codeContent = document.getElementById('storyCodeContent');
            const captionEl = document.getElementById('storyCaptionText');

            if (story.code) {
                imgEl.style.display = 'none';
                codeEl.style.display = 'block';
                codeContent.innerText = story.code;
            } else {
                imgEl.style.display = 'block';
                codeEl.style.display = 'none';
                imgEl.src = story.img;
            }

            captionEl.innerText = story.caption;
            if (window.lucide) lucide.createIcons();

            // Progress bar auto-advance (5s duration)
            const activeFill = document.getElementById(`storySeg_${currentStoryIndex}`);
            storyProgressTimer = setInterval(() => {
                storyProgressPercent += 2;
                if (activeFill) activeFill.style.width = `${storyProgressPercent}%`;

                if (storyProgressPercent >= 100) {
                    clearInterval(storyProgressTimer);
                    nextStorySlide();
                }
            }, 100);
        }

        function nextStorySlide() {
            if (currentStoryIndex < STORIES_DATA.length - 1) {
                currentStoryIndex++;
                renderStorySlide();
            } else {
                closeStoryViewer();
            }
        }

        function prevStorySlide() {
            if (currentStoryIndex > 0) {
                currentStoryIndex--;
                renderStorySlide();
            }
        }

        function closeStoryViewer() {
            clearInterval(storyProgressTimer);
            const modal = document.getElementById('storyViewerModal');
            if (modal) modal.style.display = 'none';
        }

        function sendStoryReply() {
            const input = document.getElementById('storyReplyInput');
            if (!input || !input.value.trim()) return;

            const text = input.value.trim();
            input.value = '';
            const story = STORIES_DATA[currentStoryIndex];
            closeStoryViewer();

            showToast(`Reply sent to ${story.name}! Direct chat opened`);

            // Switch to chat and open peer
            switchInspiroMode('chat');
            const matchedPeer = allPeers.find(p => p.name.toLowerCase().includes(story.name.toLowerCase()));
            if (matchedPeer) {
                selectPeer(matchedPeer);
                appendMessageBubble({
                    senderId: 'me',
                    text: `Replying to your story: "${story.caption.slice(0, 45)}...": ${text}`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                });
                scrollChatToBottom();
            }
        }

        // ======================================================================
        // FEED ENHANCEMENTS: RUN CODE DRAWER & MULTI-REACTIONS
        // ======================================================================
        function runPostCode(postId, btn) {
            const drawer = document.getElementById(`runDrawer_${postId}`);
            if (!drawer) return;

            if (drawer.style.display === 'block') {
                drawer.style.display = 'none';
                btn.innerHTML = '<i data-lucide="play" style="width: 12px; height: 12px;"></i> Run Code';
            } else {
                btn.innerHTML = '<i data-lucide="loader" class="spin" style="width: 12px; height: 12px;"></i> Executing...';
                setTimeout(() => {
                    drawer.style.display = 'block';
                    drawer.innerHTML = `
                        <div style="color: #38bdf8; margin-bottom: 4px;">[Tech Indro Python 3.12 Engine]</div>
                        <div style="display: flex; align-items: center; gap: 6px;"><i data-lucide="check-circle-2" style="width: 13px; height: 13px; color: #4ade80;"></i> Connected to client VPC gateway at 10.0.4.12:8000</div>
                        <div style="display: flex; align-items: center; gap: 6px;"><i data-lucide="check-circle-2" style="width: 13px; height: 13px; color: #4ade80;"></i> Health ping successful: status 200 OK (latency: 4.2ms)</div>
                        <div style="display: flex; align-items: center; gap: 6px; color: #4ade80; margin-top: 4px;"><i data-lucide="check-circle-2" style="width: 13px; height: 13px; color: #4ade80;"></i> Output: All 5 retry assertions passed without errors!</div>
                    `;
                    btn.innerHTML = '<i data-lucide="check" style="width: 12px; height: 12px;"></i> Finished (4.2ms)';
                    if (window.lucide) lucide.createIcons();
                }, 600);
            }
            if (window.lucide) lucide.createIcons();
        }

        function reactToPost(postId, reactionEmoji) {
            const likesCountEl = document.getElementById(`likes_${postId}`);
            if (likesCountEl) {
                const cur = parseInt(likesCountEl.innerText) || 0;
                likesCountEl.innerText = cur + 1;
            }
            showToast(`Reaction recorded on post!`);
        }

        // ======================================================================
        // LIVE STUDENTS TICKER & REAL-TIME ACTIVITY NOTIFICATIONS
        // ======================================================================
        (function initLivePresenceTicker() {
            const countEl = document.getElementById('liveStudentsCount');
            if (countEl) {
                setInterval(() => {
                    const delta = (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3);
                    let cur = parseInt(countEl.innerText) || 54;
                    cur = Math.max(48, Math.min(68, cur + delta));
                    countEl.innerText = cur;
                }, 8000);
            }

            // Periodic live peer activity notifications (unobtrusive toast every 45s)
            const peerActivities = [
                "Priya Patel published a new VPC Kubernetes architecture guide!",
                "Rohan Verma completed today's PySpark 10M rows benchmark!",
                "Ananya Sen fine-tuned a custom Vision Transformer on Tech Indro Labs!",
                "Bittu Kumar completed a 14-day Daily Byte streak!",
                "Hawa Singh closed a buffer overflow CTF room."
            ];

            setInterval(() => {
                const randomAct = peerActivities[Math.floor(Math.random() * peerActivities.length)];
                showToast(randomAct);
            }, 45000);
        })();

        function toggleTheme() {
            const current = document.documentElement.getAttribute('data-theme');
            const target = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', target);
            localStorage.setItem('theme', target); localStorage.setItem('tiTheme', target); if (target !== 'dark') document.documentElement.removeAttribute('data-theme');
            const icon = document.getElementById('themeIcon');
            if (icon) {
                icon.setAttribute('data-lucide', target === 'dark' ? 'sun' : 'moon');
                if (window.lucide) lucide.createIcons();
            }
        }

(function initInspiroTheme() {
    const saved = localStorage.getItem('tiTheme') || localStorage.getItem('theme') || 'light';
    if (saved === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        const icon = document.getElementById('themeIcon');
        if (icon) {
            icon.setAttribute('data-lucide', 'sun');
            if (window.lucide) lucide.createIcons();
        }
    }
})();
