import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function HealthCheck({ checks, overall, checkedAt }) {
    const { flash } = usePage().props;
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = () => {
        setRefreshing(true);
        router.reload({
            onFinish: () => setRefreshing(false),
        });
    };

    const statusConfig = {
        ok: { bg: 'bg-green-100', text: 'text-green-700', icon: 'fi-rr-check-circle', label: 'Healthy' },
        warning: { bg: 'bg-amber-100', text: 'text-amber-700', icon: 'fi-rr-exclamation', label: 'Warning' },
        error: { bg: 'bg-red-100', text: 'text-red-700', icon: 'fi-rr-cross-circle', label: 'Error' },
    };

    const overallConfig = {
        healthy: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', icon: 'fi-rr-check-circle', label: 'All Systems Operational' },
        degraded: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', icon: 'fi-rr-exclamation', label: 'System Degraded' },
    };

    const oc = overallConfig[overall] || overallConfig.degraded;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    System Health
                </h2>
            }
        >
            <Head title="System Health" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    {/* Overall Status */}
                    <div className={`mb-6 rounded-xl border ${oc.border} ${oc.bg} p-5 flex items-center justify-between`}>
                        <div className="flex items-center gap-3">
                            <i className={`fi ${oc.icon} text-2xl ${oc.text}`} />
                            <div>
                                <h3 className={`text-lg font-semibold ${oc.text}`}>{oc.label}</h3>
                                <p className="text-xs text-gray-600">
                                    Last checked: {new Date(checkedAt).toLocaleString()}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
                        >
                            <i className={`fi fi-rr-refresh mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                            {refreshing ? 'Checking...' : 'Refresh'}
                        </button>
                    </div>

                    {/* Health Checks Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {checks.map((check, index) => {
                            const sc = statusConfig[check.status] || statusConfig.error;
                            return (
                                <div
                                    key={index}
                                    className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100"
                                >
                                    <div className="px-5 py-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${sc.bg}`}>
                                                    <i className={`fi ${check.icon} text-lg ${sc.text}`} />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-semibold text-gray-900">{check.name}</h4>
                                                    <p className="text-xs text-gray-500">{check.message}</p>
                                                </div>
                                            </div>
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${sc.bg} ${sc.text}`}>
                                                <i className={`fi ${sc.icon} mr-1 text-[10px]`} />
                                                {sc.label}
                                            </span>
                                        </div>

                                        {/* Meta info */}
                                        {check.meta && Object.keys(check.meta).length > 0 && (
                                            <div className="border-t border-gray-100 pt-3">
                                                <div className="flex flex-wrap gap-x-4 gap-y-1">
                                                    {Object.entries(check.meta).map(([key, value]) => (
                                                        <div key={key} className="text-xs text-gray-500">
                                                            <span className="text-gray-400">{key}:</span>{' '}
                                                            <span className="font-medium text-gray-600">{value}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* API Endpoint Info */}
                    <div className="mt-6 rounded-xl bg-white shadow-sm border border-gray-100 px-6 py-4">
                        <h3 className="text-sm font-semibold text-gray-900 mb-2">
                            <i className="fi fi-rr-code-simple mr-2 text-gray-400" />
                            Public Health Endpoint
                        </h3>
                        <p className="text-xs text-gray-500 mb-2">
                            Use this endpoint for external monitoring services and uptime checks.
                        </p>
                        <code className="inline-block bg-gray-100 rounded-lg px-3 py-2 text-sm font-mono text-gray-800 select-all">
                            GET {window.location.origin}/health
                        </code>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
