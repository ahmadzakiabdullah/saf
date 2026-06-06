import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_STYLES = {
    sent: { icon: 'fi fi-rr-check-circle', bg: 'bg-emerald-100 text-emerald-600', label: 'Sent' },
    failed: { icon: 'fi fi-rr-cross-circle', bg: 'bg-red-100 text-red-600', label: 'Failed' },
};

function StatCard({ icon, label, value, color }) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
                <i className={`${icon} text-base`} />
            </div>
            <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
            </div>
        </div>
    );
}

function EmailLogRow({ log }) {
    const style = STATUS_STYLES[log.status] || STATUS_STYLES.sent;
    const [showError, setShowError] = useState(false);

    return (
        <>
            <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3">
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate max-w-xs">{log.subject}</p>
                        {log.mailable_class && (
                            <p className="text-xs text-gray-400 mt-0.5 font-mono">{log.mailable_class}</p>
                        )}
                    </div>
                </td>
                <td className="px-4 py-3">
                    <p className="text-sm text-gray-700">{log.to}</p>
                    {log.cc && <p className="text-xs text-gray-400 mt-0.5">CC: {log.cc}</p>}
                    {log.bcc && <p className="text-xs text-gray-400 mt-0.5">BCC: {log.bcc}</p>}
                </td>
                <td className="px-4 py-3">
                    {log.user ? (
                        <div>
                            <p className="text-sm text-gray-700">{log.user.name}</p>
                            <p className="text-xs text-gray-400">{log.user.email}</p>
                        </div>
                    ) : (
                        <span className="text-xs text-gray-400">—</span>
                    )}
                </td>
                <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.bg}`}>
                        <i className={`${style.icon} text-[10px]`} />
                        {style.label}
                    </span>
                    {log.error_message && (
                        <button
                            onClick={() => setShowError(!showError)}
                            className="ml-2 text-xs text-red-500 hover:underline"
                        >
                            {showError ? 'Hide' : 'Details'}
                        </button>
                    )}
                </td>
                <td className="px-4 py-3">
                    <p className="text-sm text-gray-500">{log.time_ago}</p>
                </td>
            </tr>
            {showError && log.error_message && (
                <tr className="bg-red-50/50">
                    <td colSpan={5} className="px-4 py-2">
                        <p className="text-xs text-red-600 font-mono break-all">{log.error_message}</p>
                    </td>
                </tr>
            )}
        </>
    );
}

export default function Index({ logs, filters, stats }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [cleanupDays, setCleanupDays] = useState(30);
    const [showCleanup, setShowCleanup] = useState(false);

    const applyFilters = (overrides = {}) => {
        router.get(route('email-logs.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters();
    };

    const handleStatusFilter = (newStatus) => {
        setStatus(newStatus);
        applyFilters({ status: newStatus });
    };

    const handleCleanup = () => {
        if (!confirm(`Delete all email logs older than ${cleanupDays} days?`)) return;
        router.post(route('email-logs.cleanup'), { days: cleanupDays }, {
            preserveScroll: true,
            onSuccess: () => setShowCleanup(false),
        });
    };

    const TABS = [
        { key: 'all', label: 'All', count: stats.total },
        { key: 'sent', label: 'Sent', count: stats.sent },
        { key: 'failed', label: 'Failed', count: stats.failed },
    ];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Email Audit Trail</h2>}
        >
            <Head title="Email Logs" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">

                    {/* ─── Stats ──────────────────────────────────── */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <StatCard
                            icon="fi fi-rr-envelope"
                            label="Total Emails"
                            value={stats.total}
                            color="bg-primary-100 text-primary-600"
                        />
                        <StatCard
                            icon="fi fi-rr-check-circle"
                            label="Sent"
                            value={stats.sent}
                            color="bg-emerald-100 text-emerald-600"
                        />
                        <StatCard
                            icon="fi fi-rr-cross-circle"
                            label="Failed"
                            value={stats.failed}
                            color="bg-red-100 text-red-600"
                        />
                        <StatCard
                            icon="fi fi-rr-calendar-day"
                            label="Today"
                            value={stats.today}
                            color="bg-amber-100 text-amber-600"
                        />
                    </div>

                    {/* ─── Filters ────────────────────────────────── */}
                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            {/* Tabs */}
                            <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
                                {TABS.map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => handleStatusFilter(tab.key)}
                                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                                            status === tab.key
                                                ? 'bg-white text-gray-900 shadow-sm'
                                                : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                    >
                                        {tab.label}
                                        <span className="ml-1.5 text-gray-400">({tab.count})</span>
                                    </button>
                                ))}
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Search */}
                                <form onSubmit={handleSearch} className="flex items-center gap-2">
                                    <div className="relative">
                                        <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search emails..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="h-9 w-56 rounded-lg border border-gray-200 pl-9 pr-3 text-sm focus:border-primary-400 focus:ring-primary-400"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="flex h-9 items-center gap-1.5 rounded-lg bg-primary-600 px-3 text-xs font-medium text-white hover:bg-primary-700 transition-colors"
                                    >
                                        <i className="fi fi-rr-search text-[10px]" />
                                        Search
                                    </button>
                                </form>

                                {/* Cleanup button */}
                                <button
                                    onClick={() => setShowCleanup(!showCleanup)}
                                    className="flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                                >
                                    <i className="fi fi-rr-broom text-[10px]" />
                                    Cleanup
                                </button>
                            </div>
                        </div>

                        {/* Cleanup Panel */}
                        {showCleanup && (
                            <div className="mt-4 flex items-center gap-3 rounded-lg border border-amber-100 bg-amber-50 p-3">
                                <i className="fi fi-rr-triangle-warning text-amber-500" />
                                <span className="text-sm text-amber-700">Delete logs older than</span>
                                <input
                                    type="number"
                                    min="1"
                                    max="365"
                                    value={cleanupDays}
                                    onChange={(e) => setCleanupDays(e.target.value)}
                                    className="h-8 w-20 rounded-md border border-amber-200 text-center text-sm focus:border-amber-400 focus:ring-amber-400"
                                />
                                <span className="text-sm text-amber-700">days</span>
                                <button
                                    onClick={handleCleanup}
                                    className="ml-auto rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 transition-colors"
                                >
                                    Delete
                                </button>
                                <button
                                    onClick={() => setShowCleanup(false)}
                                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-white transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>

                    {/* ─── Table ──────────────────────────────────── */}
                    <div className="rounded-xl border border-gray-100 bg-white">
                        {logs.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-gray-50/50">
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Subject</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Recipient</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">User</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Sent</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logs.data.map((log) => (
                                            <EmailLogRow key={log.id} log={log} />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                                <i className="fi fi-rr-envelope text-4xl mb-3" />
                                <p className="text-sm font-medium">No email logs found</p>
                                <p className="text-xs mt-1">Email logs will appear here when emails are sent.</p>
                            </div>
                        )}

                        {/* Pagination */}
                        {logs.last_page > 1 && (
                            <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
                                <p className="text-xs text-gray-500">
                                    Showing {logs.from}–{logs.to} of {logs.total}
                                </p>
                                <div className="flex gap-1">
                                    {logs.links.map((link, i) => (
                                        <button
                                            key={i}
                                            disabled={!link.url}
                                            onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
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
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
