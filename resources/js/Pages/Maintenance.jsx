import { Head } from '@inertiajs/react';

export default function Maintenance({ message }) {
    return (
        <>
            <Head title="Maintenance" />

            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="max-w-md w-full text-center">
                    <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-amber-100 flex items-center justify-center">
                        <i className="fi fi-rr-wrench-simple text-4xl text-amber-600" />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 mb-3">
                        Under Maintenance
                    </h1>

                    <p className="text-gray-600 mb-8">
                        {message || 'System is under maintenance. Please check back later.'}
                    </p>

                    <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
                        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                            <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                            <span>We&apos;re working to bring the system back online</span>
                        </div>
                    </div>

                    <p className="mt-6 text-xs text-gray-400">
                        If you have an emergency bypass token, add <code className="bg-gray-100 px-1 rounded">?bypass=TOKEN</code> to the URL.
                    </p>
                </div>
            </div>
        </>
    );
}
