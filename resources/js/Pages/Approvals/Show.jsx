import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

const STATUS_COLORS = {
    active: 'bg-green-100 text-green-700',
    reserve: 'bg-blue-100 text-blue-700',
    injured: 'bg-red-100 text-red-700',
};

function QuotaBar({ label, current, max, color }) {
    const pct = max > 0 ? Math.min((current / max) * 100, 100) : 0;
    const isFull = current >= max && max > 0;
    return (
        <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-500">{label}</span>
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

export default function Show({ participation }) {
    const sport = participation.sport;
    const athletes = participation.athletes || [];
    const officials = participation.officials || [];

    const maleAthletes = athletes.filter(a => a.gender === 'male');
    const femaleAthletes = athletes.filter(a => a.gender === 'female');

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('approvals.index')}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-400 hover:text-gray-600 hover:border-gray-300 transition"
                        >
                            <i className="fi fi-rr-angle-small-left text-sm" />
                        </Link>
                        <div>
                            <h2 className="text-xl font-semibold leading-tight text-gray-800">
                                {sport.name}
                            </h2>
                            <p className="text-sm text-gray-500 mt-0.5">
                                {participation.faculty.short_name} &middot; {sport.category_label} &middot; {participation.edition.name}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href={route('approvals.export-pdf', participation.slug) + '?preview=1'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                        >
                            <i className="fi fi-rr-eye text-xs" />
                            Preview
                        </a>
                        <a
                            href={route('approvals.export-pdf', participation.slug)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 transition"
                        >
                            <i className="fi fi-rr-file-pdf text-xs" />
                            Export PDF
                        </a>
                    </div>
                </div>
            }
        >
            <Head title={`${sport.name} - Registration View`} />

            <div className="py-6">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8 space-y-6">
                    {/* Quota Overview */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">Quota Overview</h3>
                        <div className="flex items-center gap-6">
                            <QuotaBar
                                label="Officials"
                                current={officials.length}
                                max={sport.managers}
                                color="bg-amber-500"
                            />
                            {sport.quota_male > 0 && (
                                <QuotaBar
                                    label="Male Athletes"
                                    current={maleAthletes.length}
                                    max={sport.quota_male}
                                    color="bg-blue-500"
                                />
                            )}
                            {sport.quota_female > 0 && (
                                <QuotaBar
                                    label="Female Athletes"
                                    current={femaleAthletes.length}
                                    max={sport.quota_female}
                                    color="bg-pink-500"
                                />
                            )}
                        </div>
                    </div>

                    {/* Officials Table */}
                    <div className="rounded-xl border border-gray-100 bg-white">
                        <div className="border-b border-gray-100 px-5 py-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                                        <i className="fi fi-rr-user-gear text-sm" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-900">Officials</h3>
                                        <p className="text-xs text-gray-500">{officials.length}/{sport.managers} registered</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-5">
                            {officials.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">No officials registered yet.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-100 text-xs text-gray-500">
                                                <th className="pb-2 pr-4 text-left font-medium">#</th>
                                                <th className="pb-2 pr-4 text-left font-medium">Name</th>
                                                <th className="pb-2 pr-4 text-left font-medium">Position</th>
                                                <th className="pb-2 pr-4 text-left font-medium">IC Number</th>
                                                <th className="pb-2 pr-4 text-left font-medium">Phone</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {officials.map((official, idx) => (
                                                <tr key={official.id} className="text-gray-700">
                                                    <td className="py-2.5 pr-4 text-gray-400">{idx + 1}</td>
                                                    <td className="py-2.5 pr-4 font-medium">{official.name}</td>
                                                    <td className="py-2.5 pr-4 capitalize">{official.position}</td>
                                                    <td className="py-2.5 pr-4 font-mono text-xs">{official.ic_number || '-'}</td>
                                                    <td className="py-2.5 pr-4">{official.phone || '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Athletes Table */}
                    <div className="rounded-xl border border-gray-100 bg-white">
                        <div className="border-b border-gray-100 px-5 py-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                        <i className="fi fi-rr-running text-sm" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-900">Athletes</h3>
                                        <p className="text-xs text-gray-500">{athletes.length} registered</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-5">
                            {athletes.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">No athletes registered yet.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-100 text-xs text-gray-500">
                                                <th className="pb-2 pr-4 text-left font-medium">#</th>
                                                <th className="pb-2 pr-4 text-left font-medium">Name</th>
                                                <th className="pb-2 pr-4 text-left font-medium">Matric No</th>
                                                <th className="pb-2 pr-4 text-left font-medium">IC Number</th>
                                                {sport.category === 'mixed' && (
                                                    <th className="pb-2 pr-4 text-left font-medium">Gender</th>
                                                )}
                                                <th className="pb-2 pr-4 text-left font-medium">Phone</th>
                                                <th className="pb-2 pr-4 text-left font-medium">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {athletes.map((athlete, idx) => (
                                                <tr key={athlete.id} className="text-gray-700">
                                                    <td className="py-2.5 pr-4 text-gray-400">{idx + 1}</td>
                                                    <td className="py-2.5 pr-4 font-medium">{athlete.name}</td>
                                                    <td className="py-2.5 pr-4 font-mono text-xs">{athlete.matric_no}</td>
                                                    <td className="py-2.5 pr-4 font-mono text-xs">{athlete.ic_number || '-'}</td>
                                                    {sport.category === 'mixed' && (
                                                        <td className="py-2.5 pr-4">
                                                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                                athlete.gender === 'male' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                                                            }`}>
                                                                {athlete.gender === 'male' ? 'Male' : 'Female'}
                                                            </span>
                                                        </td>
                                                    )}
                                                    <td className="py-2.5 pr-4">{athlete.phone || '-'}</td>
                                                    <td className="py-2.5 pr-4">
                                                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[athlete.status] || 'bg-gray-100 text-gray-600'}`}>
                                                            {athlete.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
