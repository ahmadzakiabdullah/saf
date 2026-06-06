import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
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

export default function Index({ roles }) {
    const { flash } = usePage().props;
    const [processing, setProcessing] = useState(null);

    const deleteRole = (role) => {
        if (role.is_system) return;
        if (!confirm(`Delete role "${role.display_name}"?`)) return;

        setProcessing(role.id);
        router.delete(route('roles.destroy', role.id), {
            preserveState: true,
            onFinish: () => setProcessing(null),
        });
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Roles & Permissions
                    </h2>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500 mr-2">
                            {roles.length} role{roles.length !== 1 ? 's' : ''}
                        </span>
                        <Link
                            href={route('roles.create')}
                            className="inline-flex items-center gap-1.5 rounded-md bg-primary-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700"
                        >
                            <i className="fi fi-rr-plus text-xs" />
                            New Role
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Roles & Permissions" />

            <div className="py-6">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8">
                    <FlashMessage flash={flash} />

                    <div className="overflow-hidden bg-white shadow sm:rounded-lg">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Role
                                        </th>
                                        <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Users
                                        </th>
                                        <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Permissions
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Created
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {roles.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                                                <i className="fi fi-rr-shield-check text-3xl text-gray-300 mb-2 block" />
                                                No roles found.
                                            </td>
                                        </tr>
                                    ) : (
                                        roles.map((role) => (
                                            <tr key={role.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                                                            <i className="fi fi-rr-shield-check text-sm" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm font-medium text-gray-900">
                                                                    {role.display_name}
                                                                </span>
                                                                {role.is_system && (
                                                                    <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                                                                        System
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="text-xs text-gray-400 font-mono">{role.name}</div>
                                                            {role.description && (
                                                                <div className="text-xs text-gray-500 line-clamp-1 mt-0.5">{role.description}</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-center">
                                                    <span className="inline-flex items-center gap-1 text-sm text-gray-700">
                                                        <i className="fi fi-rr-users text-xs text-gray-400" />
                                                        {role.users_count}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-center">
                                                    <span className="inline-flex items-center gap-1 text-sm text-gray-700">
                                                        <i className="fi fi-rr-lock text-xs text-gray-400" />
                                                        {role.permissions_count}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-500">
                                                    {formatDate(role.created_at)}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Link
                                                            href={route('roles.edit', role.id)}
                                                            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                                                            title="Edit"
                                                        >
                                                            <i className="fi fi-rr-edit text-sm" />
                                                        </Link>
                                                        {!role.is_system && (
                                                            <button
                                                                onClick={() => deleteRole(role)}
                                                                disabled={processing === role.id || role.users_count > 0}
                                                                className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
                                                                title={role.users_count > 0 ? 'Cannot delete: has assigned users' : 'Delete role'}
                                                            >
                                                                <i className="fi fi-rr-trash text-sm" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
