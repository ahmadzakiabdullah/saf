import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage, Link } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_COLORS = {
    upcoming: 'bg-amber-100 text-amber-700',
    active: 'bg-green-100 text-green-700',
    completed: 'bg-gray-100 text-gray-600',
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

function EditionCard({ edition, permissions }) {
    const [confirming, setConfirming] = useState(false);

    const handleDelete = () => {
        router.delete(route('editions.destroy', edition.id), {
            preserveScroll: true,
            onSuccess: () => setConfirming(false),
        });
    };

    const handleSetActive = () => {
        router.patch(route('editions.set-active', edition.id), {}, {
            preserveScroll: true,
        });
    };

    return (
        <div className={`rounded-xl border bg-white p-5 transition-all hover:shadow-md ${edition.status === 'active' ? 'border-primary-300 ring-2 ring-primary-100' : 'border-gray-100'}`}>
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    {edition.logo ? (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-50 p-1">
                            <img src={edition.logo} alt={edition.name} className="h-full w-full object-contain" />
                        </div>
                    ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
                            <i className="fi fi-rr-calendar text-xl" />
                        </div>
                    )}
                    <div>
                        <h3 className="text-base font-semibold text-gray-900">{edition.name}</h3>
                        {edition.theme && (
                            <p className="text-xs text-gray-500 italic">"{edition.theme}"</p>
                        )}
                    </div>
                </div>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[edition.status]}`}>
                    {edition.status_label}
                </span>
            </div>

            {/* Info */}
            <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <i className="fi fi-rr-calendar-day text-xs text-gray-400" />
                    <span className="font-medium">Event:</span>
                    {edition.start_date && edition.end_date ? (
                        <span>{edition.start_date} — {edition.end_date}</span>
                    ) : (
                        <span className="text-gray-400">TBD</span>
                    )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <i className="fi fi-rr-form text-xs text-gray-400" />
                    <span className="font-medium">Registration:</span>
                    {edition.registration_start && edition.registration_end ? (
                        <span>
                            {edition.registration_start} — {edition.registration_end}
                            {edition.is_registration_open && (
                                <span className="ml-2 inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                                    OPEN
                                </span>
                            )}
                        </span>
                    ) : (
                        <span className="text-gray-400">TBD</span>
                    )}
                </div>
                {edition.description && (
                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">{edition.description}</p>
                )}
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
                {permissions.includes('editions.edit') && edition.status !== 'active' && (
                    <button
                        onClick={handleSetActive}
                        className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-100 transition-colors"
                    >
                        <i className="fi fi-rr-check text-[10px]" />
                        Set Active
                    </button>
                )}
                {permissions.includes('editions.edit') && (
                    <Link
                        href={route('editions.edit', edition.id)}
                        className="flex items-center gap-1.5 rounded-lg bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                        <i className="fi fi-rr-edit text-[10px]" />
                        Edit
                    </Link>
                )}
                {permissions.includes('editions.delete') && (
                    <>
                        {confirming ? (
                            <div className="flex items-center gap-1 ml-auto">
                                <button
                                    onClick={handleDelete}
                                    className="rounded-md bg-red-600 px-2.5 py-1 text-xs text-white hover:bg-red-700 transition-colors"
                                >
                                    Confirm
                                </button>
                                <button
                                    onClick={() => setConfirming(false)}
                                    className="rounded-md px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-100 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setConfirming(true)}
                                className="ml-auto rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                title="Delete"
                            >
                                <i className="fi fi-rr-trash text-sm" />
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default function Index({ editions, filters, stats }) {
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
        router.get(route('editions.index'), params, { preserveState: true, replace: true });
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
        { key: 'upcoming', label: 'Upcoming', count: stats.upcoming },
        { key: 'completed', label: 'Completed', count: stats.completed },
    ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Editions</h2>
                    {permissions.includes('editions.create') && (
                        <Link
                            href={route('editions.create')}
                            className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
                        >
                            <i className="fi fi-rr-plus text-xs" />
                            New Edition
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Editions" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">

                    {/* ─── Stats ──────────────────────────────────── */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <StatCard icon="fi fi-rr-calendar" label="Total Editions" value={stats.total} color="bg-primary-100 text-primary-600" />
                        <StatCard icon="fi fi-rr-check-circle" label="Active" value={stats.active} color="bg-emerald-100 text-emerald-600" />
                        <StatCard icon="fi fi-rr-clock" label="Upcoming" value={stats.upcoming} color="bg-amber-100 text-amber-600" />
                        <StatCard icon="fi fi-rr-flag-checkered" label="Completed" value={stats.completed} color="bg-gray-100 text-gray-600" />
                    </div>

                    {/* ─── Filters ────────────────────────────────── */}
                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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

                            <form onSubmit={handleSearch} className="flex items-center gap-2">
                                <div className="relative">
                                    <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search editions..."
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

                    {/* ─── Cards Grid ─────────────────────────────── */}
                    {editions.data.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {editions.data.map((edition) => (
                                <EditionCard key={edition.id} edition={edition} permissions={permissions} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-100 bg-white py-16 text-gray-400">
                            <i className="fi fi-rr-calendar text-4xl mb-3" />
                            <p className="text-sm font-medium">No editions found</p>
                            <p className="text-xs mt-1">Create your first edition to get started.</p>
                        </div>
                    )}

                    {/* Pagination */}
                    {editions.last_page > 1 && (
                        <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-3">
                            <p className="text-xs text-gray-500">
                                Showing {editions.from}–{editions.to} of {editions.total}
                            </p>
                            <div className="flex gap-1">
                                {editions.links.map((link, i) => (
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
        </AuthenticatedLayout>
    );
}
