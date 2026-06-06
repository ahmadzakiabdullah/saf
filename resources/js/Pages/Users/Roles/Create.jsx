import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create({ permissionGroups }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        display_name: '',
        description: '',
        permissions: [],
    });

    const togglePermission = (id) => {
        setData('permissions', data.permissions.includes(id)
            ? data.permissions.filter((p) => p !== id)
            : [...data.permissions, id]
        );
    };

    const toggleGroup = (groupPermissions) => {
        const ids = groupPermissions.map((p) => p.id);
        const allSelected = ids.every((id) => data.permissions.includes(id));
        if (allSelected) {
            setData('permissions', data.permissions.filter((p) => !ids.includes(p)));
        } else {
            setData('permissions', [...new Set([...data.permissions, ...ids])]);
        }
    };

    const autoSlug = (name) => {
        return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('roles.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('roles.index')}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <i className="fi fi-rr-arrow-left text-sm" />
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Create New Role
                    </h2>
                </div>
            }
        >
            <Head title="Create Role" />

            <div className="py-6">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <form onSubmit={submit} className="space-y-6 bg-white p-6 shadow sm:rounded-lg">
                        {/* Name & Display Name */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="display_name" value="Display Name" />
                                <TextInput
                                    id="display_name"
                                    value={data.display_name}
                                    onChange={(e) => {
                                        setData(d => ({
                                            ...d,
                                            display_name: e.target.value,
                                            name: data.name === autoSlug(d.display_name) ? autoSlug(e.target.value) : d.name,
                                        }));
                                    }}
                                    className="mt-1 block w-full"
                                    required
                                    isFocused
                                    placeholder="e.g. Content Manager"
                                />
                                <InputError message={errors.display_name} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="name" value="Slug (unique identifier)" />
                                <TextInput
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 block w-full font-mono text-sm"
                                    required
                                    placeholder="e.g. content-manager"
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <InputLabel htmlFor="description" value="Description" />
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                rows={2}
                                placeholder="Brief description of this role..."
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>

                        {/* Permissions Matrix */}
                        <div>
                            <InputLabel value="Permissions" />
                            <p className="mt-1 text-xs text-gray-400">
                                Select permissions for this role. {data.permissions.length} selected.
                            </p>

                            <div className="mt-3 space-y-4">
                                {Object.entries(permissionGroups).map(([group, permissions]) => {
                                    const groupIds = permissions.map((p) => p.id);
                                    const allChecked = groupIds.every((id) => data.permissions.includes(id));
                                    const someChecked = groupIds.some((id) => data.permissions.includes(id));

                                    return (
                                        <div key={group} className="rounded-lg border border-gray-200 overflow-hidden">
                                            {/* Group header */}
                                            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5">
                                                <input
                                                    type="checkbox"
                                                    checked={allChecked}
                                                    ref={(el) => { if (el) el.indeterminate = someChecked && !allChecked; }}
                                                    onChange={() => toggleGroup(permissions)}
                                                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                                />
                                                <span className="text-sm font-semibold text-gray-700">{group}</span>
                                                <span className="text-xs text-gray-400">
                                                    ({groupIds.filter((id) => data.permissions.includes(id)).length}/{permissions.length})
                                                </span>
                                            </div>

                                            {/* Permissions */}
                                            <div className="grid grid-cols-1 gap-0 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-y-0">
                                                {permissions.map((perm) => (
                                                    <label
                                                        key={perm.id}
                                                        className={`flex cursor-pointer items-start gap-3 px-4 py-2.5 transition hover:bg-gray-50 ${
                                                            data.permissions.includes(perm.id) ? 'bg-primary-50/50' : ''
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={data.permissions.includes(perm.id)}
                                                            onChange={() => togglePermission(perm.id)}
                                                            className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                                        />
                                                        <div>
                                                            <span className="text-sm text-gray-700">{perm.display_name}</span>
                                                            {perm.description && (
                                                                <p className="text-xs text-gray-400">{perm.description}</p>
                                                            )}
                                                        </div>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <InputError message={errors.permissions} className="mt-1" />
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-6">
                            <Link
                                href={route('roles.index')}
                                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 disabled:opacity-50"
                            >
                                {processing ? 'Creating...' : 'Create Role'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
