import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';

/**
 * MobileBottomNav — Sticky bottom navigation bar for mobile screens.
 *
 * Shown only on screens < lg (1024px). Hidden on desktop.
 * Shows 5 primary navigation items with active state.
 */
export default function MobileBottomNav() {
    const { auth } = usePage().props;
    const permissions = auth?.permissions || [];
    const [currentRoute, setCurrentRoute] = useState('');

    useEffect(() => {
        try {
            if (route().current('dashboard')) setCurrentRoute('dashboard');
            else if (route().current('users.*') || route().current('roles.*')) setCurrentRoute('users');
            else if (route().current('notifications.*') || route().current('announcements.*')) setCurrentRoute('notifications');
            else if (route().current('settings.*') || route().current('activity-logs.*') || route().current('email-logs.*')) setCurrentRoute('settings');
            else if (route().current('profile.*')) setCurrentRoute('profile');
            else setCurrentRoute('');
        } catch (e) {}
    }, []);

    const items = [
        {
            label: 'Home',
            icon: 'fi-rr-house-blank',
            href: route('dashboard'),
            active: currentRoute === 'dashboard',
        },
        ...(permissions.includes('users.view') ? [{
            label: 'Users',
            icon: 'fi-rr-users-alt',
            href: route('users.index'),
            active: currentRoute === 'users',
        }] : []),
        {
            label: 'Alerts',
            icon: 'fi-rr-bell',
            href: route('notifications.index'),
            active: currentRoute === 'notifications',
        },
        ...((permissions.includes('settings.general') || permissions.includes('settings.theme') || permissions.includes('settings.version') || permissions.includes('settings.backup') || permissions.includes('activity-logs.view')) ? [{
            label: 'Settings',
            icon: 'fi-rr-settings',
            href: permissions.includes('settings.general') ? route('settings.general') : (permissions.includes('activity-logs.view') ? route('activity-logs.index') : route('settings.version')),
            active: currentRoute === 'settings',
        }] : []),
        {
            label: 'Profile',
            icon: 'fi-rr-user',
            href: route('profile.edit'),
            active: currentRoute === 'profile',
        },
    ];

    // Max 5 items
    const displayItems = items.slice(0, 5);

    return (
        <nav className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] lg:hidden safe-area-bottom">
            <div className="flex items-center justify-around h-14 px-1">
                {displayItems.map((item) => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={
                            'flex flex-col items-center justify-center gap-0.5 w-full h-full transition-colors duration-150 rounded-lg ' +
                            (item.active
                                ? 'text-primary-600'
                                : 'text-gray-400 active:text-gray-600')
                        }
                    >
                        <i className={`fi ${item.icon} text-lg`} />
                        <span className="text-[10px] font-medium leading-none">{item.label}</span>
                        {item.active && (
                            <span className="absolute bottom-1 h-0.5 w-5 rounded-full bg-primary-500" />
                        )}
                    </Link>
                ))}
            </div>
        </nav>
    );
}
