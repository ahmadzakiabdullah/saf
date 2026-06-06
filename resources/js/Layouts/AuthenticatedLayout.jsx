import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import SecondarySidebar from '@/Components/SecondarySidebar';
import CommandPalette from '@/Components/CommandPalette';
import MobileBottomNav from '@/Components/MobileBottomNav';
import { useToast } from '@/Components/Toast';
import { Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const { auth, notifications: notifData, flash } = usePage().props;
    const user = auth.user;
    const permissions = auth.permissions || [];
    const [liveUnread, setLiveUnread] = useState(notifData?.unread_count ?? 0);
    const unreadCount = liveUnread;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [bellOpen, setBellOpen] = useState(false);
    const [bellItems, setBellItems] = useState([]);
    const [bellLoading, setBellLoading] = useState(false);
    const [toastNotif, setToastNotif] = useState(null);
    const bellRef = useRef(null);
    const [activeSecondary, setActiveSecondary] = useState(() => {
        if (typeof window !== 'undefined') {
            try {
                if (route().current('users.*') || route().current('faculties.*') || route().current('sports.*') || route().current('editions.*')) return 'generals';
                if (route().current('participations.*') || route().current('registrations.*') || route().current('approvals.*')) return 'faculty';
                if (route().current('matches.*') || route().current('medals.*')) return 'competition';
                if (route().current('two-factor.*') || route().current('sessions.*')) return 'security';
                if (route().current('activity-logs.*') || route().current('email-logs.*') || route().current('settings.*') || route().current('settings.version') || route().current('roles.*')) return 'settings';
            } catch (e) {}
        }
        return null;
    });
    const [collapsed, setCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('sidebar-collapsed') === 'true';
        }
        return false;
    });

    const toggleCollapse = () => {
        const next = !collapsed;
        setCollapsed(next);
        localStorage.setItem('sidebar-collapsed', String(next));
    };

    const toggleSecondary = (key) => {
        setActiveSecondary(activeSecondary === key ? null : key);
    };

    const secondaryOpen = activeSecondary !== null;

    // Primary sidebar width in px for secondary sidebar positioning
    const primaryWidthPx = collapsed ? 64 : 256; // w-16 = 64px, w-64 = 256px
    const secondaryWidthRem = 14; // w-56 = 14rem = 224px

    // ─── Bell dropdown logic ─────────────────────────────
    // Sync unread count when Inertia props refresh
    useEffect(() => {
        setLiveUnread(notifData?.unread_count ?? 0);
    }, [notifData?.unread_count]);

    // ─── Real-time notifications via Laravel Echo ────────
    useEffect(() => {
        if (!window.Echo || !user?.id) return;

        const channel = window.Echo.private(`App.Models.User.${user.id}`);

        channel.notification((notification) => {
            // Increment badge count
            setLiveUnread((prev) => prev + 1);

            // Show toast notification
            setToastNotif({
                id: notification.id,
                title: notification.title ?? 'New Notification',
                body: notification.body ?? '',
                type: notification.type ?? 'info',
                action_url: notification.action_url ?? null,
            });

            // Auto-dismiss toast after 5 seconds
            setTimeout(() => setToastNotif(null), 5000);

            // If bell dropdown is open, refresh it
            if (bellOpen) fetchBellItems();
        });

        return () => {
            window.Echo.leave(`App.Models.User.${user.id}`);
        };
    }, [user?.id]);

    const fetchBellItems = async () => {
        if (bellLoading) return;
        setBellLoading(true);
        try {
            const res = await fetch(route('notifications.dropdown'), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            const data = await res.json();
            setBellItems(data.notifications || []);
        } catch (e) {
            console.error('Failed to fetch notifications', e);
        } finally {
            setBellLoading(false);
        }
    };

    const toggleBell = () => {
        const next = !bellOpen;
        setBellOpen(next);
        if (next) fetchBellItems();
    };

    // Close bell on outside click
    useEffect(() => {
        const handler = (e) => {
            if (bellRef.current && !bellRef.current.contains(e.target)) {
                setBellOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // ─── Flash → Toast auto-consumer ─────────────────────
    let toastCtx = null;
    try { toastCtx = useToast(); } catch (e) {}
    useEffect(() => {
        if (!toastCtx) return;
        if (flash?.success) toastCtx.toast.success(flash.success);
        if (flash?.error) toastCtx.toast.error(flash.error);
        if (flash?.warning) toastCtx.toast.warning(flash.warning);
        if (flash?.info) toastCtx.toast.info(flash.info);
    }, [flash?.success, flash?.error, flash?.warning, flash?.info]);

    return (
        <div className="min-h-screen bg-gray-100 lg:pb-0 pb-14">
            {/* Command Palette */}
            <CommandPalette />

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-gray-600/75 transition-opacity lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={
                    'fixed inset-y-0 left-0 z-50 flex flex-col bg-white shadow-lg transition-all duration-300 ease-in-out lg:translate-x-0 ' +
                    (collapsed ? 'lg:w-16 ' : 'lg:w-64 ') +
                    (sidebarOpen ? 'w-64 translate-x-0' : '-translate-x-full')
                }
            >
                {/* Logo */}
                <div className={'flex h-16 shrink-0 items-center border-b border-gray-200 ' + (collapsed ? 'justify-center px-2' : 'px-6')}>
                    <Link href="/" className="flex items-center gap-2">
                        <ApplicationLogo className={'fill-current text-gray-800 ' + (collapsed ? 'h-7 w-7' : 'h-8 w-auto')} />
                    </Link>
                    {/* Close button for mobile */}
                    <button
                        className="ml-auto rounded-md p-1 text-gray-400 hover:text-gray-600 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Navigation */}
                <nav className={'flex flex-1 flex-col overflow-y-auto py-4 ' + (collapsed ? 'px-2' : 'px-4')}>
                    <div className="space-y-1">
                        {!collapsed && (
                            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                                Menu
                            </p>
                        )}

                        {/* Dashboard */}
                        <Link
                            href={route('dashboard')}
                            title={collapsed ? 'Dashboard' : undefined}
                            className={
                                'flex items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                                (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                                ' ' +
                                (route().current('dashboard')
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                            }
                        >
                            <i className="fi fi-rr-house-blank text-base shrink-0" />
                            {!collapsed && <span className="truncate">Dashboard</span>}
                        </Link>

                        {/* Generals (Users, Events, Faculties, Sports) */}
                        {(permissions.includes('users.view') || permissions.includes('faculties.view') || permissions.includes('sports.view') || permissions.includes('editions.view')) && (
                            <button
                                type="button"
                                onClick={() => toggleSecondary('generals')}
                                title={collapsed ? 'Generals' : undefined}
                                className={
                                    'flex w-full items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                                    (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                                    ' ' +
                                    (route().current('users.*') || route().current('faculties.*') || route().current('sports.*') || route().current('editions.*') || activeSecondary === 'generals'
                                        ? 'bg-primary-50 text-primary-700'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                                }
                            >
                                <i className="fi fi-rr-apps text-base shrink-0" />
                                {!collapsed && (
                                    <>
                                        <span className="flex-1 truncate text-left">Generals</span>
                                        <i className={'fi text-xs transition-transform duration-200 ' + (activeSecondary === 'generals' ? 'fi-rr-angle-small-down' : 'fi-rr-angle-small-right')} />
                                    </>
                                )}
                            </button>
                        )}

                        {/* Announcements */}
                        <Link
                            href={route('announcements.index')}
                            title={collapsed ? 'Announcements' : undefined}
                            className={
                                'flex items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                                (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                                ' ' +
                                (route().current('announcements.*')
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                            }
                        >
                            <i className="fi fi-rr-megaphone text-base shrink-0" />
                            {!collapsed && <span className="truncate">Announcements</span>}
                        </Link>

                        {/* Faculty Management (Manager: Sport Selection, Dean: Approvals) */}
                        {(permissions.includes('registrations.view') || permissions.includes('approvals.view')) && (
                            <button
                                type="button"
                                onClick={() => toggleSecondary('faculty')}
                                title={collapsed ? 'Faculty' : undefined}
                                className={
                                    'flex w-full items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                                    (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                                    ' ' +
                                    (route().current('participations.*') || route().current('approvals.*') || activeSecondary === 'faculty'
                                        ? 'bg-primary-50 text-primary-700'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                                }
                            >
                                <i className="fi fi-rr-graduation-cap text-base shrink-0" />
                                {!collapsed && (
                                    <>
                                        <span className="flex-1 truncate text-left">Faculty</span>
                                        <i className={'fi text-xs transition-transform duration-200 ' + (activeSecondary === 'faculty' ? 'fi-rr-angle-small-down' : 'fi-rr-angle-small-right')} />
                                    </>
                                )}
                            </button>
                        )}

                        {/* Competition (Matches & Results) */}
                        {(permissions.includes('matches.view') || permissions.includes('medals.view')) && (
                            <button
                                type="button"
                                onClick={() => toggleSecondary('competition')}
                                title={collapsed ? 'Competition' : undefined}
                                className={
                                    'flex w-full items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                                    (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                                    ' ' +
                                    (route().current('matches.*') || route().current('medals.*') || activeSecondary === 'competition'
                                        ? 'bg-primary-50 text-primary-700'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                                }
                            >
                                <i className="fi fi-rr-calendar-lines text-base shrink-0" />
                                {!collapsed && (
                                    <>
                                        <span className="flex-1 truncate text-left">Competition</span>
                                        <i className={'fi text-xs transition-transform duration-200 ' + (activeSecondary === 'competition' ? 'fi-rr-angle-small-down' : 'fi-rr-angle-small-right')} />
                                    </>
                                )}
                            </button>
                        )}

                        {/* Security */}
                        <button
                            type="button"
                            onClick={() => toggleSecondary('security')}
                            title={collapsed ? 'Security' : undefined}
                            className={
                                'flex w-full items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                                (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                                ' ' +
                                (route().current('two-factor.*') || route().current('sessions.*') || activeSecondary === 'security'
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                            }
                        >
                            <i className="fi fi-rr-shield text-base shrink-0" />
                            {!collapsed && (
                                <>
                                    <span className="flex-1 truncate text-left">Security</span>
                                    <i className={'fi text-xs transition-transform duration-200 ' + (activeSecondary === 'security' ? 'fi-rr-angle-small-down' : 'fi-rr-angle-small-right')} />
                                </>
                            )}
                        </button>

                        {/* Settings (show only if user has any settings-related permission) */}
                        {(permissions.includes('settings.general') || permissions.includes('settings.theme') || permissions.includes('settings.version') || permissions.includes('settings.backup') || permissions.includes('activity-logs.view') || permissions.includes('roles.view')) && (
                            <button
                                type="button"
                                onClick={() => toggleSecondary('settings')}
                                title={collapsed ? 'Settings' : undefined}
                                className={
                                    'flex w-full items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                                    (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                                    ' ' +
                                    (route().current('activity-logs.*') || route().current('email-logs.*') || route().current('settings.*') || route().current('roles.*') || activeSecondary === 'settings'
                                        ? 'bg-primary-50 text-primary-700'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                                }
                            >
                                <i className="fi fi-rr-settings text-base shrink-0" />
                                {!collapsed && (
                                    <>
                                        <span className="flex-1 truncate text-left">Settings</span>
                                        <i className={'fi text-xs transition-transform duration-200 ' + (activeSecondary === 'settings' ? 'fi-rr-angle-small-down' : 'fi-rr-angle-small-right')} />
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    <div className="mt-auto space-y-1 border-t border-gray-200 pt-4">
                        {!collapsed && (
                            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                                Account
                            </p>
                        )}
                        <Link
                            href={route('profile.edit')}
                            title={collapsed ? 'Profile' : undefined}
                            className={
                                'flex items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                                (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                                ' ' +
                                (route().current('profile.edit')
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                            }
                        >
                            <i className="fi fi-rr-user text-base shrink-0" />
                            {!collapsed && <span className="truncate">Profile</span>}
                        </Link>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            title={collapsed ? 'Log Out' : undefined}
                            className={
                                'flex w-full items-center rounded-lg text-sm font-medium transition-all duration-150 text-gray-600 hover:bg-gray-50 hover:text-gray-900 ' +
                                (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2')
                            }
                        >
                            <i className="fi fi-rr-sign-out-alt text-base shrink-0" />
                            {!collapsed && <span className="truncate">Log Out</span>}
                        </Link>
                    </div>
                </nav>

                {/* Collapse toggle button (desktop only) */}
                <div className="hidden border-t border-gray-200 lg:block">
                    <button
                        onClick={toggleCollapse}
                        className={'flex w-full items-center text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600 ' + (collapsed ? 'justify-center p-3' : 'gap-3 px-6 py-3')}
                        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        <i className={'fi text-base ' + (collapsed ? 'fi-rr-arrow-small-right' : 'fi-rr-arrow-small-left')} />
                        {!collapsed && <span className="text-xs font-medium">Collapse</span>}
                    </button>
                </div>

                {/* User info at bottom */}
                <div className={'border-t border-gray-200 ' + (collapsed ? 'p-2' : 'p-4')}>
                    <div className={'flex items-center ' + (collapsed ? 'justify-center' : 'gap-3')}>
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        {!collapsed && (
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-gray-900">{user.name}</p>
                                <p className="truncate text-xs text-gray-500">{user.email}</p>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* Secondary Sidebar for Generals */}
            {(permissions.includes('users.view') || permissions.includes('faculties.view') || permissions.includes('sports.view') || permissions.includes('editions.view')) && (
                <SecondarySidebar
                    open={activeSecondary === 'generals'}
                    onClose={() => setActiveSecondary(null)}
                    title="Generals"
                    primaryWidth={primaryWidthPx}
                    items={[
                        ...(permissions.includes('users.view') ? [{
                            label: 'Users',
                            href: route('users.index'),
                            icon: 'fi fi-rr-users-alt',
                            active: route().current('users.*'),
                        }] : []),
                        ...(permissions.includes('editions.view') ? [{
                            label: 'Editions',
                            href: route('editions.index'),
                            icon: 'fi fi-rr-calendar',
                            active: route().current('editions.*'),
                        }] : []),
                        ...(permissions.includes('faculties.view') ? [{
                            label: 'Faculties',
                            href: route('faculties.index'),
                            icon: 'fi fi-rr-building',
                            active: route().current('faculties.*'),
                        }] : []),
                        ...(permissions.includes('sports.view') ? [{
                            label: 'Sports',
                            href: route('sports.index'),
                            icon: 'fi fi-rr-trophy',
                            active: route().current('sports.*'),
                        }] : []),
                    ]}
                />
            )}

            {/* Secondary Sidebar for Security */}
            <SecondarySidebar
                open={activeSecondary === 'security'}
                onClose={() => setActiveSecondary(null)}
                title="Security"
                primaryWidth={primaryWidthPx}
                items={[
                    {
                        label: 'Two-Factor Auth',
                        href: route('two-factor.index'),
                        icon: 'fi fi-rr-shield-check',
                        active: route().current('two-factor.*'),
                    },
                    {
                        label: 'Active Sessions',
                        href: route('sessions.index'),
                        icon: 'fi fi-rr-computer',
                        active: route().current('sessions.*'),
                    },
                ]}
            />

            {/* Secondary Sidebar for Faculty */}
            {(permissions.includes('registrations.view') || permissions.includes('approvals.view')) && (
                <SecondarySidebar
                    open={activeSecondary === 'faculty'}
                    onClose={() => setActiveSecondary(null)}
                    title="Faculty"
                    primaryWidth={primaryWidthPx}
                    items={[
                        ...(permissions.includes('registrations.view') ? [{
                            label: 'Sport Selection',
                            href: route('participations.index'),
                            icon: 'fi fi-rr-trophy',
                            active: route().current('participations.index') || route().current('participations.export-confirmation'),
                        }] : []),
                        ...(permissions.includes('registrations.edit') ? [{
                            label: 'Registration',
                            href: route('registrations.index'),
                            icon: 'fi fi-rr-clipboard-list',
                            active: route().current('registrations.*') || route().current('participations.register') || route().current('participations.export-pdf'),
                        }] : []),
                        ...(permissions.includes('approvals.view') ? [{
                            label: 'Approvals',
                            href: route('approvals.index'),
                            icon: 'fi fi-rr-badge-check',
                            active: route().current('approvals.*'),
                        }] : []),
                    ]}
                />
            )}

            {/* Secondary Sidebar for Competition */}
            {(permissions.includes('matches.view') || permissions.includes('medals.view')) && (
                <SecondarySidebar
                    open={activeSecondary === 'competition'}
                    onClose={() => setActiveSecondary(null)}
                    title="Competition"
                    primaryWidth={primaryWidthPx}
                    items={[
                        ...(permissions.includes('matches.view') ? [{
                            label: 'Matches',
                            href: route('matches.index'),
                            icon: 'fi fi-rr-calendar-lines',
                            active: route().current('matches.index') || route().current('matches.create') || route().current('matches.edit'),
                        }] : []),
                        ...(permissions.includes('matches.view') ? [{
                            label: 'Results',
                            href: route('matches.results'),
                            icon: 'fi fi-rr-chart-histogram',
                            active: route().current('matches.results'),
                        }] : []),
                        ...(permissions.includes('medals.view') ? [{
                            label: 'Medal Tally',
                            href: route('medals.index'),
                            icon: 'fi fi-rr-medal',
                            active: route().current('medals.*'),
                        }] : []),
                    ]}
                />
            )}

            {/* Secondary Sidebar for Settings (permission-filtered) */}
            {(permissions.includes('settings.general') || permissions.includes('settings.theme') || permissions.includes('settings.version') || permissions.includes('settings.backup') || permissions.includes('activity-logs.view') || permissions.includes('roles.view')) && (
                <SecondarySidebar
                    open={activeSecondary === 'settings'}
                    onClose={() => setActiveSecondary(null)}
                    title="Settings"
                    primaryWidth={primaryWidthPx}
                    items={[
                        ...(permissions.includes('roles.view') ? [{
                            label: 'Roles & Permissions',
                            href: route('roles.index'),
                            icon: 'fi fi-rr-key',
                            active: route().current('roles.*'),
                        }] : []),
                        ...(permissions.includes('settings.general') ? [{
                            label: 'General',
                            href: route('settings.general'),
                            icon: 'fi fi-rr-settings-sliders',
                            active: route().current('settings.general'),
                        }] : []),
                        ...(permissions.includes('settings.theme') ? [{
                            label: 'Themes',
                            href: route('settings.theme'),
                            icon: 'fi fi-rr-palette',
                            active: route().current('settings.theme'),
                        }] : []),
                        ...(permissions.includes('settings.general') ? [{
                            label: 'Security',
                            href: route('settings.security'),
                            icon: 'fi fi-rr-lock',
                            active: route().current('settings.security*'),
                        }] : []),
                        ...(permissions.includes('settings.general') ? [{
                            label: 'Health Check',
                            href: route('settings.health'),
                            icon: 'fi fi-rr-heart-rate',
                            active: route().current('settings.health'),
                        }] : []),
                        ...(permissions.includes('settings.backup') ? [{
                            label: 'Backups',
                            href: route('settings.backups'),
                            icon: 'fi fi-rr-database',
                            active: route().current('settings.backups*'),
                        }] : []),
                        ...(permissions.includes('activity-logs.view') ? [{
                            label: 'Activity Logs',
                            href: route('activity-logs.index'),
                            icon: 'fi fi-rr-clipboard-list-check',
                            active: route().current('activity-logs.index'),
                        }] : []),
                        ...(permissions.includes('activity-logs.view') ? [{
                            label: 'Email Logs',
                            href: route('email-logs.index'),
                            icon: 'fi fi-rr-envelope',
                            active: route().current('email-logs.*'),
                        }] : []),
                        ...(permissions.includes('settings.version') ? [{
                            label: 'Version',
                            href: route('settings.version'),
                            icon: 'fi fi-rr-code-branch',
                            active: route().current('settings.version'),
                        }] : []),
                    ]}
                />
            )}

            {/* Main content */}
            <div
                className="flex min-h-screen flex-col transition-all duration-300 max-lg:pl-0"
                style={{ paddingLeft: `${(collapsed ? 4 : 16) + (secondaryOpen ? secondaryWidthRem : 0)}rem` }}
            >
                {/* Top bar for mobile */}
                <div className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-4 shadow-sm lg:hidden">
                    <button
                        type="button"
                        className="-m-2.5 p-2.5 text-gray-700"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                        </svg>
                    </button>
                    <Link href="/">
                        <ApplicationLogo className="h-8 w-auto fill-current text-gray-800" />
                    </Link>
                </div>

                {/* Desktop top bar */}
                <div className="hidden h-16 items-center justify-between border-b border-gray-200 bg-white px-6 lg:flex">
                    <button
                        type="button"
                        onClick={() => {
                            // Trigger Ctrl+K
                            window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
                        }}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-400 transition hover:border-gray-300 hover:bg-gray-100 hover:text-gray-500"
                    >
                        <i className="fi fi-rr-search text-xs" />
                        <span>Search...</span>
                        <kbd className="ml-4 rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-gray-400">
                            Ctrl+K
                        </kbd>
                    </button>
                    <div className="flex items-center gap-3">
                        {/* Bell icon */}
                        <div className="relative" ref={bellRef}>
                            <button
                                onClick={toggleBell}
                                className="relative rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                                title="Notifications"
                            >
                                <i className="fi fi-rr-bell text-lg" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {/* Notification dropdown */}
                            {bellOpen && (
                                <div className="absolute right-0 top-full mt-2 w-96 rounded-xl border border-gray-200 bg-white shadow-xl z-50">
                                    <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                                        <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                                        <div className="flex items-center gap-2">
                                            {unreadCount > 0 && (
                                                <button
                                                    onClick={() => {
                                                        router.post(route('notifications.read-all'), {}, {
                                                            preserveScroll: true,
                                                            onSuccess: () => fetchBellItems(),
                                                        });
                                                    }}
                                                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                                                >
                                                    Mark all as read
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="max-h-80 overflow-y-auto">
                                        {bellLoading && (
                                            <div className="flex items-center justify-center py-8">
                                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
                                            </div>
                                        )}
                                        {!bellLoading && bellItems.length === 0 && (
                                            <div className="py-8 text-center">
                                                <i className="fi fi-rr-bell-slash text-2xl text-gray-300" />
                                                <p className="text-sm text-gray-400 mt-2">No notifications</p>
                                            </div>
                                        )}
                                        {!bellLoading && bellItems.map((n) => {
                                            const typeIcons = {
                                                info: 'fi fi-rr-info bg-blue-100 text-blue-600',
                                                success: 'fi fi-rr-check bg-green-100 text-green-600',
                                                warning: 'fi fi-rr-exclamation bg-yellow-100 text-yellow-600',
                                                danger: 'fi fi-rr-cross-circle bg-red-100 text-red-600',
                                                announcement: 'fi fi-rr-megaphone bg-purple-100 text-purple-600',
                                            };
                                            const iconClass = typeIcons[n.type] || typeIcons.info;
                                            return (
                                                <div
                                                    key={n.id}
                                                    className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${!n.read_at ? 'bg-primary-50/30' : ''}`}
                                                    onClick={() => {
                                                        if (!n.read_at) {
                                                            router.post(route('notifications.read', n.id), {}, { preserveScroll: true });
                                                        }
                                                        if (n.action_url) {
                                                            setBellOpen(false);
                                                            router.visit(n.action_url);
                                                        }
                                                    }}
                                                >
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconClass.split(' ').slice(1).join(' ')}`}>
                                                        <i className={`${iconClass.split(' ')[0]} ${iconClass.split(' ')[1]} text-xs`} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className={`text-sm truncate ${!n.read_at ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{n.title}</p>
                                                        <p className="text-xs text-gray-400 truncate">{n.body}</p>
                                                        <p className="text-xs text-gray-300 mt-0.5">{n.time_ago}</p>
                                                    </div>
                                                    {!n.read_at && (
                                                        <span className="mt-1.5 h-2 w-2 rounded-full bg-primary-500 shrink-0" />
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="border-t border-gray-100 px-4 py-2.5">
                                        <Link
                                            href={route('notifications.index')}
                                            onClick={() => setBellOpen(false)}
                                            className="block text-center text-xs font-medium text-primary-600 hover:text-primary-700"
                                        >
                                            View All Notifications →
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* User dropdown */}
                        <Dropdown>
                        <Dropdown.Trigger>
                            <span className="inline-flex rounded-md">
                                <button
                                    type="button"
                                    className="inline-flex items-center rounded-md border border-transparent bg-white px-3 py-2 text-sm font-medium leading-4 text-gray-500 transition duration-150 ease-in-out hover:text-gray-700 focus:outline-none"
                                >
                                    {user.name}
                                    <svg
                                        className="-me-0.5 ms-2 h-4 w-4"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </button>
                            </span>
                        </Dropdown.Trigger>
                        <Dropdown.Content>
                            <Dropdown.Link href={route('profile.edit')}>
                                Profile
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route('logout')}
                                method="post"
                                as="button"
                            >
                                Log Out
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                    </div>
                </div>

                {header && (
                    <header className="bg-white shadow">
                        <div className="px-4 py-6 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                <main className="flex-1 animate-fade-in-up">{children}</main>

                <footer className="border-t border-gray-200 bg-white">
                    <div className="flex items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Copyright &copy;{new Date().getFullYear()}
                        </p>
                        <nav className="flex items-center gap-6">
                            <a href="#" className="text-xs font-semibold uppercase tracking-wider text-gray-400 transition-colors hover:text-gray-600">Help</a>
                            <a href="#" className="text-xs font-semibold uppercase tracking-wider text-gray-400 transition-colors hover:text-gray-600">Terms</a>
                            <a href="#" className="text-xs font-semibold uppercase tracking-wider text-gray-400 transition-colors hover:text-gray-600">Privacy</a>
                        </nav>
                    </div>
                </footer>
            </div>

            {/* ─── Real-time Toast Notification ────────────────── */}
            {toastNotif && (
                <div className="fixed bottom-6 right-6 z-[9999] animate-slide-in-right">
                    <div
                        className={
                            'flex w-80 items-start gap-3 rounded-xl border p-4 shadow-2xl backdrop-blur-sm cursor-pointer ' +
                            (toastNotif.type === 'danger' || toastNotif.type === 'urgent'
                                ? 'border-red-200 bg-red-50/95 text-red-800'
                                : toastNotif.type === 'warning' || toastNotif.type === 'high'
                                ? 'border-amber-200 bg-amber-50/95 text-amber-800'
                                : toastNotif.type === 'success'
                                ? 'border-emerald-200 bg-emerald-50/95 text-emerald-800'
                                : 'border-primary-200 bg-primary-50/95 text-primary-800')
                        }
                        onClick={() => {
                            setToastNotif(null);
                            if (toastNotif.action_url) {
                                router.visit(toastNotif.action_url);
                            }
                        }}
                    >
                        <div className="mt-0.5 shrink-0">
                            <i className={
                                'fi text-lg ' +
                                (toastNotif.type === 'announcement'
                                    ? 'fi-rr-megaphone'
                                    : toastNotif.type === 'danger' || toastNotif.type === 'urgent'
                                    ? 'fi-rr-triangle-warning'
                                    : toastNotif.type === 'warning' || toastNotif.type === 'high'
                                    ? 'fi-rr-exclamation'
                                    : toastNotif.type === 'success'
                                    ? 'fi-rr-check-circle'
                                    : 'fi-rr-bell-ring')
                            } />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold truncate">{toastNotif.title}</p>
                            {toastNotif.body && (
                                <p className="mt-0.5 text-xs opacity-75 line-clamp-2">{toastNotif.body}</p>
                            )}
                        </div>
                        <button
                            className="shrink-0 rounded-md p-0.5 opacity-60 hover:opacity-100 transition-opacity"
                            onClick={(e) => { e.stopPropagation(); setToastNotif(null); }}
                        >
                            <i className="fi fi-rr-cross-small text-sm" />
                        </button>
                    </div>
                </div>
            )}

            {/* Mobile Bottom Navigation */}
            <MobileBottomNav />
        </div>
    );
}
