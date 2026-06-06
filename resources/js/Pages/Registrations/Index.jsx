import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FacultySelector from '@/Components/FacultySelector';
import { Head, Link, usePage } from '@inertiajs/react';

function ProgressBar({ label, current, max, color }) {
    const pct = max > 0 ? Math.min((current / max) * 100, 100) : 0;
    const isFull = current >= max && max > 0;
    return (
        <div>
            <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-600">{label}</span>
                <span className={isFull ? 'font-bold text-green-600' : 'text-gray-500'}>
                    {current}/{max}
                    {isFull && <i className="fi fi-rr-check ml-1 text-[10px]" />}
                </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-100">
                <div className={`h-1.5 rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

function StatusBadge({ isComplete }) {
    return isComplete ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
            <i className="fi fi-rr-check text-[10px]" /> Complete
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
            <i className="fi fi-rr-time-quarter-past text-[10px]" /> In Progress
        </span>
    );
}

export default function RegistrationIndex({ faculty, faculties = [], isAdmin = false, edition, registrations }) {
    const { flash } = usePage().props;

    const completeCount = registrations.filter(r => r.is_complete).length;

    if (!edition) {
        return (
            <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Registration</h2>}>
                <Head title="Registration" />
                <div className="py-12 text-center text-gray-500">No active edition found.</div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">Registration</h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            {faculty.short_name} &middot; {edition.name} &middot; {completeCount}/{registrations.length} complete
                        </p>
                    </div>
                    {isAdmin && faculties.length > 0 && (
                        <FacultySelector
                            faculties={faculties}
                            currentFacultyId={faculty.id}
                            routeName="registrations.index"
                        />
                    )}
                </div>
            }
        >
            <Head title="Registration" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800 border border-green-200">
                            <div className="flex items-center gap-2">
                                <i className="fi fi-rr-check text-base" />
                                {flash.success}
                            </div>
                        </div>
                    )}

                    {registrations.length === 0 ? (
                        <div className="rounded-xl border border-gray-100 bg-white p-12 text-center">
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                                <i className="fi fi-rr-clipboard-list text-2xl text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">No Approved Sports</h3>
                            <p className="text-sm text-gray-500 mb-4">
                                No sports have been approved by the Dean yet. Please submit your sport selections first.
                            </p>
                            <Link
                                href={route('participations.index')}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
                            >
                                <i className="fi fi-rr-trophy text-xs" />
                                Go to Sport Selection
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {registrations.map((reg) => (
                                <div
                                    key={reg.slug}
                                    className="flex flex-col rounded-xl border border-gray-100 bg-white p-5 hover:border-primary-200 hover:shadow-md transition-all"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                                                reg.is_complete ? 'bg-green-50 text-green-600' : 'bg-primary-50 text-primary-600'
                                            }`}>
                                                <i className={`${reg.sport.icon || 'fi fi-rr-trophy'} text-lg`} />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-900">
                                                    {reg.sport.name}
                                                </h3>
                                                <p className="text-xs text-gray-500">{reg.sport.category_label}</p>
                                            </div>
                                        </div>
                                        <StatusBadge isComplete={reg.is_complete} />
                                    </div>

                                    <div className="space-y-2">
                                        <ProgressBar
                                            label="Officials"
                                            current={reg.quota.officials}
                                            max={reg.sport.managers}
                                            color="bg-amber-500"
                                        />
                                        {reg.sport.quota_male > 0 && (
                                            <ProgressBar
                                                label="Male"
                                                current={reg.quota.male}
                                                max={reg.sport.quota_male}
                                                color="bg-blue-500"
                                            />
                                        )}
                                        {reg.sport.quota_female > 0 && (
                                            <ProgressBar
                                                label="Female"
                                                current={reg.quota.female}
                                                max={reg.sport.quota_female}
                                                color="bg-pink-500"
                                            />
                                        )}
                                    </div>

                                    <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                                        <span>{reg.quota.total_athletes} athlete{reg.quota.total_athletes !== 1 ? 's' : ''} &middot; {reg.quota.officials} official{reg.quota.officials !== 1 ? 's' : ''}</span>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-gray-100">
                                        <Link
                                            href={route('participations.register', reg.slug)}
                                            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
                                        >
                                            <i className="fi fi-rr-edit text-xs" />
                                            Registration
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
