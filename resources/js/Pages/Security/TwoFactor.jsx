import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function TwoFactor({ enabled, confirmed }) {
    const { flash } = usePage().props;
    const [step, setStep] = useState(enabled && !confirmed ? 'setup' : 'idle');
    const [setupData, setSetupData] = useState(null);
    const [recoveryCodes, setRecoveryCodes] = useState([]);
    const [showRecovery, setShowRecovery] = useState(false);
    const [loading, setLoading] = useState(false);

    const confirmForm = useForm({ code: '' });
    const disableForm = useForm({ password: '' });

    // After enabling, fetch setup data
    useEffect(() => {
        if (enabled && !confirmed && step === 'setup') {
            fetchSetupData();
        }
    }, [enabled, confirmed]);

    const fetchSetupData = async () => {
        setLoading(true);
        try {
            const res = await fetch(route('two-factor.setup'), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            const data = await res.json();
            setSetupData(data);
            if (data.recovery_codes?.length) setRecoveryCodes(data.recovery_codes);
        } catch (err) {
            console.error('Failed to fetch setup data', err);
        }
        setLoading(false);
    };

    const handleEnable = () => {
        router.post(route('two-factor.enable'), {}, {
            onSuccess: () => {
                setStep('setup');
                fetchSetupData();
            },
        });
    };

    const handleConfirm = (e) => {
        e.preventDefault();
        confirmForm.post(route('two-factor.confirm'), {
            onSuccess: () => setStep('idle'),
        });
    };

    const handleDisable = (e) => {
        e.preventDefault();
        disableForm.delete(route('two-factor.disable'), {
            onSuccess: () => {
                setStep('idle');
                setSetupData(null);
                setRecoveryCodes([]);
            },
        });
    };

    const fetchRecoveryCodes = async () => {
        const res = await fetch(route('two-factor.recovery-codes'), {
            headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        });
        const data = await res.json();
        setRecoveryCodes(data.codes || []);
        setShowRecovery(true);
    };

    const handleRegenerateCodes = () => {
        if (!confirm('Are you sure? This will invalidate your current recovery codes.')) return;
        router.post(route('two-factor.regenerate-codes'), {}, {
            onSuccess: () => fetchRecoveryCodes(),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Two-Factor Authentication
                </h2>
            }
        >
            <Head title="Two-Factor Authentication" />

            <div className="py-8">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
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

                    {/* Status Card */}
                    <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                        <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-shield-check mr-2 text-gray-400" />
                                    Two-Factor Authentication
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Add an extra layer of security to your account using a TOTP authenticator app.
                                </p>
                            </div>
                            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                                enabled && confirmed
                                    ? 'bg-green-100 text-green-700'
                                    : enabled && !confirmed
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : 'bg-gray-100 text-gray-600'
                            }`}>
                                <i className={`fi mr-1 text-[10px] ${
                                    enabled && confirmed ? 'fi-rr-check' : enabled ? 'fi-rr-clock' : 'fi-rr-cross-small'
                                }`} />
                                {enabled && confirmed ? 'Active' : enabled ? 'Pending Confirmation' : 'Disabled'}
                            </span>
                        </div>

                        <div className="px-6 py-5">
                            {/* Not enabled */}
                            {!enabled && (
                                <div className="text-center py-6">
                                    <div className="mx-auto h-14 w-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                                        <i className="fi fi-rr-lock text-2xl text-gray-400" />
                                    </div>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Two-factor authentication is not enabled. Enable it to protect your account
                                        with a time-based one-time password from an authenticator app.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={handleEnable}
                                        className="inline-flex items-center rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
                                    >
                                        <i className="fi fi-rr-shield-plus mr-2" />
                                        Enable 2FA
                                    </button>
                                </div>
                            )}

                            {/* Setup / Pending confirmation */}
                            {enabled && !confirmed && setupData && (
                                <div className="space-y-6">
                                    <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-700">
                                        <i className="fi fi-rr-info mr-2" />
                                        Scan the QR code below with your authenticator app (Google Authenticator, Authy, etc.), then enter the 6-digit code to confirm.
                                    </div>

                                    {/* QR Code */}
                                    <div className="text-center">
                                        <div className="inline-block bg-white border border-gray-200 rounded-xl p-4">
                                            <img
                                                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(setupData.qr_url)}`}
                                                alt="2FA QR Code"
                                                className="w-48 h-48"
                                            />
                                        </div>
                                    </div>

                                    {/* Manual entry */}
                                    <div className="text-center">
                                        <p className="text-xs text-gray-500 mb-1">Or enter this secret manually:</p>
                                        <code className="inline-block bg-gray-100 px-3 py-1.5 rounded-lg text-sm font-mono tracking-wider text-gray-800 select-all">
                                            {setupData.secret}
                                        </code>
                                    </div>

                                    {/* Confirm form */}
                                    <form onSubmit={handleConfirm} className="max-w-xs mx-auto space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Enter 6-digit code
                                            </label>
                                            <input
                                                type="text"
                                                value={confirmForm.data.code}
                                                onChange={e => confirmForm.setData('code', e.target.value.replace(/\D/g, ''))}
                                                maxLength={6}
                                                placeholder="000000"
                                                className="w-full rounded-lg border-gray-300 text-center text-lg tracking-widest font-mono focus:border-primary-500 focus:ring-primary-500"
                                                autoFocus
                                            />
                                            {confirmForm.errors.code && (
                                                <p className="mt-1 text-sm text-red-600">{confirmForm.errors.code}</p>
                                            )}
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={confirmForm.processing || confirmForm.data.code.length !== 6}
                                            className="w-full rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
                                        >
                                            {confirmForm.processing ? 'Verifying...' : 'Confirm & Activate'}
                                        </button>
                                    </form>

                                    {/* Recovery codes */}
                                    {setupData.recovery_codes?.length > 0 && (
                                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                                            <p className="text-sm font-medium text-amber-800 mb-2">
                                                <i className="fi fi-rr-exclamation mr-1" />
                                                Save these recovery codes
                                            </p>
                                            <p className="text-xs text-amber-700 mb-3">
                                                Store them in a safe place. Each code can only be used once.
                                            </p>
                                            <div className="grid grid-cols-2 gap-2">
                                                {setupData.recovery_codes.map((code, i) => (
                                                    <code key={i} className="bg-white rounded px-2 py-1 text-xs font-mono text-gray-700 text-center">
                                                        {code}
                                                    </code>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {loading && (
                                <div className="text-center py-8">
                                    <div className="animate-spin h-8 w-8 border-4 border-primary-500 border-t-transparent rounded-full mx-auto" />
                                    <p className="mt-2 text-sm text-gray-500">Loading setup data...</p>
                                </div>
                            )}

                            {/* Enabled & confirmed */}
                            {enabled && confirmed && (
                                <div className="space-y-6">
                                    <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-700">
                                        <i className="fi fi-rr-check-circle mr-2" />
                                        Two-factor authentication is active. Your account is protected with a TOTP authenticator.
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={fetchRecoveryCodes}
                                            className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                                        >
                                            <i className="fi fi-rr-key mr-2 text-gray-400" />
                                            View Recovery Codes
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleRegenerateCodes}
                                            className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                                        >
                                            <i className="fi fi-rr-refresh mr-2 text-gray-400" />
                                            Regenerate Codes
                                        </button>
                                    </div>

                                    {/* Show recovery codes */}
                                    {showRecovery && recoveryCodes.length > 0 && (
                                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                            <p className="text-sm font-medium text-gray-700 mb-3">
                                                <i className="fi fi-rr-key mr-1" />
                                                Recovery Codes
                                            </p>
                                            <div className="grid grid-cols-2 gap-2">
                                                {recoveryCodes.map((code, i) => (
                                                    <code key={i} className="bg-white rounded px-2 py-1 text-xs font-mono text-gray-700 text-center border border-gray-200">
                                                        {code}
                                                    </code>
                                                ))}
                                            </div>
                                            <p className="mt-3 text-xs text-gray-500">
                                                Store these codes securely. Each code can only be used once.
                                            </p>
                                        </div>
                                    )}

                                    {/* Disable 2FA */}
                                    <div className="border-t border-gray-200 pt-6">
                                        <h4 className="text-sm font-semibold text-red-600 mb-2">
                                            <i className="fi fi-rr-shield-cross mr-1" />
                                            Disable Two-Factor Authentication
                                        </h4>
                                        <p className="text-sm text-gray-500 mb-4">
                                            This will remove the extra security layer from your account. Enter your password to confirm.
                                        </p>
                                        <form onSubmit={handleDisable} className="flex items-end gap-3">
                                            <div className="flex-1 max-w-xs">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Current Password
                                                </label>
                                                <input
                                                    type="password"
                                                    value={disableForm.data.password}
                                                    onChange={e => disableForm.setData('password', e.target.value)}
                                                    className="w-full rounded-lg border-gray-300 text-sm focus:border-red-500 focus:ring-red-500"
                                                    placeholder="Enter your password"
                                                />
                                                {disableForm.errors.password && (
                                                    <p className="mt-1 text-sm text-red-600">{disableForm.errors.password}</p>
                                                )}
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={disableForm.processing || !disableForm.data.password}
                                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition disabled:opacity-50"
                                            >
                                                {disableForm.processing ? 'Disabling...' : 'Disable 2FA'}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
