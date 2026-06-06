import { useState, useEffect, useRef, useCallback } from 'react';
import { router, usePage } from '@inertiajs/react';

/**
 * CommandPalette — VS Code-style Ctrl+K quick search & navigation.
 *
 * Features:
 *  - Fuzzy search across navigation items
 *  - Keyboard navigation (Arrow keys, Enter, Escape)
 *  - Groups: Pages, Settings, Security, Actions
 */

const ALL_ITEMS = [
    // ─── Pages ─────────────────────────────────────────
    { group: 'Pages', label: 'Dashboard', icon: 'fi fi-rr-house-blank', route: 'dashboard', keywords: 'home main overview analytics' },
    { group: 'Pages', label: 'Users', icon: 'fi fi-rr-users-alt', route: 'users.index', keywords: 'manage people members staff', permission: 'users.view' },
    { group: 'Pages', label: 'Create User', icon: 'fi fi-rr-user-add', route: 'users.create', keywords: 'add new user', permission: 'users.create' },
    { group: 'Pages', label: 'Roles & Permissions', icon: 'fi fi-rr-shield-check', route: 'roles.index', keywords: 'access control rbac', permission: 'roles.view' },
    { group: 'Pages', label: 'Notifications', icon: 'fi fi-rr-bell', route: 'notifications.index', keywords: 'alerts messages inbox' },
    { group: 'Pages', label: 'Announcements', icon: 'fi fi-rr-megaphone', route: 'announcements.index', keywords: 'broadcast news' },
    { group: 'Pages', label: 'Profile', icon: 'fi fi-rr-user', route: 'profile.edit', keywords: 'account my info avatar' },

    // ─── Settings ──────────────────────────────────────
    { group: 'Settings', label: 'General Settings', icon: 'fi fi-rr-settings-sliders', route: 'settings.general', keywords: 'site font timezone logo favicon', permission: 'settings.general' },
    { group: 'Settings', label: 'Theme Settings', icon: 'fi fi-rr-palette', route: 'settings.theme', keywords: 'color palette appearance', permission: 'settings.theme' },
    { group: 'Settings', label: 'Security Settings', icon: 'fi fi-rr-lock', route: 'settings.security', keywords: 'password policy throttle maintenance', permission: 'settings.general' },
    { group: 'Settings', label: 'System Health', icon: 'fi fi-rr-heart-rate', route: 'settings.health', keywords: 'health check database cache status', permission: 'settings.general' },
    { group: 'Settings', label: 'Database Backups', icon: 'fi fi-rr-database', route: 'settings.backups', keywords: 'backup restore sql export', permission: 'settings.backup' },
    { group: 'Settings', label: 'Activity Logs', icon: 'fi fi-rr-clipboard-list-check', route: 'activity-logs.index', keywords: 'audit trail history', permission: 'activity-logs.view' },
    { group: 'Settings', label: 'Email Logs', icon: 'fi fi-rr-envelope', route: 'email-logs.index', keywords: 'mail sent log', permission: 'activity-logs.view' },
    { group: 'Settings', label: 'Version', icon: 'fi fi-rr-code-branch', route: 'settings.version', keywords: 'changelog release history', permission: 'settings.version' },

    // ─── Security ──────────────────────────────────────
    { group: 'Security', label: 'Two-Factor Authentication', icon: 'fi fi-rr-shield-check', route: 'two-factor.index', keywords: '2fa totp authenticator' },
    { group: 'Security', label: 'Active Sessions', icon: 'fi fi-rr-computer', route: 'sessions.index', keywords: 'browser devices logged in' },
];

function fuzzyMatch(text, query) {
    const t = text.toLowerCase();
    const q = query.toLowerCase();
    if (t.includes(q)) return true;

    // Simple fuzzy: all chars of query appear in order in text
    let ti = 0;
    for (let qi = 0; qi < q.length; qi++) {
        const idx = t.indexOf(q[qi], ti);
        if (idx === -1) return false;
        ti = idx + 1;
    }
    return true;
}

