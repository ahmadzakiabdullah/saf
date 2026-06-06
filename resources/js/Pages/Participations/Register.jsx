import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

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

function QuotaBar({ label, current, max, color }) {
    const pct = max > 0 ? Math.min((current / max) * 100, 100) : 0;
    const isFull = max > 0 && current >= max;
    return (
        <div>
            <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-gray-700">{label}</span>
                <span className={isFull ? 'font-bold text-green-600' : 'text-gray-500'}>
                    {current} / {max}
                    {isFull && <i className="fi fi-rr-check ml-1" />}
                </span>
            </div>
            <div className="h-2 w-full rounded-full bg-gray-100">
                <div className={`h-2 rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

function AthleteForm({ participationId, sport, athlete, onSuccess, onCancel }) {
    const isEdit = !!athlete;
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: athlete?.name || '',
        matric_no: athlete?.matric_no || '',
        gender: athlete?.gender || (sport.category === 'female' ? 'female' : 'male'),
        phone: athlete?.phone || '',
        email: athlete?.email || '',
        ic_number: athlete?.ic_number || '',
        status: athlete?.status || 'active',
        notes: athlete?.notes || '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(route('participations.athletes.update', [participationId, athlete.id]), {
                preserveScroll: true,
                onSuccess: () => { onSuccess?.(); },
            });
        } else {
            post(route('participations.athletes.store', participationId), {
                preserveScroll: true,
                onSuccess: () => { reset(); onSuccess?.(); },
            });
        }
    };

    return (
        <form onSubmit={submit} className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <h4 className="text-sm font-semibold text-gray-800">{isEdit ? 'Edit Athlete' : 'Add Athlete'}</h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="ath_name" value="Full Name *" />
                    <TextInput id="ath_name" value={data.name} onChange={(e) => setData('name', e.target.value)} className="mt-1 block w-full" required />
                    <InputError message={errors.name} className="mt-1" />
                </div>
                <div>
                    <InputLabel htmlFor="ath_matric" value="Matric No." />
                    <TextInput id="ath_matric" value={data.matric_no} onChange={(e) => setData('matric_no', e.target.value)} className="mt-1 block w-full" />
                    <InputError message={errors.matric_no} className="mt-1" />
                </div>
                <div>
                    <InputLabel htmlFor="ath_gender" value="Gender *" />
                    <select id="ath_gender" value={data.gender} onChange={(e) => setData('gender', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500">
                        {(sport.category === 'male' || sport.category === 'mixed') && <option value="male">Male</option>}
                        {(sport.category === 'female' || sport.category === 'mixed') && <option value="female">Female</option>}
                    </select>
                    <InputError message={errors.gender} className="mt-1" />
                </div>
                <div>
                    <InputLabel htmlFor="ath_ic" value="IC Number" />
                    <TextInput id="ath_ic" value={data.ic_number} onChange={(e) => setData('ic_number', e.target.value)} className="mt-1 block w-full" />
                    <InputError message={errors.ic_number} className="mt-1" />
                </div>
                <div>
                    <InputLabel htmlFor="ath_phone" value="Phone" />
                    <TextInput id="ath_phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="mt-1 block w-full" />
                </div>
                <div>
                    <InputLabel htmlFor="ath_email" value="Email" />
                    <TextInput id="ath_email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="mt-1 block w-full" />
                </div>
            </div>
            <div className="flex items-center gap-3">
                <div>
                    <InputLabel value="Status" />
                    <div className="mt-1 flex gap-3">
                        {(isEdit ? ['active', 'reserve', 'withdrawn'] : ['active', 'reserve']).map((s) => (
                            <label key={s} className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input type="radio" name="ath_status" value={s} checked={data.status === s} onChange={(e) => setData('status', e.target.value)} className="text-primary-600 focus:ring-primary-500" />
                                <span className="text-sm capitalize text-gray-700">{s}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
            <div className="flex justify-end gap-2">
                {onCancel && (
                    <button type="button" onClick={onCancel} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                        Cancel
                    </button>
                )}
                <button type="submit" disabled={processing} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50">
                    {processing ? (isEdit ? 'Saving...' : 'Adding...') : (isEdit ? 'Save Changes' : 'Add Athlete')}
                </button>
            </div>
        </form>
    );
}

function OfficialForm({ participationId, official, onSuccess, onCancel }) {
    const isEdit = !!official;
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: official?.name || '',
        position: official?.position || 'Manager',
        phone: official?.phone || '',
        email: official?.email || '',
        ic_number: official?.ic_number || '',
        notes: official?.notes || '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(route('participations.officials.update', [participationId, official.id]), {
                preserveScroll: true,
                onSuccess: () => { onSuccess?.(); },
            });
        } else {
            post(route('participations.officials.store', participationId), {
                preserveScroll: true,
                onSuccess: () => { reset(); onSuccess?.(); },
            });
        }
    };

    return (
        <form onSubmit={submit} className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <h4 className="text-sm font-semibold text-gray-800">{isEdit ? 'Edit Official' : 'Add Official'}</h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="off_name" value="Full Name *" />
                    <TextInput id="off_name" value={data.name} onChange={(e) => setData('name', e.target.value)} className="mt-1 block w-full" required />
                    <InputError message={errors.name} className="mt-1" />
                </div>
                <div>
                    <InputLabel htmlFor="off_position" value="Position *" />
                    <select id="off_position" value={data.position} onChange={(e) => setData('position', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500">
                        <option value="Manager">Manager</option>
                        <option value="Coach">Coach</option>
                        <option value="Assistant Coach">Assistant Coach</option>
                        <option value="Trainer">Trainer</option>
                        <option value="Physiotherapist">Physiotherapist</option>
                    </select>
                    <InputError message={errors.position} className="mt-1" />
                </div>
                <div>
                    <InputLabel htmlFor="off_ic" value="IC Number" />
                    <TextInput id="off_ic" value={data.ic_number} onChange={(e) => setData('ic_number', e.target.value)} className="mt-1 block w-full" />
                </div>
                <div>
                    <InputLabel htmlFor="off_phone" value="Phone" />
                    <TextInput id="off_phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="mt-1 block w-full" />
                </div>
                <div>
                    <InputLabel htmlFor="off_email" value="Email" />
                    <TextInput id="off_email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="mt-1 block w-full" />
                </div>
            </div>
            <div className="flex justify-end gap-2">
                {onCancel && (
                    <button type="button" onClick={onCancel} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                        Cancel
                    </button>
                )}
                <button type="submit" disabled={processing} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50">
                    {processing ? (isEdit ? 'Saving...' : 'Adding...') : (isEdit ? 'Save Changes' : 'Add Official')}
                </button>
            </div>
        </form>
    );
}

export default function Register({ participation }) {
    const { flash } = usePage().props;
    const { sport, faculty, edition, athletes, officials, quota } = participation;
    const [showAthleteForm, setShowAthleteForm] = useState(false);
    const [showOfficialForm, setShowOfficialForm] = useState(false);
    const [editingAthlete, setEditingAthlete] = useState(null);
    const [editingOfficial, setEditingOfficial] = useState(null);

    const removeAthlete = (athleteId, name) => {
        if (!confirm(`Remove athlete ${name}?`)) return;
        router.delete(route('participations.athletes.destroy', [participation.slug, athleteId]), { preserveScroll: true });
    };

    const removeOfficial = (officialId, name) => {
        if (!confirm(`Remove official ${name}?`)) return;
        router.delete(route('participations.officials.destroy', [participation.slug, officialId]), { preserveScroll: true });
    };

    const maleQuotaFull = sport.quota_male > 0 && quota.male_registered >= sport.quota_male;
    const femaleQuotaFull = sport.quota_female > 0 && quota.female_registered >= sport.quota_female;
    const officialQuotaFull = quota.officials_registered >= sport.managers;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href={route('participations.index')}
                            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                        >
                            <i className="fi fi-rr-arrow-left text-sm" />
                        </Link>
                        <div>
                            <h2 className="text-xl font-semibold leading-tight text-gray-800">
                                {sport.name}
                            </h2>
                            <p className="text-sm text-gray-500">{faculty.short_name} &middot; {edition.name} &middot; Registration</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href={route('participations.export-pdf', { participation: participation.slug, preview: 1 })}
                            target="_blank"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition"
                        >
                            <i className="fi fi-rr-eye text-primary-500 text-sm" />
                            Preview
                        </a>
                        <a
                            href={route('participations.export-pdf', participation.slug)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition"
                        >
                            <i className="fi fi-rr-file-pdf text-red-500 text-sm" />
                            Export PDF
                        </a>
                    </div>
                </div>
            }
        >
            <Head title={`Register - ${sport.name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8">
                    <FlashMessage flash={flash} />

                    {/* Sport Info + Quota */}
                    <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                                <i className={`${sport.icon || 'fi fi-rr-trophy'} text-lg`} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{sport.name}</h3>
                                <p className="text-sm text-gray-500">{sport.category_label} &middot; {sport.quota_summary}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <QuotaBar label="Officials" current={quota.officials_registered} max={sport.managers} color="bg-amber-500" />
                            {sport.quota_male > 0 && (
                                <QuotaBar label="Male Athletes" current={quota.male_registered} max={sport.quota_male} color="bg-blue-500" />
                            )}
                            {sport.quota_female > 0 && (
                                <QuotaBar label="Female Athletes" current={quota.female_registered} max={sport.quota_female} color="bg-pink-500" />
                            )}
                        </div>
                    </div>

                    {/* Officials Section */}
                    <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-semibold text-gray-900">
                                Officials
                                <span className="ml-2 text-sm font-normal text-gray-400">
                                    ({officials.length} / {sport.managers})
                                </span>
                            </h3>
                            {!officialQuotaFull && !editingOfficial && (
                                <button
                                    onClick={() => { setShowOfficialForm(!showOfficialForm); setEditingOfficial(null); }}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-100 transition"
                                >
                                    <i className={`fi ${showOfficialForm ? 'fi-rr-cross-small' : 'fi-rr-plus'} text-xs`} />
                                    {showOfficialForm ? 'Cancel' : 'Add Official'}
                                </button>
                            )}
                        </div>

                        {showOfficialForm && !editingOfficial && (
                            <div className="mb-4">
                                <OfficialForm
                                    participationId={participation.slug}
                                    onSuccess={() => setShowOfficialForm(false)}
                                    onCancel={() => setShowOfficialForm(false)}
                                />
                            </div>
                        )}

                        {editingOfficial && (
                            <div className="mb-4">
                                <OfficialForm
                                    participationId={participation.slug}
                                    official={editingOfficial}
                                    onSuccess={() => setEditingOfficial(null)}
                                    onCancel={() => setEditingOfficial(null)}
                                />
                            </div>
                        )}

                        {officials.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-6">No officials registered yet. Please register officials first before adding athletes.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">#</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Name</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Position</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">IC</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Phone</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Email</th>
                                            <th className="px-4 py-2 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {officials.map((o, idx) => (
                                            <tr key={o.id} className={`hover:bg-gray-50 ${editingOfficial?.id === o.id ? 'bg-primary-50' : ''}`}>
                                                <td className="px-4 py-2 text-gray-400">{idx + 1}</td>
                                                <td className="px-4 py-2 font-medium text-gray-900">{o.name}</td>
                                                <td className="px-4 py-2 text-gray-500">{o.position}</td>
                                                <td className="px-4 py-2 text-gray-500">{o.ic_number || '-'}</td>
                                                <td className="px-4 py-2 text-gray-500">{o.phone || '-'}</td>
                                                <td className="px-4 py-2 text-gray-500">{o.email || '-'}</td>
                                                <td className="px-4 py-2 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button onClick={() => { setEditingOfficial(o); setShowOfficialForm(false); }} className="rounded p-1 text-gray-400 hover:bg-blue-50 hover:text-blue-500" title="Edit">
                                                            <i className="fi fi-rr-pencil text-xs" />
                                                        </button>
                                                        <button onClick={() => removeOfficial(o.id, o.name)} className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500" title="Remove">
                                                            <i className="fi fi-rr-trash text-xs" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Athletes Section */}
                    <div className={`rounded-xl border bg-white p-5 ${!officialQuotaFull ? 'border-gray-100 opacity-60' : 'border-gray-100'}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-semibold text-gray-900">
                                Athletes
                                <span className="ml-2 text-sm font-normal text-gray-400">
                                    ({athletes.length})
                                </span>
                            </h3>
                            {officialQuotaFull && !(maleQuotaFull && femaleQuotaFull) && !editingAthlete && (
                                <button
                                    onClick={() => { setShowAthleteForm(!showAthleteForm); setEditingAthlete(null); }}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-100 transition"
                                >
                                    <i className={`fi ${showAthleteForm ? 'fi-rr-cross-small' : 'fi-rr-plus'} text-xs`} />
                                    {showAthleteForm ? 'Cancel' : 'Add Athlete'}
                                </button>
                            )}
                        </div>

                        {!officialQuotaFull ? (
                            <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                                <i className="fi fi-rr-lock text-2xl mb-2" />
                                <p className="text-sm font-medium text-gray-500">Register Officials First</p>
                                <p className="text-xs text-gray-400 mt-1">
                                    Please complete the officials quota ({officials.length}/{sport.managers}) before registering athletes.
                                </p>
                            </div>
                        ) : (
                            <>
                                {showAthleteForm && !editingAthlete && (
                                    <div className="mb-4">
                                        <AthleteForm
                                            participationId={participation.slug}
                                            sport={sport}
                                            onSuccess={() => setShowAthleteForm(false)}
                                            onCancel={() => setShowAthleteForm(false)}
                                        />
                                    </div>
                                )}

                                {editingAthlete && (
                                    <div className="mb-4">
                                        <AthleteForm
                                            participationId={participation.slug}
                                            sport={sport}
                                            athlete={editingAthlete}
                                            onSuccess={() => setEditingAthlete(null)}
                                            onCancel={() => setEditingAthlete(null)}
                                        />
                                    </div>
                                )}

                                {athletes.length === 0 ? (
                                    <p className="text-sm text-gray-400 text-center py-6">No athletes registered yet.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">#</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Name</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Matric</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Gender</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">IC</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Phone</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                                                    <th className="px-4 py-2 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {athletes.map((a, idx) => (
                                                    <tr key={a.id} className={`hover:bg-gray-50 ${editingAthlete?.id === a.id ? 'bg-primary-50' : ''}`}>
                                                        <td className="px-4 py-2 text-gray-400">{idx + 1}</td>
                                                        <td className="px-4 py-2 font-medium text-gray-900">{a.name}</td>
                                                        <td className="px-4 py-2 text-gray-500">{a.matric_no || '-'}</td>
                                                        <td className="px-4 py-2">
                                                            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${a.gender === 'male' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                                                                {a.gender === 'male' ? 'M' : 'F'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-2 text-gray-500">{a.ic_number || '-'}</td>
                                                        <td className="px-4 py-2 text-gray-500">{a.phone || '-'}</td>
                                                        <td className="px-4 py-2">
                                                            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                                                a.status === 'active' ? 'bg-green-100 text-green-700' :
                                                                a.status === 'reserve' ? 'bg-amber-100 text-amber-700' :
                                                                'bg-gray-100 text-gray-500'
                                                            }`}>
                                                                {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-2 text-right">
                                                            <div className="flex items-center justify-end gap-1">
                                                                <button onClick={() => { setEditingAthlete(a); setShowAthleteForm(false); }} className="rounded p-1 text-gray-400 hover:bg-blue-50 hover:text-blue-500" title="Edit">
                                                                    <i className="fi fi-rr-pencil text-xs" />
                                                                </button>
                                                                <button onClick={() => removeAthlete(a.id, a.name)} className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500" title="Remove">
                                                                    <i className="fi fi-rr-trash text-xs" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
