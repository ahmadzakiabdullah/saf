import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Backups({ backups }) {
    const { flash } = usePage().props;
    const [creating, setCreating] = useState(false);
    const [creatingFull, setCreatingFull] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const handleCreate = () => {
        setCreating(true);
        router.post(route('settings.backups.create'), {}, {
            onFinish: () => setCreating(false),
        });
    };

    const handleCreateFull = () => {
        setCreatingFull(true);
        router.post(route('settings.backups.create-full'), {}, {
            onFinish: () => setCreatingFull(false),
        });
    };

    const handleDelete = (filename) => {
        router.delete(route('settings.backups.destroy', filename), {
            onSuccess: () => setConfirmDelete(null),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    System Backups
                </h2>
            }
        >
            <Head title="System Backups" />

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

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                        <div className="border-b border-gray-100 px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900">
                                        <i className="fi fi-rr-database mr-2 text-gray-400" />
                                        Backup Files
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Create and manage backups. Full backup includes system files + database as a single ZIP.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <button
                                    onClick={handleCreateFull}
                                    disabled={creatingFull || creating}
                                    className="inline-flex items-center rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition disabled:opacity-50"
                                >
                                    {creatingFull ? (
                                        <>
                                            <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                                            Creating Full Backup...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fi fi-rr-box mr-2" />
                                            Full Backup (System + DB)
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={handleCreate}
                                    disabled={creating || creatingFull}
                                    className="inline-flex items-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
                                >
                                    {creating ? (
                                        <>
                                            <div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full mr-2" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fi fi-rr-database mr-2" />
                                            Database Only
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {backups.length > 0 ? (
                            <div className="divide-y divide-gray-100">
                                {backups.map((backup) => (
                                    <div key={backup.filename} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition">
                                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg shrink-0 ${
                                            backup.type === 'full'
                                                ? 'bg-purple-100'
                                                : 'bg-blue-100'
                                        }`}>
                                            <i className={`fi text-lg ${
                                                backup.type === 'full'
                                                    ? 'fi-rr-box text-purple-600'
                                                    : 'fi-rr-file text-blue-600'
                                            }`} />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-medium text-gray-900 truncate font-mono">
                                                    {backup.filename}
                                                </p>
                                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    backup.type === 'full'
                                                        ? 'bg-purple-100 text-purple-700'
                                                        : 'bg-blue-100 text-blue-700'
                                                }`}>
                                                    {backup.type === 'full' ? 'Full' : 'DB'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                                                <span>
                                                    <i className="fi fi-rr-disk mr-1" />
                                                    {backup.size}
                                                </span>
                                                <span>
                                                    <i className="fi fi-rr-clock mr-1" />
                                                    {backup.created_ago}
                                                </span>
                                                <span className="text-gray-400">
                                                    {backup.created_at}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <a
                                                href={route('settings.backups.download', backup.filename)}
                                                className="inline-flex items-center rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:border-primary-300 hover:text-primary-600 transition"
                                            >
                                                <i className="fi fi-rr-download mr-1" />
                                                Download
                                            </a>

                                            {confirmDelete === backup.filename ? (
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleDelete(backup.filename)}
                                                        className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs text-white hover:bg-red-700 transition"
                                                    >
                                                        Confirm
                                                    </button>
                                                    <button
                                                        onClick={() => setConfirmDelete(null)}
                                                        className="text-xs text-gray-400 hover:text-gray-600 px-1"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setConfirmDelete(backup.filename)}
                                                    className="inline-flex items-center rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:border-red-300 hover:text-red-600 transition"
                                                >
                                                    <i className="fi fi-rr-trash mr-1" />
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto h-14 w-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                                    <i className="fi fi-rr-database text-2xl text-gray-400" />
                                </div>
                                <p className="text-sm text-gray-500">No backups found.</p>
                                <p className="text-xs text-gray-400 mt-1">Create your first backup to get started.</p>
                            </div>
                        )}
                    </div>

                    {/* Restore Info Card */}
                    <div className="mt-6 overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                        <div className="px-6 py-4">
                            <h3 className="text-base font-semibold text-gray-900">
                                <i className="fi fi-rr-info mr-2 text-gray-400" />
                                How to Restore
                            </h3>
                            <div className="mt-3 text-sm text-gray-600 space-y-2">
                                <p>
                                    <strong className="text-gray-800">Full Backup (.zip):</strong> Extract the ZIP file on the new server, then run:
                                </p>
                                <ol className="list-decimal list-inside ml-2 space-y-1 text-xs text-gray-500 font-mono bg-gray-50 rounded-lg p-3">
                                    <li>composer install --no-dev --optimize-autoloader</li>
                                    <li>npm install && npm run build</li>
                                    <li>cp .env.example .env && php artisan key:generate</li>
                                    <li>mysql -u USER -p DATABASE &lt; database.sql</li>
                                    <li>php artisan config:cache && php artisan route:cache</li>
                                </ol>
                                <p className="text-xs text-gray-400">
                                    Full instructions are included in RESTORE_INSTRUCTIONS.md inside the ZIP file.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