export default function CommandPalette() {
    const { auth } = usePage().props;
    const permissions = auth?.permissions || [];
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef(null);
    const listRef = useRef(null);

    // Filter items based on permissions and search query
    const filteredItems = ALL_ITEMS.filter((item) => {
        // Permission check
        if (item.permission && !permissions.includes(item.permission)) return false;

        // Search filter
        if (!query) return true;
        const searchable = `${item.label} ${item.keywords || ''} ${item.group}`;
        return fuzzyMatch(searchable, query);
    });

    // Group filtered items
    const groups = {};
    filteredItems.forEach((item) => {
        if (!groups[item.group]) groups[item.group] = [];
        groups[item.group].push(item);
    });

    const flatItems = filteredItems;

    // Open/close with Ctrl+K
    useEffect(() => {
        const handler = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setOpen((prev) => !prev);
            }
            if (e.key === 'Escape' && open) {
                setOpen(false);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [open]);

    // Focus input when opened
    useEffect(() => {
        if (open) {
            setQuery('');
            setActiveIndex(0);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [open]);

    // Scroll active item into view
    useEffect(() => {
        if (listRef.current) {
            const active = listRef.current.querySelector('[data-active="true"]');
            if (active) {
                active.scrollIntoView({ block: 'nearest' });
            }
        }
    }, [activeIndex]);

    const navigate = useCallback((item) => {
        setOpen(false);
        try {
            router.visit(route(item.route));
        } catch (e) {
            console.error('Navigation failed:', e);
        }
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => Math.min(prev + 1, flatItems.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (flatItems[activeIndex]) {
                navigate(flatItems[activeIndex]);
            }
        }
    };

    // Reset active index when query changes
    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    if (!open) return null;

    let itemCounter = -1;

    return (
        <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh]" onClick={() => setOpen(false)}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm" />

            {/* Dialog */}
            <div
                className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl border border-gray-200 overflow-hidden animate-command-palette-in"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Search Input */}
                <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3">
                    <i className="fi fi-rr-search text-gray-400" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Search pages, settings, actions..."
                        className="flex-1 border-0 bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0"
                    />
                    <kbd className="hidden sm:inline-flex items-center rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[10px] font-medium text-gray-400">
                        ESC
                    </kbd>
                </div>

                {/* Results */}
                <div ref={listRef} className="max-h-72 overflow-y-auto py-2">
                    {flatItems.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                            <i className="fi fi-rr-search text-2xl text-gray-300" />
                            <p className="mt-2 text-sm text-gray-400">No results found for "{query}"</p>
                        </div>
                    ) : (
                        Object.entries(groups).map(([groupName, items]) => (
                            <div key={groupName}>
                                <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                    {groupName}
                                </p>
                                {items.map((item) => {
                                    itemCounter++;
                                    const idx = itemCounter;
                                    const isActive = idx === activeIndex;

                                    return (
                                        <button
                                            key={item.route}
                                            type="button"
                                            data-active={isActive}
                                            onClick={() => navigate(item)}
                                            onMouseEnter={() => setActiveIndex(idx)}
                                            className={
                                                'flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-75 ' +
                                                (isActive
                                                    ? 'bg-primary-50 text-primary-700'
                                                    : 'text-gray-700 hover:bg-gray-50')
                                            }
                                        >
                                            <i className={`${item.icon} text-base shrink-0 ${isActive ? 'text-primary-500' : 'text-gray-400'}`} />
                                            <span className="flex-1 text-left truncate">{item.label}</span>
                                            {isActive && (
                                                <span className="text-[10px] text-primary-400">
                                                    <i className="fi fi-rr-arrow-turn-down-left" /> Enter
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-gray-100 px-4 py-2 flex items-center justify-between text-[10px] text-gray-400">
                    <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                            <kbd className="rounded border border-gray-200 bg-gray-50 px-1 py-0.5 font-medium">↑↓</kbd>
                            Navigate
                        </span>
                        <span className="flex items-center gap-1">
                            <kbd className="rounded border border-gray-200 bg-gray-50 px-1 py-0.5 font-medium">↵</kbd>
                            Open
                        </span>
                        <span className="flex items-center gap-1">
                            <kbd className="rounded border border-gray-200 bg-gray-50 px-1 py-0.5 font-medium">Esc</kbd>
                            Close
                        </span>
                    </div>
                    <span>{flatItems.length} result{flatItems.length !== 1 ? 's' : ''}</span>
                </div>
            </div>
        </div>
    );
}
