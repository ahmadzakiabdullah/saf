import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Sessions({ sessions, currentSessionId }) {
    const { flash } = usePage().props;
    const [confirmingRevoke, setConfirmingRevoke] = useState(null);
    const [confirmingRevokeAll, setConfirmingRevokeAll] = useState(false);

    const revokeForm = useForm({ password: '' });
    const revokeAllForm = useForm({ password: '' });

    const handleRevoke = (sessionId) => {
        revokeForm.delete(route('sessions.destroy', sessionId), {
            onSuccess: () => {
                setConfirmingRevoke(null);
                revokeForm.reset();
            },
        });
    };

    const handleRevokeAll = () => {
        revokeAllForm.delete(route('sessions.destroy-all'), {
            onSuccess: () => {
                setConfirmingRevokeAll(false);
                revokeAllForm.reset();
            },
        });
    };

    const getDeviceIcon = (session) => {
        if (session.device === 'Mobile') return 'fi-rr-mobile-notch';
        if (session.platform === 'macOS') return 'fi-rr-laptop';
        return 'fi-rr-computer';
    };

    const getBrowserIcon = (browser) => {
        const icons = {
            'Chrome': 'fi-rr-globe',
            'Firefox': 'fi-rr-globe',
            'Safari': 'fi-rr-globe',
            'Edge': 'fi-rr-globe',
            'Opera': 'fi-rr-globe',
        };
        return icons[browser] || 'fi-rr-globe';
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Active Sessions
                </h2>
            }
        >
            <Head title="Active Sessions" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                            <i className="fi fi-rr-check-circle mr-2" />
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <i className="fi fi-rr-cross-circle mr-2" />
                            {flash.error}
                        </div>
                    )}

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                        <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-computer mr-2 text-gray-400" />
                                    Browser Sessions
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Manage and revoke your active sessions on other browsers and devices.
                                </p>
                            </div>
                            {sessions.filter(s => !s.is_current).length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setConfirmingRevokeAll(true)}
                                    className="inline-flex items-center rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition"
                                >
                                    <i className="fi fi-rr-sign-out-alt mr-1" />
                                    Revoke All Others
                                </button>
                            )}
                        </div>

                        <div className="divide-y divide-gray-100">
                            {sessions.map((session) => (
                                <div
                                    key={session.id}
                                    className={`flex items-center gap-4 px-6 py-4 ${session.is_current ? 'bg-green-50/50' : ''}`}
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 shrink-0">
                                        <i className={`fi ${getDeviceIcon(session)} text-lg text-gray-500`} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-gray-900">
                                                {session.browser} on {session.platform}
                                            </span>
                                            {session.is_current && (
                                                <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">
                                                    <i className="fi fi-rr-check mr-0.5 text-[8px]" />
                                                    This Device
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                                            <span>
                                                <i className="fi fi-rr-marker mr-1" />
                                                {session.ip_address}
                                            </span>
                                            <span>
                                                <i className="fi fi-rr-clock mr-1" />
                                                {session.last_active}
                                            </span>
                                        </div>
                                    </div>

                                    {!session.is_current && (
                                        <div>
                                            {confirmingRevoke === session.id ? (
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="password"
                                                        placeholder="Password"
                                                        value={revokeForm.data.password}
                                                        onChange={e => revokeForm.setData('password', e.target.value)}
                                                        className="w-32 rounded-lg border-gray-300 text-xs focus:border-red-500 focus:ring-red-500"
                                                        onKeyDown={e => e.key === 'Escape' && setConfirmingRevoke(null)}
                                                        autoFocus
                                                    />
                                                    <button
                                                        onClick={() => handleRevoke(session.id)}
                                                        disabled={revokeForm.processing || !revokeForm.data.password}
                                                        className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs text-white hover:bg-red-700 transition disabled:opacity-50"
                                                    >
                                                        {revokeForm.processing ? '...' : 'Confirm'}
                                                    </button>
                                                    <button
                                                        onClick={() => { setConfirmingRevoke(null); revokeForm.reset(); }}
                                                        className="text-xs text-gray-400 hover:text-gray-600"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmingRevoke(session.id)}
                                                    className="inline-flex items-center rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:border-red-300 hover:text-red-600 transition"
                                                >
                                                    Revoke
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {sessions.length === 0 && (
                                <div className="px-6 py-12 text-center">
                                    <i className="fi fi-rr-computer text-3xl text-gray-300" />
                                    <p className="mt-2 text-sm text-gray-500">No active sessions found.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Revoke All Modal */}
                    {confirmingRevokeAll && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setConfirmingRevokeAll(false)}>
                            <div className="bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6" onClick={e => e.stopPropagation()}>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Revoke All Other Sessions</h3>
                                <p className="text-sm text-gray-600 mb-4">
                                    Enter your password to confirm you want to revoke all other browser sessions.
                                </p>
                                <input
                                    type="password"
                                    placeholder="Your password"
                                    value={revokeAllForm.data.password}
                                    onChange={e => revokeAllForm.setData('password', e.target.value)}
                                    className="w-full rounded-lg border-gray-300 mb-3 text-sm focus:border-red-500 focus:ring-red-500"
                                    autoFocus
                                />
                                {revokeAllForm.errors.password && (
                                    <p className="text-sm text-red-600 mb-3">{revokeAllForm.errors.password}</p>
                                )}
                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => { setConfirmingRevokeAll(false); revokeAllForm.reset(); }}
                                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleRevokeAll}
                                        disabled={revokeAllForm.processing || !revokeAllForm.data.password}
                                        className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 transition disabled:opacity-50"
                                    >
                                        {revokeAllForm.processing ? 'Revoking...' : 'Revoke All'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
