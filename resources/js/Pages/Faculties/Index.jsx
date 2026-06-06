import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage, Link } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_COLORS = {
    active: 'bg-green-100 text-green-700',
    inactive: 'bg-red-100 text-red-700',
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

function FacultyRow({ faculty, permissions }) {
    const [confirming, setConfirming] = useState(false);

    const handleDelete = () => {
        router.delete(route('faculties.destroy', faculty.id), {
            preserveScroll: true,
            onSuccess: () => setConfirming(false),
        });
    };

    return (
        <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    {faculty.logo ? (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-50 p-1">
                            <img src={faculty.logo} alt={faculty.name} className="h-full w-full object-contain" />
                        </div>
                    ) : (
                        <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
                            style={{ backgroundColor: faculty.color || '#6366f1' }}
                        >
                            {faculty.short_name?.[0] || faculty.code?.[0] || faculty.name[0]}
                        </div>
                    )}
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{faculty.name}</p>
                        <p className="text-xs text-gray-400">{faculty.code}{faculty.short_name ? ` · ${faculty.short_name}` : ''}</p>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3">
                {faculty.manager ? (
                    <div className="flex items-center gap-2">
                        {faculty.manager.avatar ? (
                            <img src={faculty.manager.avatar} alt={faculty.manager.name} className="h-6 w-6 rounded-full object-cover" />
                        ) : (
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-[10px] font-semibold text-primary-700">
                                {faculty.manager.name[0]}
                            </div>
                        )}
                        <span className="text-sm text-gray-700">{faculty.manager.name}</span>
                    </div>
                ) : (
                    <span className="text-xs text-gray-400">—</span>
                )}
            </td>
            <td className="px-4 py-3">
                <div>
                    {faculty.email && <p className="text-sm text-gray-700">{faculty.email}</p>}
                    {faculty.phone && <p className="text-xs text-gray-400">{faculty.phone}</p>}
                    {!faculty.email && !faculty.phone && <span className="text-xs text-gray-400">—</span>}
                </div>
            </td>
            <td className="px-4 py-3">
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[faculty.status]}`}>
                    {faculty.status.charAt(0).toUpperCase() + faculty.status.slice(1)}
                </span>
            </td>
            <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                    {permissions.includes('faculties.edit') && (
                        <Link
                            href={route('faculties.edit', faculty.id)}
                            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                            title="Edit"
                        >
                            <i className="fi fi-rr-edit text-sm" />
                        </Link>
                    )}
                    {permissions.includes('faculties.delete') && (
                        <>
                            {confirming ? (
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={handleDelete}
                                        className="rounded-md bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700 transition-colors"
                                    >
                                        Confirm
                                    </button>
                                    <button
                                        onClick={() => setConfirming(false)}
                                        className="rounded-md px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setConfirming(true)}
                                    className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                    title="Delete"
                                >
                                    <i className="fi fi-rr-trash text-sm" />
                                </button>
                            )}
                        </>
                    )}
                </div>
            </td>
        </tr>
    );
}

export default function Index({ faculties, filters, stats }) {
    const { auth } = usePage().props;
    const permissions = auth.permissions || [];
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const applyFilters = (overrides = {}) => {
        const params = {};
        const s = overrides.search ?? search;
        const st = overrides.status ?? status;
        if (s) params.search = s;
        if (st) params.status = st;
        router.get(route('faculties.index'), params, { preserveState: true, replace: true });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters();
    };

    const handleStatusFilter = (newStatus) => {
        setStatus(newStatus);
        applyFilters({ status: newStatus });
    };

    const TABS = [
        { key: '', label: 'All', count: stats.total },
        { key: 'active', label: 'Active', count: stats.active },
        { key: 'inactive', label: 'Inactive', count: stats.inactive },
    ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Faculties</h2>
                    {permissions.includes('faculties.create') && (
                        <Link
                            href={route('faculties.create')}
                            className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
                        >
                            <i className="fi fi-rr-plus text-xs" />
                            Add Faculty
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Faculties" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">

                    {/* ─── Stats ──────────────────────────────────── */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <StatCard icon="fi fi-rr-building" label="Total Faculties" value={stats.total} color="bg-primary-100 text-primary-600" />
                        <StatCard icon="fi fi-rr-check-circle" label="Active" value={stats.active} color="bg-emerald-100 text-emerald-600" />
                        <StatCard icon="fi fi-rr-ban" label="Inactive" value={stats.inactive} color="bg-red-100 text-red-600" />
                        <StatCard icon="fi fi-rr-user" label="With Manager" value={stats.with_manager} color="bg-amber-100 text-amber-600" />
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

                            {/* Search */}
                            <form onSubmit={handleSearch} className="flex items-center gap-2">
                                <div className="relative">
                                    <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search faculties..."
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
                        </div>
                    </div>

                    {/* ─── Table ──────────────────────────────────── */}
                    <div className="rounded-xl border border-gray-100 bg-white">
                        {faculties.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-gray-50/50">
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Faculty</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Manager</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Contact</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {faculties.data.map((faculty) => (
                                            <FacultyRow key={faculty.id} faculty={faculty} permissions={permissions} />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                                <i className="fi fi-rr-building text-4xl mb-3" />
                                <p className="text-sm font-medium">No faculties found</p>
                                <p className="text-xs mt-1">Faculties will appear here once added.</p>
                            </div>
                        )}

                        {/* Pagination */}
                        {faculties.last_page > 1 && (
                            <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
                                <p className="text-xs text-gray-500">
                                    Showing {faculties.from}–{faculties.to} of {faculties.total}
                                </p>
                                <div className="flex gap-1">
                                    {faculties.links.map((link, i) => (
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
