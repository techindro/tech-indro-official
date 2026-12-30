/**
 * Tech Indro - Global Theme & Notification Center Engine
 * Supports: Instant Dark/Light Theme Switcher & Interactive In-App Notification Center
 */

(function () {
    // 1. Unified Theme Engine (synced via 'tiTheme' across all pages)
    function applyStoredTheme() {
        try {
            const saved = localStorage.getItem('tiTheme') || localStorage.getItem('theme');
            if (saved === 'dark') {
                document.documentElement.setAttribute('data-theme', 'dark');
                return 'dark';
            }
        } catch (e) {}
        document.documentElement.removeAttribute('data-theme');
        return 'light';
    }

    const initialMode = applyStoredTheme();

    window.toggleTheme = function () {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const next = isDark ? 'light' : 'dark';
        if (typeof window.setTiTheme === 'function') {
            window.setTiTheme(next);
        } else {
            if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
            else document.documentElement.removeAttribute('data-theme');
            try {
                localStorage.setItem('tiTheme', next);
                localStorage.setItem('theme', next);
            } catch (e) {}
        }
        updateThemeToggleIcons(next);
    };

    function updateThemeToggleIcons(mode) {
        const isDark = mode === 'dark';
        document.querySelectorAll('.ti-theme-global-btn, [data-ti-theme-toggle]').forEach(btn => {
            btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
            btn.title = isDark ? 'Switch to Light mode' : 'Switch to Dark mode';
            btn.innerHTML = isDark
                ? '<i data-lucide="sun" style="width:16px;height:16px;"></i>'
                : '<i data-lucide="moon" style="width:16px;height:16px;"></i>';
        });
        if (window.lucide) window.lucide.createIcons();
    }

    // 2. Notification Center State (Real API-backed, zero fake items)
    let liveNotifications = [];

    function getReadIds() {
        try {
            const raw = localStorage.getItem('tech_indro_read_notif_ids');
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function addReadIds(ids) {
        const merged = Array.from(new Set([...getReadIds(), ...ids])).slice(-200);
        localStorage.setItem('tech_indro_read_notif_ids', JSON.stringify(merged));
    }

    function formatRelativeTime(isoStr) {
        if (!isoStr) return 'Just now';
        const diffMs = Date.now() - new Date(isoStr).getTime();
        if (isNaN(diffMs) || diffMs < 60000) return 'Just now';
        const mins = Math.floor(diffMs / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        return `${days}d ago`;
    }

    function getNotifications() {
        const readSet = new Set(getReadIds());
        return liveNotifications.map(n => ({
            ...n,
            read: Boolean(n.read || readSet.has(n.id)),
            time: n.time || formatRelativeTime(n.createdAt),
            actionUrl: n.link || n.actionUrl || null,
            actionText: n.actionText || (n.link ? 'View' : null),
            icon: n.icon || (n.category === 'jobs' ? 'briefcase' : n.category === 'certificate' ? 'award' : 'bell'),
            iconColor: n.iconColor || '#EA5823'
        }));
    }

    function saveNotifications(notifs) {
        liveNotifications = notifs;
        updateNotificationUI();
    }

    async function fetchRealNotifications() {
        try {
            localStorage.removeItem('tech_indro_notifications');
            const res = await fetch('/api/notifications', { credentials: 'include' });
            if (!res.ok) return;
            const data = await res.json();
            if (data && Array.isArray(data.notifications)) {
                liveNotifications = data.notifications;
                updateNotificationUI();
            }
        } catch (e) {
            // Keep empty if offline
        }
    }

    window.markAllNotificationsRead = function () {
        const ids = liveNotifications.map(n => n.id).filter(Boolean);
        addReadIds(ids);
        liveNotifications = liveNotifications.map(n => ({ ...n, read: true }));
        updateNotificationUI();
        fetch('/api/notifications/read', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ markAll: true })
        }).catch(() => {});
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fetchRealNotifications);
    } else {
        fetchRealNotifications();
    }

    window.toggleNotificationDropdown = function (e) {
        if (e) e.stopPropagation();
        const dropdown = document.getElementById('notificationDropdown');
        if (!dropdown) return;
        const isShown = dropdown.classList.contains('show');
        if (isShown) {
            dropdown.classList.remove('show');
        } else {
            dropdown.classList.add('show');
            renderNotificationsList();
            window.markAllNotificationsRead();
        }
    };

    function renderNotificationsList() {
        const listEl = document.getElementById('notifList');
        if (!listEl) return;
        const notifs = getNotifications();

        if (notifs.length === 0) {
            listEl.innerHTML = `<div style="padding:28px 16px;text-align:center;color:var(--text-muted);font-size:0.88rem;">No notifications right now</div>`;
            return;
        }

        listEl.innerHTML = notifs.map(n => `
            <div class="notif-item ${n.read ? 'read' : 'unread'}" style="padding:14px 16px;border-bottom:1px solid var(--border);display:flex;gap:12px;align-items:flex-start;">
                <div style="width:34px;height:34px;border-radius:10px;background:rgba(255,107,53,0.1);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:${n.iconColor || 'var(--primary)'};">
                    <i data-lucide="${n.icon || 'bell'}" style="width:18px;height:18px;"></i>
                </div>
                <div style="flex:1;">
                    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:3px;">
                        <h4 style="margin:0;font-size:0.88rem;font-weight:700;color:var(--text-main);">${n.title}</h4>
                        <span style="font-size:0.75rem;color:var(--text-muted);">${n.time}</span>
                    </div>
                    <p style="margin:0 0 8px;font-size:0.82rem;color:var(--text-muted);line-height:1.45;">${n.message}</p>
                    ${n.actionUrl ? `
                        <a href="${n.actionUrl}" style="display:inline-flex;align-items:center;gap:4px;font-size:0.78rem;font-weight:700;color:var(--primary);text-decoration:none;">
                            ${n.actionText || 'View Details'} <i data-lucide="arrow-right" style="width:12px;height:12px;"></i>
                        </a>
                    ` : ''}
                </div>
            </div>
        `).join('');

        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    function updateNotificationUI() {
        const notifs = getNotifications();
        const unreadCount = notifs.filter(n => !n.read).length;
        const badges = document.querySelectorAll('.notif-badge-count');
        badges.forEach(badge => {
            if (unreadCount > 0) {
                badge.innerText = unreadCount;
                badge.style.display = 'inline-flex';
            } else {
                badge.style.display = 'none';
            }
        });
        renderNotificationsList();
    }

    // 3. Inject CSS Styles for Dropdown and Controls
    const styleTag = document.createElement('style');
    styleTag.innerHTML = `
        .header-controls-group {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            margin-left: 8px;
            position: relative;
            flex-shrink: 0;
        }
        .ti-nav-right .header-controls-group {
            margin-left: 0;
        }
        .btn-header-action {
            width: 38px;
            height: 38px;
            border-radius: 50%;
            background: var(--surface, #ffffff);
            border: 1px solid var(--border, #e2e8f0);
            color: var(--text-main, #0f172a);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            position: relative;
            transition: all 0.2s ease;
        }
        [data-theme="dark"] .btn-header-action {
            background: var(--surface, #1e293b);
            border-color: var(--border, #334155);
            color: var(--text-main, #FFFFFF);
        }
        .btn-header-action:hover {
            border-color: #FF8C00;
            transform: scale(1.05);
            box-shadow: 0 4px 12px rgba(255, 140, 0, 0.22);
        }
        .notif-badge-count {
            position: absolute;
            top: -3px;
            right: -3px;
            background: #ef4444;
            color: white;
            font-size: 0.68rem;
            font-weight: 800;
            width: 17px;
            height: 17px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid var(--surface, #ffffff);
        }
        @media (max-width: 640px) {
            .header-controls-group {
                margin-left: 0;
                gap: 4px;
            }
            .btn-header-action {
                width: 28px;
                height: 28px;
            }
            .notif-badge-count {
                width: 14px;
                height: 14px;
                font-size: 0.6rem;
                top: -2px;
                right: -2px;
            }
            .notification-dropdown-panel {
                position: fixed !important;
                top: 64px !important;
                left: 10px !important;
                right: 10px !important;
                width: auto !important;
                max-width: calc(100vw - 20px) !important;
            }
        }
        .notification-dropdown-panel {
            display: none;
            position: absolute;
            top: 50px;
            right: 0;
            width: 360px;
            max-width: 90vw;
            background: #ffffff;
            color: #0f172a;
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            box-shadow: 0 20px 50px rgba(15, 23, 42, 0.18);
            z-index: 99999;
            overflow: hidden;
            animation: fadeInSlide 0.2s ease forwards;
        }
        [data-theme="dark"] .notification-dropdown-panel {
            background: #1e293b;
            color: #FFFFFF;
            border-color: #334155;
        }
        .notification-dropdown-panel.show {
            display: block;
        }
        @keyframes fadeInSlide {
            from { opacity: 0; transform: translateY(-8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .notif-header {
            padding: 14px 18px;
            border-bottom: 1px solid var(--border);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: var(--surface);
        }
        .notif-header h3 {
            margin: 0;
            font-size: 0.95rem;
            font-weight: 800;
            color: var(--text-main);
        }
        .notif-btn-clear {
            background: transparent;
            border: none;
            color: var(--primary);
            font-size: 0.78rem;
            font-weight: 700;
            cursor: pointer;
            padding: 4px 8px;
            border-radius: 6px;
        }
        .notif-btn-clear:hover {
            background: rgba(255, 107, 53, 0.1);
        }
        .notif-items-container {
            max-height: 380px;
            overflow-y: auto;
        }
        .notif-item.unread {
            background: rgba(255, 107, 53, 0.04);
        }
    `;
    document.head.appendChild(styleTag);

    // 4. Header Injection / Wire-up
    function setupHeader() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || initialMode || 'light';

        // Check if controls container already exists
        if (document.getElementById('headerControlsGroup')) {
            updateThemeToggleIcons(currentTheme);
            updateNotificationUI();
            return;
        }

        // Check if page already has its own theme toggle
        const hasNativeThemeToggle = Boolean(
            document.querySelector('.ti-theme-pill, .theme-toggle-btn, [data-ti-theme-toggle]')
        );

        const themeToggleBtnMarkup = hasNativeThemeToggle
            ? ''
            : `<button type="button" class="btn-header-action ti-theme-global-btn" data-ti-theme-toggle onclick="window.toggleTheme()" aria-label="Toggle Dark Mode" title="Toggle Dark Mode">
                <i data-lucide="${currentTheme === 'dark' ? 'sun' : 'moon'}" style="width:15px;height:15px;"></i>
            </button>`;

        // Specialized placement for AI Mentor & Certificate Studio headers
        const aiMentorBar = document.querySelector('.stage-top-bar .bar-right');
        const certNav = document.querySelector('nav.cert-nav');
        const bittuStats = document.querySelector('.lingo-nav .gamify-stats');
        const tiNavRight = document.querySelector('header nav .ti-nav-right');
        const headerNav = document.querySelector('header nav') || document.querySelector('nav.top-nav');

        if (!aiMentorBar && !certNav && !bittuStats && !tiNavRight && !headerNav) return;

        // Create Header Controls Group
        const controlsGroup = document.createElement('div');
        controlsGroup.id = 'headerControlsGroup';
        controlsGroup.className = 'header-controls-group';

        controlsGroup.innerHTML = `
            ${themeToggleBtnMarkup}
            <!-- Notification Bell -->
            <button type="button" class="btn-header-action" onclick="window.toggleNotificationDropdown(event)" title="Notifications" aria-label="Notifications">
                <i data-lucide="bell" style="width:15px;height:15px;"></i>
                <span class="notif-badge-count" style="display:none;">0</span>
            </button>

            <!-- Notification Dropdown Panel -->
            <div class="notification-dropdown-panel" id="notificationDropdown">
                <div class="notif-header">
                    <h3>Notifications</h3>
                    <button class="notif-btn-clear" onclick="window.markAllNotificationsRead()">Mark all read</button>
                </div>
                <div class="notif-items-container" id="notifList"></div>
            </div>
        `;

        if (tiNavRight) {
            const loginEl = tiNavRight.querySelector('.ti-login-pill');
            if (loginEl) loginEl.insertAdjacentElement('beforebegin', controlsGroup);
            else tiNavRight.appendChild(controlsGroup);
        } else if (bittuStats) {
            const profileChip = document.getElementById('userProfileChip');
            if (profileChip) profileChip.insertAdjacentElement('beforebegin', controlsGroup);
            else bittuStats.appendChild(controlsGroup);
        } else if (aiMentorBar) {
            controlsGroup.innerHTML = themeToggleBtnMarkup;
            aiMentorBar.insertBefore(controlsGroup, aiMentorBar.lastElementChild || null);
        } else if (certNav) {
            controlsGroup.innerHTML = themeToggleBtnMarkup;
            const dlBtn = certNav.querySelector('.btn-download-pdf');
            if (dlBtn) dlBtn.insertAdjacentElement('beforebegin', controlsGroup);
            else certNav.appendChild(controlsGroup);
        } else if (headerNav) {
            const hamburger = headerNav.querySelector('.hamburger');
            if (hamburger) {
                hamburger.insertAdjacentElement('beforebegin', controlsGroup);
            } else {
                headerNav.appendChild(controlsGroup);
            }
        }

        updateThemeToggleIcons(currentTheme);
        updateNotificationUI();

        // Close dropdown when clicking outside
        document.addEventListener('click', function (e) {
            const dropdown = document.getElementById('notificationDropdown');
            if (dropdown && dropdown.classList.contains('show')) {
                if (!controlsGroup.contains(e.target)) {
                    dropdown.classList.remove('show');
                }
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupHeader);
    } else {
        setupHeader();
    }
})();
