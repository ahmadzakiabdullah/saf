import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Edit({ match, sports, faculties }) {
    const { data, setData, put, processing, errors } = useForm({
        sport_id: match.sport?.id || '',
        format: match.format || 'single_group',
        round: match.round || 'group',
        group_name: match.group_name || '',
        match_number: match.match_number || '',
        faculty_a_id: match.faculty_a?.id || '',
        faculty_b_id: match.faculty_b?.id || '',
        match_date: match.match_date_raw || '',
        match_time: match.match_time || '',
        venue: match.venue || '',
        court: match.court || '',
        status: match.status || 'scheduled',
        referee: match.referee || '',
        notes: match.notes || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('matches.update', match.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Edit Match" />

            <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="mb-6">
                    <Link
                        href={route('matches.index')}
                        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <i className="fi fi-rr-arrow-left text-xs" />
                        Back to Matches
                    </Link>
                    <h1 className="mt-2 text-2xl font-bold text-gray-900">Edit Match</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {match.title} — {match.sport?.name}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="rounded-xl border border-gray-100 bg-white p-6 space-y-5">
                        <h2 className="text-base font-semibold text-gray-900 pb-3 border-b border-gray-100">
                            Match Details
                        </h2>

                        {/* Sport */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Sport *</label>
                            <select
                                value={data.sport_id}
                                onChange={(e) => setData('sport_id', e.target.value)}
                                className="w-full rounded-lg border border-gray-200 py-2.5 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                            >
                                <option value="">Select sport...</option>
                                {sports.map((s) => (
                                    <option key={s.id} value={s.id}>{s.name} ({s.category_label})</option>
                                ))}
                            </select>
                            {errors.sport_id && <p className="mt-1 text-xs text-red-600">{errors.sport_id}</p>}
                        </div>

                        {/* Format + Round + Status */}
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Format *</label>
                                <select
                                    value={data.format}
                                    onChange={(e) => setData('format', e.target.value)}
                                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                                >
                                    <option value="single_group">Single Group</option>
                                    <option value="two_group">Two Group</option>
                                </select>
                                {errors.format && <p className="mt-1 text-xs text-red-600">{errors.format}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Round *</label>
                                <select
                                    value={data.round}
                                    onChange={(e) => setData('round', e.target.value)}
                                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                                >
                                    <option value="group">Group Stage</option>
                                    <option value="semi_final">Semi Final</option>
                                    <option value="third_place">3rd Place</option>
                                    <option value="final">Final</option>
                                </select>
                                {errors.round && <p className="mt-1 text-xs text-red-600">{errors.round}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                                >
                                    <option value="scheduled">Scheduled</option>
                                    <option value="live">Live</option>
                                    <option value="completed">Completed</option>
                                    <option value="postponed">Postponed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                                {errors.status && <p className="mt-1 text-xs text-red-600">{errors.status}</p>}
                            </div>
                        </div>

                        {/* Group + Match Number */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Group</label>
                                <input
                                    type="text"
                                    value={data.group_name}
                                    onChange={(e) => setData('group_name', e.target.value)}
                                    placeholder="e.g. A, B, X, Y"
                                    className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                                />
                                {errors.group_name && <p className="mt-1 text-xs text-red-600">{errors.group_name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Match #</label>
                                <input
                                    type="number"
                                    value={data.match_number}
                                    onChange={(e) => setData('match_number', e.target.value)}
                                    placeholder="e.g. 1"
                                    min="1"
                                    className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                                />
                                {errors.match_number && <p className="mt-1 text-xs text-red-600">{errors.match_number}</p>}
                            </div>
                        </div>

                        {/* Teams */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Faculty A (Home)</label>
                                <select
                                    value={data.faculty_a_id}
                                    onChange={(e) => setData('faculty_a_id', e.target.value)}
                                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                                >
                                    <option value="">TBD</option>
                                    {faculties.map((f) => (
                                        <option key={f.id} value={f.id}>{f.short_name} — {f.name}</option>
                                    ))}
                                </select>
                                {errors.faculty_a_id && <p className="mt-1 text-xs text-red-600">{errors.faculty_a_id}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Faculty B (Away)</label>
                                <select
                                    value={data.faculty_b_id}
                                    onChange={(e) => setData('faculty_b_id', e.target.value)}
                                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                                >
                                    <option value="">TBD</option>
                                    {faculties.map((f) => (
                                        <option key={f.id} value={f.id}>{f.short_name} — {f.name}</option>
                                    ))}
                                </select>
                                {errors.faculty_b_id && <p className="mt-1 text-xs text-red-600">{errors.faculty_b_id}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Schedule Info */}
                    <div className="rounded-xl border border-gray-100 bg-white p-6 space-y-5">
                        <h2 className="text-base font-semibold text-gray-900 pb-3 border-b border-gray-100">
                            Schedule & Venue
                        </h2>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    value={data.match_date}
                                    onChange={(e) => setData('match_date', e.target.value)}
                                    className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                                />
                                {errors.match_date && <p className="mt-1 text-xs text-red-600">{errors.match_date}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                                <input
                                    type="time"
                                    value={data.match_time}
                                    onChange={(e) => setData('match_time', e.target.value)}
                                    className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                                />
                                {errors.match_time && <p className="mt-1 text-xs text-red-600">{errors.match_time}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                                <input
                                    type="text"
                                    value={data.venue}
                                    onChange={(e) => setData('venue', e.target.value)}
                                    placeholder="e.g. Dewan Serbaguna"
                                    className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                                />
                                {errors.venue && <p className="mt-1 text-xs text-red-600">{errors.venue}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Court / Field</label>
                                <input
                                    type="text"
                                    value={data.court}
                                    onChange={(e) => setData('court', e.target.value)}
                                    placeholder="e.g. Court 1"
                                    className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                                />
                                {errors.court && <p className="mt-1 text-xs text-red-600">{errors.court}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Referee</label>
                            <input
                                type="text"
                                value={data.referee}
                                onChange={(e) => setData('referee', e.target.value)}
                                placeholder="Referee name"
                                className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                            />
                            {errors.referee && <p className="mt-1 text-xs text-red-600">{errors.referee}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                            <textarea
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                rows={3}
                                placeholder="Additional notes..."
                                className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                            />
                            {errors.notes && <p className="mt-1 text-xs text-red-600">{errors.notes}</p>}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3">
                        <Link
                            href={route('matches.index')}
                            className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Update Match'}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
