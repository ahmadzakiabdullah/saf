import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const TYPE_STYLES = {
    info: { icon: 'fi fi-rr-info', bg: 'bg-blue-100 text-blue-600' },
    success: { icon: 'fi fi-rr-check', bg: 'bg-green-100 text-green-600' },
    warning: { icon: 'fi fi-rr-exclamation', bg: 'bg-yellow-100 text-yellow-600' },
    danger: { icon: 'fi fi-rr-cross-circle', bg: 'bg-red-100 text-red-600' },
    announcement: { icon: 'fi fi-rr-megaphone', bg: 'bg-purple-100 text-purple-600' },
};

function NotificationItem({ notification, onRead, onDelete }) {
    const style = TYPE_STYLES[notification.type] || TYPE_STYLES.info;
    const isUnread = !notification.read_at;

    return (
        <div className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
            isUnread ? 'bg-primary-50/40 border-primary-100' : 'bg-white border-gray-100 hover:bg-gray-50'
        }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.bg}`}>
                <i className={`${style.icon} text-base`} />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className={`text-sm ${isUnread ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                            {notification.title}
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">{notification.body}</p>
                        <p className="text-xs text-gray-400 mt-1">{notification.time_ago}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                        {isUnread && (
                            <button
                                onClick={() => onRead(notification.id)}
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-primary-600 transition-colors"
                                title="Mark as read"
                            >
                                <i className="fi fi-rr-check text-xs" />
                            </button>
                        )}
                        {notification.action_url && (
                            <Link
                                href={notification.action_url}
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-primary-600 transition-colors"
                                title={notification.action_label || 'View'}
                            >
                                <i className="fi fi-rr-arrow-right text-xs" />
                            </Link>
                        )}
                        <button
                            onClick={() => onDelete(notification.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                            title="Delete"
                        >
                            <i className="fi fi-rr-trash text-xs" />
                        </button>
                    </div>
                </div>
            </div>
            {isUnread && <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-primary-500 shrink-0" />}
        </div>
    );
}

function PreferencesSection({ preferences, onSave }) {
    const [prefs, setPrefs] = useState({
        in_app: preferences?.in_app ?? true,
        email: preferences?.email ?? true,
        email_announcements: preferences?.email_announcements ?? false,
    });

    const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

    const save = () => {
        onSave(prefs);
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
            <div className="flex items-center gap-2.5">
                <i className="fi fi-rr-settings-sliders text-primary-500" />
                <h3 className="text-sm font-semibold text-gray-900">Notification Preferences</h3>
            </div>

            <div className="space-y-3">
                {[
                    { key: 'in_app', label: 'In-App Notifications', desc: 'Receive notifications via bell icon and list' },
                    { key: 'email', label: 'Email Notifications', desc: 'Receive important notifications via email' },
                    { key: 'email_announcements', label: 'Announcement Emails', desc: 'Receive urgent/high priority announcements via email' },
                ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                        <div>
                            <p className="text-sm font-medium text-gray-700">{item.label}</p>
                            <p className="text-xs text-gray-400">{item.desc}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => toggle(item.key)}
                            className={`relative w-10 h-6 rounded-full transition-colors ${prefs[item.key] ? 'bg-primary-500' : 'bg-gray-300'}`}
                        >
                            <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${prefs[item.key] ? 'translate-x-4' : ''}`} />
                        </button>
                    </label>
                ))}
            </div>

            <button
                onClick={save}
                className="w-full py-2 px-4 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
                Save Preferences
            </button>
        </div>
    );
}

export default function Index() {
    const { notifications, filter, counts, auth } = usePage().props;
    const { flash } = usePage().props;
    const userPrefs = auth.user?.notification_preferences;

    const handleRead = (id) => {
        router.post(route('notifications.read', id), {}, { preserveScroll: true });
    };

    const handleDelete = (id) => {
        router.delete(route('notifications.destroy', id), { preserveScroll: true });
    };

    const handleMarkAllRead = () => {
        router.post(route('notifications.read-all'), {}, { preserveScroll: true });
    };

    const handleClearRead = () => {
        router.delete(route('notifications.clear-read'), { preserveScroll: true });
    };

    const handleSavePrefs = (prefs) => {
        router.post(route('notifications.preferences'), prefs, { preserveScroll: true });
    };

    const FILTERS = [
        { key: 'all', label: 'All', count: counts.all },
        { key: 'unread', label: 'Unread', count: counts.unread },
        { key: 'read', label: 'Read', count: counts.read },
    ];

    return (
        <AuthenticatedLayout>
            <Head title="Notifications" />

            <div className="p-4 md:p-6 max-w-[1100px] mx-auto space-y-6">
                {/* Flash */}
                {flash?.success && (
                    <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-50 border border-green-100 text-sm text-green-700">
                        <i className="fi fi-rr-check-circle" />
                        {flash.success}
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
                        <p className="text-sm text-gray-400 mt-0.5">{counts.unread} unread</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {counts.unread > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                className="text-sm text-primary-600 hover:text-primary-700 font-medium px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-colors"
                            >
                                <i className="fi fi-rr-check-double mr-1.5" />
                                Mark All as Read
                            </button>
                        )}
                        {counts.read > 0 && (
                            <button
                                onClick={handleClearRead}
                                className="text-sm text-red-500 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                            >
                                <i className="fi fi-rr-broom mr-1.5" />
                                Clear Read
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Main content */}
                    <div className="lg:col-span-3 space-y-4">
                        {/* Filter tabs */}
                        <div className="flex bg-gray-100 rounded-lg p-0.5 w-fit">
                            {FILTERS.map((f) => (
                                <Link
                                    key={f.key}
                                    href={route('notifications.index', { filter: f.key })}
                                    preserveScroll
                                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                                        filter === f.key
                                            ? 'bg-white text-primary-600 shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    {f.label}
                                    <span className="ml-1.5 text-xs text-gray-400">({f.count})</span>
                                </Link>
                            ))}
                        </div>

                        {/* Notification list */}
                        {notifications.data.length === 0 ? (
                            <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
                                <i className="fi fi-rr-bell-slash text-4xl text-gray-200" />
                                <p className="text-sm text-gray-400 mt-3">No notifications.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {notifications.data.map((n) => (
                                    <NotificationItem
                                        key={n.id}
                                        notification={n}
                                        onRead={handleRead}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {notifications.last_page > 1 && (
                            <div className="flex items-center justify-center gap-1 pt-2">
                                {notifications.links.map((link, i) => (
                                    <Link
                                        key={i}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                                            link.active
                                                ? 'bg-primary-600 text-white'
                                                : link.url
                                                    ? 'text-gray-500 hover:bg-gray-100'
                                                    : 'text-gray-300 cursor-not-allowed'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Sidebar: Preferences */}
                    <div>
                        <PreferencesSection
                            preferences={userPrefs}
                            onSave={handleSavePrefs}
                        />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
