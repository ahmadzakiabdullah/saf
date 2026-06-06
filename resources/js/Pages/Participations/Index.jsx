import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FacultySelector from '@/Components/FacultySelector';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-600',
    submitted: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
};

const CATEGORY_COLORS = {
    male: 'bg-blue-50 text-blue-600',
    female: 'bg-pink-50 text-pink-600',
    mixed: 'bg-purple-50 text-purple-600',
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

function Badge({ text, colors }) {
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors}`}>
            {text}
        </span>
    );
}

function FlashMessage({ flash }) {
    if (!flash?.success && !flash?.error) return null;
    return (
        <div className={`mb-4 rounded-lg px-4 py-3 text-sm ${flash.success ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            <div className="flex items-center gap-2">
                <i className={`fi ${flash.success ? 'fi-rr-check' : 'fi-rr-cross-circle'} text-base`} />
                {flash.success || flash.error}
            </div>
        </div>
    );
}

function SportCard({ sport, disabled, onToggle }) {
    const participation = sport.participation;
    const isSelected = !!participation;
    const canToggle = !disabled && (!participation || participation.status === 'draft');
    const isLocked = participation && participation.status !== 'draft';

    return (
        <div
            className={`relative rounded-xl border p-4 transition-all ${
                isSelected
                    ? participation.status === 'approved'
                        ? 'border-green-300 bg-green-50/50 ring-1 ring-green-100'
                        : participation.status === 'rejected'
                            ? 'border-red-300 bg-red-50/50 ring-1 ring-red-100'
                            : participation.status === 'submitted'
                                ? 'border-yellow-300 bg-yellow-50/50 ring-1 ring-yellow-100'
                                : 'border-primary-300 bg-primary-50/50 ring-1 ring-primary-100'
                    : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
            }`}
        >
            {/* Phase badge */}
            <div className="absolute top-3 right-3 text-[10px] font-medium text-gray-400">
                Phase {sport.phase}
            </div>

            {/* Sport icon & name */}
            <div className="flex items-start gap-3 mb-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${CATEGORY_COLORS[sport.category] || 'bg-gray-100 text-gray-500'}`}>
                    <i className={`${sport.icon || 'fi fi-rr-trophy'} text-base`} />
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 leading-tight">{sport.name}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{sport.category_label}</p>
                </div>
            </div>

            {/* Quota info */}
            <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                <span className="flex items-center gap-1">
                    <i className="fi fi-rr-users text-[10px]" />
                    {sport.quota_summary}
                </span>
                <span className="flex items-center gap-1">
                    <i className="fi fi-rr-user text-[10px]" />
                    {sport.managers} official{sport.managers > 1 ? 's' : ''}
                </span>
            </div>

            {/* Status badge if selected */}
            {participation && (
                <div className="mb-3">
                    <Badge text={participation.status_label} colors={STATUS_COLORS[participation.status]} />
                    {participation.remarks && (
                        <p className="mt-1.5 text-xs text-gray-500 italic">"{participation.remarks}"</p>
                    )}
                </div>
            )}

            {/* Action button */}
            {participation?.status === 'approved' ? (
                <button
                    onClick={() => router.get(route('participations.register', participation.slug))}
                    className="w-full rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 transition"
                >
                    <i className="fi fi-rr-clipboard-list mr-1" />
                    Register Athletes & Officials
                </button>
            ) : (
                <button
                    onClick={() => canToggle && onToggle(sport.id)}
                    disabled={!canToggle}
                    className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition ${
                        !canToggle
                            ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                            : isSelected
                                ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                                : 'bg-primary-50 text-primary-700 hover:bg-primary-100 border border-primary-200'
                    }`}
                >
                    {isLocked ? (
                        <><i className="fi fi-rr-lock mr-1" /> Locked</>
                    ) : isSelected ? (
                        <><i className="fi fi-rr-cross-small mr-1" /> Remove</>
                    ) : (
                        <><i className="fi fi-rr-plus mr-1" /> Select</>
                    )}
                </button>
            )}
        </div>
    );
}

export default function Index({ faculty, faculties = [], isAdmin = false, edition, sports, summary }) {
    const { flash } = usePage().props;
    const [filter, setFilter] = useState('all');
    const [phaseFilter, setPhaseFilter] = useState('all');
    const [processing, setProcessing] = useState(false);

    const toggleSport = (sportId) => {
        setProcessing(true);
        router.post(route('participations.toggle', sportId), {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const submitAll = () => {
        if (!confirm('Submit all draft selections to your Faculty Dean for approval? You will not be able to modify selections after submission.')) return;
        setProcessing(true);
        router.post(route('participations.submit'), {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const filteredSports = sports.filter((s) => {
        if (filter === 'selected') return !!s.participation;
        if (filter === 'available') return !s.participation;
        if (filter === 'approved') return s.participation?.status === 'approved';
        return true;
    }).filter((s) => {
        if (phaseFilter === 'all') return true;
        return s.phase === parseInt(phaseFilter);
    });

    const phases = [...new Set(sports.map((s) => s.phase))].sort();
    const hasDrafts = summary.draft > 0;

    if (!edition) {
        return (
            <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Sport Selection</h2>}>
                <Head title="Sport Selection" />
                <div className="py-6">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                        <div className="rounded-xl border border-gray-100 bg-white p-12 text-center">
                            <i className="fi fi-rr-calendar-exclamation text-4xl text-gray-300 mb-3 block" />
                            <h3 className="text-lg font-semibold text-gray-900">No Active Edition</h3>
                            <p className="mt-1 text-sm text-gray-500">There is no active edition at the moment. Please contact the administrator.</p>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Sport Selection
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            {faculty.short_name} &middot; {edition.name}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {isAdmin && faculties.length > 0 && (
                            <FacultySelector
                                faculties={faculties}
                                currentFacultyId={faculty.id}
                                routeName="participations.index"
                            />
                        )}
                        <a
                            href={route('participations.export-confirmation', { preview: 1, ...(isAdmin ? { faculty_id: faculty.id } : {}) })}
                            target="_blank"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition"
                        >
                            <i className="fi fi-rr-eye text-primary-500 text-sm" />
                            Preview
                        </a>
                        <a
                            href={route('participations.export-confirmation', isAdmin ? { faculty_id: faculty.id } : {})}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition"
                        >
                            <i className="fi fi-rr-file-pdf text-red-500 text-sm" />
                            Export PDF
                        </a>
                        {!isAdmin && hasDrafts && (
                            <button
                                onClick={submitAll}
                                disabled={processing}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 transition"
                            >
                                <i className="fi fi-rr-paper-plane text-xs" />
                                Submit to Dean ({summary.draft})
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title="Sport Selection" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <FlashMessage flash={flash} />

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 mb-6">
                        <StatCard icon="fi fi-rr-trophy" label="Total Sports" value={summary.total_sports} color="bg-gray-100 text-gray-600" />
                        <StatCard icon="fi fi-rr-check" label="Selected" value={summary.selected} color="bg-primary-100 text-primary-600" />
                        <StatCard icon="fi fi-rr-time-quarter-past" label="Pending" value={summary.submitted} color="bg-yellow-100 text-yellow-600" />
                        <StatCard icon="fi fi-rr-badge-check" label="Approved" value={summary.approved} color="bg-green-100 text-green-600" />
                        <StatCard icon="fi fi-rr-cross-circle" label="Rejected" value={summary.rejected} color="bg-red-100 text-red-600" />
                    </div>

                    {/* Registration period info */}
                    {edition.registration_start && (
                        <div className={`mb-6 rounded-lg px-4 py-3 text-sm ${edition.is_registration_open ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                            <i className={`fi ${edition.is_registration_open ? 'fi-rr-check' : 'fi-rr-info'} mr-1`} />
                            Registration period: {edition.registration_start} to {edition.registration_end}
                            {edition.is_registration_open ? ' (Open)' : ' (Closed)'}
                        </div>
                    )}

                    {/* Filters */}
                    <div className="mb-6 flex flex-wrap items-center gap-2">
                        {['all', 'selected', 'available', 'approved'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                    filter === f
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                {f === 'all' ? 'All Sports' : f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                        <div className="ml-auto flex items-center gap-2">
                            {phases.length > 1 && phases.map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPhaseFilter(phaseFilter === String(p) ? 'all' : String(p))}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                        phaseFilter === String(p)
                                            ? 'bg-gray-800 text-white'
                                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                    }`}
                                >
                                    Phase {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Sport cards grid */}
                    {filteredSports.length === 0 ? (
                        <div className="rounded-xl border border-gray-100 bg-white p-12 text-center">
                            <i className="fi fi-rr-search text-3xl text-gray-300 mb-2 block" />
                            <p className="text-sm text-gray-500">No sports match your filter.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredSports.map((sport) => (
                                <SportCard
                                    key={sport.id}
                                    sport={sport}
                                    disabled={processing || isAdmin}
                                    onToggle={toggleSport}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
