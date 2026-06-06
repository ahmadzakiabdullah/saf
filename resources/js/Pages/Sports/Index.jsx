import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage, Link } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_COLORS = {
    active: 'bg-green-100 text-green-700',
    inactive: 'bg-red-100 text-red-700',
};

const CATEGORY_COLORS = {
    male: 'bg-sky-100 text-sky-700',
    female: 'bg-pink-100 text-pink-700',
    mixed: 'bg-amber-100 text-amber-700',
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

function SportRow({ sport, permissions, index }) {
    const [confirming, setConfirming] = useState(false);

    const handleDelete = () => {
        router.delete(route('sports.destroy', sport.id), {
            preserveScroll: true,
            onSuccess: () => setConfirming(false),
        });
    };

    const quotaDisplay = () => {
        if (sport.category === 'male') return `${sport.quota_male}M`;
        if (sport.category === 'female') return `${sport.quota_female}F`;
        if (sport.quota_male === 0 && sport.quota_female === 0) return `${sport.max_players} (open)`;
        return `${sport.quota_male}M + ${sport.quota_female}F`;
    };

    return (
        <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
            <td className="px-4 py-3 text-center">
                <span className="text-sm font-medium text-gray-400">{index}</span>
            </td>
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                        {sport.icon ? (
                            <i className={`${sport.icon} text-base`} />
                        ) : (
                            <i className="fi fi-rr-trophy text-base" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{sport.name}</p>
                        {sport.description && (
                            <p className="text-xs text-gray-400 truncate max-w-xs">{sport.description}</p>
                        )}
                    </div>
                </div>
            </td>
            <td className="px-4 py-3">
                <p className="text-sm text-gray-700 truncate max-w-[160px]" title={sport.venue}>{sport.venue || '—'}</p>
            </td>
            <td className="px-4 py-3">
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_COLORS[sport.category]}`}>
                    {sport.category_label}
                </span>
            </td>
            <td className="px-4 py-3">
                <p className="text-sm font-medium text-gray-700">{sport.max_players}</p>
            </td>
            <td className="px-4 py-3">
                <p className="text-sm text-gray-700">{quotaDisplay()}</p>
            </td>
            <td className="px-4 py-3">
                <p className="text-sm text-gray-700">{sport.managers}</p>
            </td>
            <td className="px-4 py-3">
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[sport.status]}`}>
                    {sport.status.charAt(0).toUpperCase() + sport.status.slice(1)}
                </span>
            </td>
            <td className="px-4 py-3">
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    sport.phase === 1 ? 'bg-indigo-100 text-indigo-700' : 'bg-orange-100 text-orange-700'
                }`}>
                    Phase {sport.phase}
                </span>
            </td>
            <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                    {permissions.includes('sports.edit') && (
                        <Link
                            href={route('sports.edit', sport.id)}
                            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                            title="Edit"
                        >
                            <i className="fi fi-rr-edit text-sm" />
                        </Link>
                    )}
                    {permissions.includes('sports.delete') && (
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

export default function Index({ sports, filters, stats }) {
    const { auth } = usePage().props;
    const permissions = auth.permissions || [];
    const [search, setSearch] = useState(filters.search || '');
    const [category, setCategory] = useState(filters.category || '');
    const [phase, setPhase] = useState(filters.phase || '1');
    const [status, setStatus] = useState(filters.status || '');

    const applyFilters = (overrides = {}) => {
        const params = {};
        const s = overrides.search ?? search;
        const c = overrides.category ?? category;
        const p = overrides.phase ?? phase;
        const st = overrides.status ?? status;
        if (s) params.search = s;
        if (c) params.category = c;
        if (p) params.phase = p;
        if (st) params.status = st;
        router.get(route('sports.index'), params, { preserveState: true, replace: true });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters();
    };

    const handleCategoryFilter = (val) => {
        setCategory(val);
        applyFilters({ category: val });
    };

    const handlePhaseFilter = (val) => {
        setPhase(val);
        applyFilters({ phase: val });
    };

    const CATEGORY_TABS = [
        { key: '', label: 'All' },
        { key: 'male', label: 'Male' },
        { key: 'female', label: 'Female' },
        { key: 'mixed', label: 'Mixed' },
    ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Sports</h2>
                    {permissions.includes('sports.create') && (
                        <Link
                            href={route('sports.create')}
                            className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
                        >
                            <i className="fi fi-rr-plus text-xs" />
                            Add Sport
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Sports" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">

                    {/* ─── Stats ──────────────────────────────────── */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                        <StatCard icon="fi fi-rr-trophy" label="Total Sports" value={stats.total} color="bg-primary-100 text-primary-600" />
                        <StatCard icon="fi fi-rr-check-circle" label="Active" value={stats.active} color="bg-emerald-100 text-emerald-600" />
                        <StatCard icon="fi fi-rr-man-head" label="Male" value={stats.male} color="bg-sky-100 text-sky-600" />
                        <StatCard icon="fi fi-rr-woman-head" label="Female" value={stats.female} color="bg-pink-100 text-pink-600" />
                        <StatCard icon="fi fi-rr-users" label="Mixed" value={stats.mixed} color="bg-amber-100 text-amber-600" />
                    </div>

                    {/* ─── Filters ────────────────────────────────── */}
                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-medium text-gray-500">Category:</span>
                                <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
                                    {CATEGORY_TABS.map((tab) => (
                                        <button
                                            key={tab.key}
                                            onClick={() => handleCategoryFilter(tab.key)}
                                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                                                category === tab.key
                                                    ? 'bg-white text-gray-900 shadow-sm'
                                                    : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <span className="text-xs font-medium text-gray-500">Phase:</span>
                                <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
                                    {[{ key: '1', label: 'Phase 1' }, { key: '2', label: 'Phase 2' }, { key: 'all', label: 'All' }].map((tab) => (
                                        <button
                                            key={tab.key}
                                            onClick={() => handlePhaseFilter(tab.key)}
                                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                                                phase === tab.key
                                                    ? 'bg-white text-gray-900 shadow-sm'
                                                    : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <form onSubmit={handleSearch} className="flex items-center gap-2">
                                <div className="relative">
                                    <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search sports..."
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
                        {sports.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-gray-50/50">
                                            <th className="w-12 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">#</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Sport</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Venue</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Category</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Total</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Quota</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Managers</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Phase</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sports.data.map((sport, i) => (
                                            <SportRow key={sport.id} sport={sport} permissions={permissions} index={(sports.current_page - 1) * sports.per_page + i + 1} />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                                <i className="fi fi-rr-trophy text-4xl mb-3" />
                                <p className="text-sm font-medium">No sports found</p>
                                <p className="text-xs mt-1">Sports will appear here once added.</p>
                            </div>
                        )}

                        {sports.last_page > 1 && (
                            <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
                                <p className="text-xs text-gray-500">
                                    Showing {sports.from}–{sports.to} of {sports.total}
                                </p>
                                <div className="flex gap-1">
                                    {sports.links.map((link, i) => (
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
