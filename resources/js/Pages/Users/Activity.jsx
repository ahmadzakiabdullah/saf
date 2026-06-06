import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

const ACTION_ICONS = {
    login: { icon: 'fi-rr-sign-in-alt', color: 'text-green-500 bg-green-50' },
    logout: { icon: 'fi-rr-sign-out-alt', color: 'text-gray-500 bg-gray-50' },
    created: { icon: 'fi-rr-plus', color: 'text-blue-500 bg-blue-50' },
    updated: { icon: 'fi-rr-edit', color: 'text-yellow-500 bg-yellow-50' },
    deleted: { icon: 'fi-rr-trash', color: 'text-red-500 bg-red-50' },
    restored: { icon: 'fi-rr-undo', color: 'text-green-500 bg-green-50' },
    suspended: { icon: 'fi-rr-ban', color: 'text-red-500 bg-red-50' },
    activated: { icon: 'fi-rr-check', color: 'text-green-500 bg-green-50' },
    role_changed: { icon: 'fi-rr-shield', color: 'text-purple-500 bg-purple-50' },
};

function Pagination({ links }) {
    if (!links || links.length <= 3) return null;
    return (
        <nav className="flex items-center justify-center gap-1 mt-4">
            {links.map((link, i) => (
                <button
                    key={i}
                    disabled={!link.url || link.active}
                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                    className={`rounded-md px-3 py-1.5 text-sm ${
                        link.active
                            ? 'bg-primary-600 text-white'
                            : link.url
                              ? 'bg-white text-gray-700 hover:bg-gray-50 border'
                              : 'text-gray-400 cursor-not-allowed'
                    }`}
                    dangerouslySetInnerHTML={{ __html: link.label }}
                />
            ))}
        </nav>
    );
}

export default function Activity({ user, logs }) {
    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('users.index')}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <i className="fi fi-rr-arrow-left text-sm" />
                    </Link>
                    <div className="flex items-center gap-3">
                        {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div>
                            <h2 className="text-xl font-semibold leading-tight text-gray-800">
                                Activity Timeline
                            </h2>
                            <p className="text-sm text-gray-500">{user.name} &middot; @{user.username}</p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title={`Activity - ${user.name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    {logs.data.length === 0 ? (
                        <div className="rounded-lg bg-white p-12 text-center shadow">
                            <i className="fi fi-rr-time-past text-4xl text-gray-300" />
                            <p className="mt-2 text-sm text-gray-500">No activity recorded yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-0">
                            {/* Timeline */}
                            <div className="relative">
                                {/* Timeline line */}
                                <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200" />

                                <div className="space-y-4">
                                    {logs.data.map((log, index) => {
                                        const actionInfo = ACTION_ICONS[log.action] || { icon: 'fi-rr-info', color: 'text-gray-500 bg-gray-50' };

                                        return (
                                            <div key={log.id} className="relative flex gap-4">
                                                {/* Icon */}
                                                <div className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${actionInfo.color}`}>
                                                    <i className={`fi ${actionInfo.icon} text-sm`} />
                                                </div>

                                                {/* Content */}
                                                <div className="min-w-0 flex-1 rounded-lg bg-white p-4 shadow-sm border border-gray-100">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm text-gray-900">
                                                                <span className="font-medium capitalize">{log.action.replace('_', ' ')}</span>
                                                                {log.description && (
                                                                    <span className="text-gray-500"> &mdash; {log.description}</span>
                                                                )}
                                                            </p>
                                                            {log.actor && (
                                                                <p className="mt-0.5 text-xs text-gray-400">
                                                                    by {log.actor.name}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="shrink-0 text-right">
                                                            <p className="text-xs text-gray-400">{log.created_at_human}</p>
                                                            <p className="text-xs text-gray-300">{formatDate(log.created_at)}</p>
                                                        </div>
                                                    </div>

                                                    {/* Properties */}
                                                    {log.properties && Object.keys(log.properties).length > 0 && (
                                                        <div className="mt-2 rounded-md bg-gray-50 p-2">
                                                            {log.properties.old && (
                                                                <div className="text-xs text-gray-500">
                                                                    <span className="font-medium text-red-500">Old:</span>{' '}
                                                                    {JSON.stringify(log.properties.old)}
                                                                </div>
                                                            )}
                                                            {log.properties.new && (
                                                                <div className="text-xs text-gray-500">
                                                                    <span className="font-medium text-green-500">New:</span>{' '}
                                                                    {JSON.stringify(log.properties.new)}
                                                                </div>
                                                            )}
                                                            {!log.properties.old && !log.properties.new && (
                                                                <div className="text-xs text-gray-500">
                                                                    {JSON.stringify(log.properties)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* IP */}
                                                    {log.ip_address && (
                                                        <p className="mt-1 text-xs text-gray-300">
                                                            <i className="fi fi-rr-globe mr-1" />{log.ip_address}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <Pagination links={logs.links} />
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
