import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

export default function Security({ settings, loginStats }) {
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        password_min_length: settings.password_min_length,
        password_require_uppercase: settings.password_require_uppercase,
        password_require_lowercase: settings.password_require_lowercase,
        password_require_numbers: settings.password_require_numbers,
        password_require_symbols: settings.password_require_symbols,
        password_expiry_days: settings.password_expiry_days,
        password_history_count: settings.password_history_count,
        security_max_login_attempts: settings.security_max_login_attempts,
        security_lockout_minutes: settings.security_lockout_minutes,
        session_lifetime: settings.session_lifetime,
        maintenance_mode: settings.maintenance_mode,
        maintenance_message: settings.maintenance_message,
        maintenance_bypass_token: settings.maintenance_bypass_token,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('settings.security.update'));
    };

    const ToggleSwitch = ({ checked, onChange, label, description }) => (
        <label className="flex items-center justify-between cursor-pointer group">
            <div>
                <span className="text-sm font-medium text-gray-700">{label}</span>
                {description && <p className="text-xs text-gray-500">{description}</p>}
            </div>
            <div className="relative">
                <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
                <div className="w-10 h-5 bg-gray-200 rounded-full peer-checked:bg-primary-600 transition-colors" />
                <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
            </div>
        </label>
    );

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Security Settings
                </h2>
            }
        >
            <Head title="Security Settings" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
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

                    {/* Login Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                        {[
                            { label: 'Logins Today', value: loginStats.total_today, icon: 'fi-rr-sign-in-alt', color: 'blue' },
                            { label: 'Successful', value: loginStats.successful_today, icon: 'fi-rr-check-circle', color: 'green' },
                            { label: 'Failed Today', value: loginStats.failed_today, icon: 'fi-rr-cross-circle', color: 'red' },
                            { label: 'Failed This Week', value: loginStats.failed_week, icon: 'fi-rr-calendar-clock', color: 'amber' },
                        ].map((stat) => (
                            <div key={stat.label} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-${stat.color}-100`}>
                                        <i className={`fi ${stat.icon} text-sm text-${stat.color}-600`} />
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                                        <p className="text-[11px] text-gray-500">{stat.label}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={submit} className="space-y-6">
                        {/* Password Policy */}
                        <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                            <div className="border-b border-gray-100 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-lock mr-2 text-gray-400" />
                                    Password Policy
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Configure password strength requirements for all users.
                                </p>
                            </div>
                            <div className="px-6 py-5 space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Minimum Password Length
                                        </label>
                                        <input
                                            type="number"
                                            value={data.password_min_length}
                                            onChange={e => setData('password_min_length', parseInt(e.target.value) || 6)}
                                            min={6}
                                            max={128}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500"
                                        />
                                        {errors.password_min_length && <p className="mt-1 text-sm text-red-600">{errors.password_min_length}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Password Expiry (days)
                                        </label>
                                        <input
                                            type="number"
                                            value={data.password_expiry_days}
                                            onChange={e => setData('password_expiry_days', parseInt(e.target.value) || 0)}
                                            min={0}
                                            max={365}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500"
                                        />
                                        <p className="mt-1 text-xs text-gray-500">Set 0 to disable password expiry.</p>
                                        {errors.password_expiry_days && <p className="mt-1 text-sm text-red-600">{errors.password_expiry_days}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Password History Count
                                        </label>
                                        <input
                                            type="number"
                                            value={data.password_history_count}
                                            onChange={e => setData('password_history_count', parseInt(e.target.value) || 0)}
                                            min={0}
                                            max={24}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500"
                                        />
                                        <p className="mt-1 text-xs text-gray-500">Prevent reuse of last N passwords. Set 0 to disable.</p>
                                        {errors.password_history_count && <p className="mt-1 text-sm text-red-600">{errors.password_history_count}</p>}
                                    </div>
                                </div>

                                <div className="border-t border-gray-100 pt-4 space-y-3">
                                    <p className="text-sm font-medium text-gray-700 mb-2">Complexity Requirements</p>
                                    <ToggleSwitch
                                        checked={data.password_require_uppercase}
                                        onChange={e => setData('password_require_uppercase', e.target.checked)}
                                        label="Require uppercase letters"
                                        description="At least one uppercase letter (A-Z)"
                                    />
                                    <ToggleSwitch
                                        checked={data.password_require_lowercase}
                                        onChange={e => setData('password_require_lowercase', e.target.checked)}
                                        label="Require lowercase letters"
                                        description="At least one lowercase letter (a-z)"
                                    />
                                    <ToggleSwitch
                                        checked={data.password_require_numbers}
                                        onChange={e => setData('password_require_numbers', e.target.checked)}
                                        label="Require numbers"
                                        description="At least one numeric digit (0-9)"
                                    />
                                    <ToggleSwitch
                                        checked={data.password_require_symbols}
                                        onChange={e => setData('password_require_symbols', e.target.checked)}
                                        label="Require symbols"
                                        description="At least one special character (!@#$...)"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Login Throttling */}
                        <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                            <div className="border-b border-gray-100 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-shield-exclamation mr-2 text-gray-400" />
                                    Login Throttling
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Configure brute-force protection settings.
                                </p>
                            </div>
                            <div className="px-6 py-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Max Login Attempts
                                        </label>
                                        <input
                                            type="number"
                                            value={data.security_max_login_attempts}
                                            onChange={e => setData('security_max_login_attempts', parseInt(e.target.value) || 5)}
                                            min={3}
                                            max={20}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500"
                                        />
                                        <p className="mt-1 text-xs text-gray-500">Number of failed attempts before lockout.</p>
                                        {errors.security_max_login_attempts && <p className="mt-1 text-sm text-red-600">{errors.security_max_login_attempts}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Lockout Duration (minutes)
                                        </label>
                                        <input
                                            type="number"
                                            value={data.security_lockout_minutes}
                                            onChange={e => setData('security_lockout_minutes', parseInt(e.target.value) || 15)}
                                            min={1}
                                            max={1440}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500"
                                        />
                                        <p className="mt-1 text-xs text-gray-500">How long the account is locked after exceeding max attempts.</p>
                                        {errors.security_lockout_minutes && <p className="mt-1 text-sm text-red-600">{errors.security_lockout_minutes}</p>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Session Management */}
                        <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                            <div className="border-b border-gray-100 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-time-quarter-past mr-2 text-gray-400" />
                                    Session Settings
                                </h3>
                            </div>
                            <div className="px-6 py-5">
                                <div className="max-w-xs">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Session Lifetime (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={data.session_lifetime}
                                        onChange={e => setData('session_lifetime', parseInt(e.target.value) || 120)}
                                        min={5}
                                        max={1440}
                                        className="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500"
                                    />
                                    <p className="mt-1 text-xs text-gray-500">How long a session stays active before requiring re-login.</p>
                                    {errors.session_lifetime && <p className="mt-1 text-sm text-red-600">{errors.session_lifetime}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Maintenance Mode */}
                        <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                            <div className="border-b border-gray-100 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-wrench-simple mr-2 text-gray-400" />
                                    Maintenance Mode
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Put the system in maintenance mode. Admins can still access the system.
                                </p>
                            </div>
                            <div className="px-6 py-5 space-y-4">
                                <ToggleSwitch
                                    checked={data.maintenance_mode}
                                    onChange={e => setData('maintenance_mode', e.target.checked)}
                                    label="Enable Maintenance Mode"
                                    description="When enabled, non-admin users will see the maintenance page."
                                />

                                {data.maintenance_mode && (
                                    <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700">
                                        <i className="fi fi-rr-exclamation mr-1" />
                                        Warning: Maintenance mode is active. Regular users cannot access the system.
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Maintenance Message
                                    </label>
                                    <textarea
                                        value={data.maintenance_message}
                                        onChange={e => setData('maintenance_message', e.target.value)}
                                        rows={3}
                                        maxLength={500}
                                        className="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500"
                                        placeholder="System is under maintenance. Please check back later."
                                    />
                                    {errors.maintenance_message && <p className="mt-1 text-sm text-red-600">{errors.maintenance_message}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Bypass Token
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={data.maintenance_bypass_token}
                                            onChange={e => setData('maintenance_bypass_token', e.target.value)}
                                            maxLength={64}
                                            className="flex-1 rounded-lg border-gray-300 font-mono text-sm focus:border-primary-500 focus:ring-primary-500"
                                            placeholder="secret-token"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setData('maintenance_bypass_token', Math.random().toString(36).substring(2, 18))}
                                            className="rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 transition"
                                        >
                                            Generate
                                        </button>
                                    </div>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Access during maintenance by adding <code className="bg-gray-100 px-1 rounded">?bypass=TOKEN</code> to the URL.
                                    </p>
                                    {errors.maintenance_bypass_token && <p className="mt-1 text-sm text-red-600">{errors.maintenance_bypass_token}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
                            >
                                <i className="fi fi-rr-disk mr-2" />
                                {processing ? 'Saving...' : 'Save Settings'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
