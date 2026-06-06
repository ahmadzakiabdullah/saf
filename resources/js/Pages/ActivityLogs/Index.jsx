import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const ACTION_COLORS = {
    login: 'bg-green-100 text-green-700',
    logout: 'bg-gray-100 text-gray-700',
    created: 'bg-blue-100 text-blue-700',
    updated: 'bg-yellow-100 text-yellow-700',
    deleted: 'bg-red-100 text-red-700',
};

function ActionBadge({ action }) {
    const color = ACTION_COLORS[action] || 'bg-gray-100 text-gray-700';
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>
            {action}
        </span>
    );
}

function PropertiesDetail({ properties }) {
    const [open, setOpen] = useState(false);

    if (!properties || Object.keys(properties).length === 0) return null;

    return (
        <div className="mt-1">
            <button
                onClick={() => setOpen(!open)}
                className="text-xs text-primary-600 hover:text-primary-800"
            >
                {open ? 'Hide details' : 'Show details'}
            </button>
            {open && (
                <div className="mt-2 rounded-md bg-gray-50 p-3">
                    {properties.old && properties.new ? (
                        <table className="w-full text-xs">
                            <thead>
                                <tr className="border-b">
                                    <th className="py-1 text-left font-medium text-gray-500">Field</th>
                                    <th className="py-1 text-left font-medium text-gray-500">Before</th>
                                    <th className="py-1 text-left font-medium text-gray-500">After</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.keys(properties.new).map((key) => (
                                    <tr key={key} className="border-b border-gray-100">
                                        <td className="py-1 font-medium text-gray-700">{key}</td>
                                        <td className="py-1 text-red-600 line-through">
                                            {String(properties.old?.[key] ?? '-')}
                                        </td>
                                        <td className="py-1 text-green-600">
                                            {String(properties.new[key] ?? '-')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <pre className="overflow-auto text-xs text-gray-700">
                            {JSON.stringify(properties, null, 2)}
                        </pre>
                    )}
                </div>
            )}
        </div>
    );
}

function Pagination({ links }) {
    if (!links || links.length <= 3) return null;

    return (
        <nav className="flex items-center justify-center gap-1 mt-6">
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

export default function Index({ logs, actions, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [action, setAction] = useState(filters?.action || '');
    const [from, setFrom] = useState(filters?.from || '');
    const [to, setTo] = useState(filters?.to || '');

    const applyFilters = () => {
        router.get(
            route('activity-logs.index'),
            { search, action, from, to },
            { preserveState: true, replace: true },
        );
    };

    const resetFilters = () => {
        setSearch('');
        setAction('');
        setFrom('');
        setTo('');
        router.get(route('activity-logs.index'), {}, { preserveState: true, replace: true });
    };

    const hasFilters = search || action || from || to;

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleString('en-US', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Activity Logs
                    </h2>
                    <span className="text-sm text-gray-500">
                        {logs.total} total records
                    </span>
                </div>
            }
        >
            <Head title="Activity Logs" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {/* Filters */}
                    <div className="mb-6 bg-white p-4 shadow sm:rounded-lg">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                    Search
                                </label>
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                    placeholder="Name, email, action..."
                                    className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                    Action
                                </label>
                                <select
                                    value={action}
                                    onChange={(e) => setAction(e.target.value)}
                                    className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                >
                                    <option value="">All Actions</option>
                                    {actions.map((a) => (
                                        <option key={a} value={a}>
                                            {a}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                    From
                                </label>
                                <input
                                    type="date"
                                    value={from}
                                    onChange={(e) => setFrom(e.target.value)}
                                    className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                    To
                                </label>
                                <input
                                    type="date"
                                    value={to}
                                    onChange={(e) => setTo(e.target.value)}
                                    className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                />
                            </div>
                            <div className="flex items-end gap-2">
                                <button
                                    onClick={applyFilters}
                                    className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                                >
                                    Filter
                                </button>
                                {hasFilters && (
                                    <button
                                        onClick={resetFilters}
                                        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Logs Table */}
                    <div className="overflow-hidden bg-white shadow sm:rounded-lg">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Date
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            User
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Action
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Description
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            IP Address
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {logs.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-6 py-12 text-center text-sm text-gray-500"
                                            >
                                                No activity logs found.
                                            </td>
                                        </tr>
                                    ) : (
                                        logs.data.map((log) => (
                                            <tr key={log.id} className="hover:bg-gray-50">
                                                <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-500">
                                                    {formatDate(log.created_at)}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {log.user ? (
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {log.user.name}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                @{log.user.username}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-sm text-gray-400">System</span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <ActionBadge action={log.action} />
                                                    {log.subject_type && (
                                                        <span className="ml-2 text-xs text-gray-500">
                                                            {log.subject_type}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-700">
                                                    {log.description}
                                                    <PropertiesDetail properties={log.properties} />
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-500 font-mono">
                                                    {log.ip_address || '-'}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="border-t border-gray-200 px-6 py-4">
                            <Pagination links={logs.links} />
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
