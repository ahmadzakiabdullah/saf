import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FacultySelector from '@/Components/FacultySelector';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-600',
    submitted: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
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

function ApprovalCard({ participation, isAdmin }) {
    const [showRejectForm, setShowRejectForm] = useState(false);
    const [processing, setProcessing] = useState(false);

    const approveForm = useForm({ remarks: '' });
    const rejectForm = useForm({ remarks: '' });

    const handleApprove = () => {
        setProcessing(true);
        approveForm.patch(route('approvals.approve', participation.slug), {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const handleReject = (e) => {
        e.preventDefault();
        if (!rejectForm.data.remarks.trim()) {
            rejectForm.setError('remarks', 'Please provide a reason for rejection.');
            return;
        }
        setProcessing(true);
        rejectForm.patch(route('approvals.reject', participation.slug), {
            preserveScroll: true,
            onFinish: () => { setProcessing(false); setShowRejectForm(false); },
        });
    };

    const sport = participation.sport;
    const isPending = participation.status === 'submitted';
    const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';

    return (
        <div className={`rounded-xl border p-5 transition-all ${
            isPending ? 'border-yellow-200 bg-yellow-50/30' :
            participation.status === 'approved' ? 'border-green-200 bg-green-50/30' :
            participation.status === 'rejected' ? 'border-red-200 bg-red-50/30' :
            'border-gray-100 bg-white'
        }`}>
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                        <i className={`${sport.icon || 'fi fi-rr-trophy'} text-base`} />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900">{sport.name}</h3>
                        <p className="text-xs text-gray-500">{sport.category_label} &middot; Phase {sport.phase} &middot; {sport.quota_summary}</p>
                    </div>
                </div>
                <Badge text={participation.status_label} colors={STATUS_COLORS[participation.status]} />
            </div>

            {/* Submission info */}
            {participation.submitted_by && (
                <p className="text-xs text-gray-500 mb-3">
                    Submitted by <span className="font-medium text-gray-700">{participation.submitted_by.name}</span> on {formatDate(participation.submitted_at)}
                </p>
            )}

            {/* Remarks */}
            {participation.remarks && (
                <div className="mb-3 rounded-lg bg-white/80 border border-gray-200 p-3">
                    <p className="text-xs font-medium text-gray-500 mb-0.5">Remarks</p>
                    <p className="text-sm text-gray-700">{participation.remarks}</p>
                </div>
            )}

            {/* Approved/Rejected timestamp */}
            {participation.approved_at && (
                <p className="text-xs text-green-600 mb-3">Approved on {formatDate(participation.approved_at)}</p>
            )}
            {participation.rejected_at && (
                <p className="text-xs text-red-600 mb-3">Rejected on {formatDate(participation.rejected_at)}</p>
            )}

            {/* View & PDF buttons */}
            {participation.status !== 'draft' && (
                <div className="flex items-center gap-2 mb-3">
                    <Link
                        href={route('approvals.show', participation.slug)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 border border-primary-200 px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-100 transition"
                    >
                        <i className="fi fi-rr-eye text-[10px]" /> View
                    </Link>
                    <a
                        href={route('approvals.export-pdf', participation.slug) + '?preview=1'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition"
                    >
                        <i className="fi fi-rr-file-pdf text-[10px]" /> PDF
                    </a>
                </div>
            )}

            {/* Action buttons for pending submissions */}
            {isPending && !showRejectForm && (
                <div className="flex items-center gap-2 mt-4">
                    <button
                        onClick={handleApprove}
                        disabled={processing}
                        className="flex-1 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50 transition"
                    >
                        <i className="fi fi-rr-check mr-1" /> Approve
                    </button>
                    <button
                        onClick={() => setShowRejectForm(true)}
                        disabled={processing}
                        className="flex-1 rounded-lg bg-white border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 transition"
                    >
                        <i className="fi fi-rr-cross-small mr-1" /> Reject
                    </button>
                </div>
            )}

            {/* Reject form */}
            {isPending && showRejectForm && (
                <form onSubmit={handleReject} className="mt-4 space-y-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Reason for rejection *</label>
                        <textarea
                            rows={2}
                            value={rejectForm.data.remarks}
                            onChange={(e) => rejectForm.setData('remarks', e.target.value)}
                            className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-red-500 focus:ring-red-500"
                            placeholder="Provide a reason..."
                            required
                        />
                        {rejectForm.errors.remarks && (
                            <p className="text-xs text-red-500 mt-1">{rejectForm.errors.remarks}</p>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            Confirm Rejection
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowRejectForm(false)}
                            className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

export default function Index({ faculty, faculties = [], isAdmin = false, edition, participations, summary }) {
    const { flash } = usePage().props;
    const [filter, setFilter] = useState('all');
    const [processing, setProcessing] = useState(false);

    const approveAll = () => {
        if (!confirm(`Approve all ${summary.submitted} pending submission(s)?`)) return;
        setProcessing(true);
        const url = isAdmin
            ? route('approvals.approve-all') + `?faculty_id=${faculty.id}`
            : route('approvals.approve-all');
        router.post(url, {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const confirmationPdfUrl = isAdmin
        ? route('approvals.export-confirmation') + `?faculty_id=${faculty.id}`
        : route('approvals.export-confirmation');

    const filtered = participations.filter((p) => {
        if (filter === 'submitted') return p.status === 'submitted';
        if (filter === 'approved') return p.status === 'approved';
        if (filter === 'rejected') return p.status === 'rejected';
        return true;
    });

    if (!edition) {
        return (
            <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Approvals</h2>}>
                <Head title="Approvals" />
                <div className="py-6">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                        <div className="rounded-xl border border-gray-100 bg-white p-12 text-center">
                            <i className="fi fi-rr-calendar-exclamation text-4xl text-gray-300 mb-3 block" />
                            <h3 className="text-lg font-semibold text-gray-900">No Active Edition</h3>
                            <p className="mt-1 text-sm text-gray-500">There is no active edition at the moment.</p>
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
                            Approvals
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
                                routeName="approvals.index"
                            />
                        )}
                        <a
                            href={confirmationPdfUrl + (confirmationPdfUrl.includes('?') ? '&' : '?') + 'preview=1'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition"
                        >
                            <i className="fi fi-rr-eye text-xs" />
                            Preview
                        </a>
                        <a
                            href={confirmationPdfUrl}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 transition"
                        >
                            <i className="fi fi-rr-file-pdf text-xs" />
                            Export PDF
                        </a>
                        {summary.submitted > 0 && (
                            <button
                                onClick={approveAll}
                                disabled={processing}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 disabled:opacity-50 transition"
                            >
                                <i className="fi fi-rr-check-double text-xs" />
                                Approve All ({summary.submitted})
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title="Approvals" />

            <div className="py-6">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8">
                    <FlashMessage flash={flash} />

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-6">
                        <StatCard icon="fi fi-rr-list" label="Total" value={summary.total} color="bg-gray-100 text-gray-600" />
                        <StatCard icon="fi fi-rr-time-quarter-past" label="Pending" value={summary.submitted} color="bg-yellow-100 text-yellow-600" />
                        <StatCard icon="fi fi-rr-badge-check" label="Approved" value={summary.approved} color="bg-green-100 text-green-600" />
                        <StatCard icon="fi fi-rr-cross-circle" label="Rejected" value={summary.rejected} color="bg-red-100 text-red-600" />
                    </div>

                    {/* Filters */}
                    <div className="mb-6 flex flex-wrap items-center gap-2">
                        {['all', 'submitted', 'approved', 'rejected'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                    filter === f
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                                {f === 'submitted' && summary.submitted > 0 && (
                                    <span className="ml-1 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-yellow-500 px-1 text-[10px] font-bold text-white">
                                        {summary.submitted}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Cards */}
                    {filtered.length === 0 ? (
                        <div className="rounded-xl border border-gray-100 bg-white p-12 text-center">
                            <i className="fi fi-rr-inbox text-3xl text-gray-300 mb-2 block" />
                            <p className="text-sm text-gray-500">
                                {filter === 'submitted' ? 'No pending submissions.' : 'No submissions found.'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {filtered.map((p) => (
                                <ApprovalCard key={p.id} participation={p} isAdmin={isAdmin} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
