import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage, Link } from '@inertiajs/react';
import { useState, useRef } from 'react';

const STATUS_COLORS = {
    active: 'bg-green-100 text-green-700',
    suspended: 'bg-red-100 text-red-700',
};

const ROLE_COLORS = {
    admin: 'bg-primary-100 text-primary-700',
    user: 'bg-gray-100 text-gray-700',
    'faculty-manager': 'bg-blue-100 text-blue-700',
    'faculty-dean': 'bg-purple-100 text-purple-700',
};

function Badge({ text, colors }) {
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors}`}>
            {text.charAt(0).toUpperCase() + text.slice(1)}
        </span>
    );
}

function Pagination({ links }) {
    if (!links || links.length <= 3) return null;

    return (
        <nav className="flex items-center justify-center gap-1 mt-4">
            {links.map((link, i) => (
                <button
                    key={i}
                    disabled={!link.url || link.active}
                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                    className={`rounded-md px-3 py-1.5 text-sm ${
                        link.active
                            ? 'bg-primary-600 text-white'
                            : link.url
                              ? 'bg-white text-gray-700 hover:bg-gray-50 border'
                              : 'text-gray-400 cursor-not-allowed'
                    }`}
                    dangerouslySetInnerHTML={{ __html: link.label }}
                />
            ))}
        </nav>
    );
}

function Avatar({ user, size = 'sm' }) {
    const sizeClasses = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';
    if (user.avatar) {
        return <img src={user.avatar} alt={user.name} className={`${sizeClasses} rounded-full object-cover`} />;
    }
    return (
        <div className={`${sizeClasses} flex items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-700`}>
            {user.name.charAt(0).toUpperCase()}
        </div>
    );
}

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

export default function Index({ users, filters, roles }) {
    const { auth, flash } = usePage().props;
    const currentUser = auth.user;
    const [search, setSearch] = useState(filters?.search || '');
    const [role, setRole] = useState(filters?.role || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [trashed, setTrashed] = useState(filters?.trashed || false);
    const [processing, setProcessing] = useState(null);
    const [showImport, setShowImport] = useState(false);
    const fileRef = useRef(null);

    const applyFilters = () => {
        const params = {};
        if (search) params.search = search;
        if (role) params.role = role;
        if (status) params.status = status;
        if (trashed) params.trashed = 1;
        router.get(route('users.index'), params, { preserveState: true, replace: true });
    };

    const resetFilters = () => {
        setSearch('');
        setRole('');
        setStatus('');
        setTrashed(false);
        router.get(route('users.index'), {}, { preserveState: true, replace: true });
    };

    const toggleStatus = (user) => {
        if (processing) return;
        const action = user.status === 'active' ? 'suspend' : 'activate';
        if (!confirm(`Are you sure you want to ${action} ${user.name}?`)) return;

        setProcessing(user.id);
        router.patch(route('users.toggle-status', user.id), {}, {
            preserveState: true,
            onFinish: () => setProcessing(null),
        });
    };

    const deleteUser = (user) => {
        if (!confirm(`Are you sure you want to delete ${user.name}? This can be undone.`)) return;
        setProcessing(user.id);
        router.delete(route('users.destroy', user.id), {
            preserveState: true,
            onFinish: () => setProcessing(null),
        });
    };

    const restoreUser = (user) => {
        setProcessing(user.id);
        router.post(route('users.restore', user.id), {}, {
            preserveState: true,
            onFinish: () => setProcessing(null),
        });
    };

    const forceDeleteUser = (user) => {
        if (!confirm(`PERMANENTLY delete ${user.name}? This cannot be undone!`)) return;
        setProcessing(user.id);
        router.delete(route('users.force-delete', user.id), {
            preserveState: true,
            onFinish: () => setProcessing(null),
        });
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        router.post(route('users.import'), formData, {
            forceFormData: true,
            preserveState: true,
            onFinish: () => {
                setShowImport(false);
                if (fileRef.current) fileRef.current.value = '';
            },
        });
    };

    const hasFilters = search || role || status || trashed;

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
                        User Management
                    </h2>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500 mr-2">
                            {users.total} user{users.total !== 1 ? 's' : ''}
                        </span>

                        {/* Export */}
                        <a
                            href={route('users.export')}
                            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                        >
                            <i className="fi fi-rr-download text-xs" />
                            Export
                        </a>

                        {/* Import */}
                        <div className="relative">
                            <button
                                onClick={() => setShowImport(!showImport)}
                                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                            >
                                <i className="fi fi-rr-upload text-xs" />
                                Import
                            </button>
                            {showImport && (
                                <div className="absolute right-0 top-full mt-1 w-64 rounded-lg border bg-white p-3 shadow-lg z-10">
                                    <p className="mb-2 text-xs text-gray-500">Upload CSV (Name, Username, Email)</p>
                                    <input
                                        ref={fileRef}
                                        type="file"
                                        accept=".csv,.txt"
                                        onChange={handleImport}
                                        className="w-full text-xs file:mr-2 file:rounded-md file:border-0 file:bg-primary-50 file:px-2 file:py-1 file:text-xs file:font-medium file:text-primary-700"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Add User */}
                        <Link
                            href={route('users.create')}
                            className="inline-flex items-center gap-1.5 rounded-md bg-primary-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700"
                        >
                            <i className="fi fi-rr-plus text-xs" />
                            Add User
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="User Management" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <FlashMessage flash={flash} />

                    {/* Filters */}
                    <div className="mb-6 bg-white p-4 shadow sm:rounded-lg">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                    placeholder="Name, username, email..."
                                    className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Role</label>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                >
                                    <option value="">All Roles</option>
                                    {roles.map((r) => (
                                        <option key={r.id} value={r.name}>{r.display_name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                >
                                    <option value="">All Status</option>
                                    <option value="active">Active</option>
                                    <option value="suspended">Suspended</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">&nbsp;</label>
                                <label className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                                    <input
                                        type="checkbox"
                                        checked={trashed}
                                        onChange={(e) => setTrashed(e.target.checked)}
                                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                    />
                                    Trashed Only
                                </label>
                            </div>
                            <div className="flex items-end gap-2">
                                <button
                                    onClick={applyFilters}
                                    className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                                >
                                    Filter
                                </button>
                                {hasFilters && (
                                    <button
                                        onClick={resetFilters}
                                        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Users Table */}
                    <div className="overflow-hidden bg-white shadow sm:rounded-lg">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            User
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Roles
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Verified
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Joined
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {users.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                                                <i className="fi fi-rr-users-alt text-3xl text-gray-300 mb-2 block" />
                                                No users found.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.data.map((user) => (
                                            <tr key={user.id} className={`hover:bg-gray-50 ${user.deleted_at ? 'opacity-60' : ''}`}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar user={user} />
                                                        <div className="min-w-0">
                                                            <div className="text-sm font-medium text-gray-900 truncate">
                                                                {user.name}
                                                                {user.id === currentUser.id && (
                                                                    <span className="ml-2 text-xs text-gray-400">(you)</span>
                                                                )}
                                                            </div>
                                                            <div className="text-xs text-gray-500">@{user.username}</div>
                                                            <div className="text-xs text-gray-400">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {user.roles.map((r) => (
                                                            <Badge key={r} text={r} colors={ROLE_COLORS[r] || ROLE_COLORS.user} />
                                                        ))}
                                                    </div>
                                                    {user.faculty && (
                                                        <div className="mt-1 text-xs text-gray-500">
                                                            {user.faculty.short_name}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {user.deleted_at ? (
                                                        <Badge text="Deleted" colors="bg-gray-200 text-gray-600" />
                                                    ) : (
                                                        <Badge text={user.status} colors={STATUS_COLORS[user.status]} />
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                                                    {user.email_verified_at ? (
                                                        <i className="fi fi-rr-check-circle text-green-500" title="Verified" />
                                                    ) : (
                                                        <i className="fi fi-rr-cross-circle text-yellow-500" title="Not verified" />
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-500">
                                                    {formatDate(user.created_at)}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                                    {user.deleted_at ? (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => restoreUser(user)}
                                                                disabled={processing === user.id}
                                                                className="rounded-md bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 hover:bg-green-100 disabled:opacity-50"
                                                            >
                                                                Restore
                                                            </button>
                                                            <button
                                                                onClick={() => forceDeleteUser(user)}
                                                                disabled={processing === user.id}
                                                                className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                                                            >
                                                                Delete Forever
                                                            </button>
                                                        </div>
                                                    ) : user.id !== currentUser.id ? (
                                                        <div className="flex items-center justify-end gap-1">
                                                            {/* Activity */}
                                                            <Link
                                                                href={route('users.activity', user.id)}
                                                                className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                                                title="Activity Log"
                                                            >
                                                                <i className="fi fi-rr-time-past text-sm" />
                                                            </Link>

                                                            {/* Edit */}
                                                            <Link
                                                                href={route('users.edit', user.id)}
                                                                className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                                                                title="Edit"
                                                            >
                                                                <i className="fi fi-rr-edit text-sm" />
                                                            </Link>

                                                            {/* Toggle Status */}
                                                            <button
                                                                onClick={() => toggleStatus(user)}
                                                                disabled={processing === user.id}
                                                                className={`rounded-md p-1.5 hover:bg-gray-100 disabled:opacity-50 ${
                                                                    user.status === 'active'
                                                                        ? 'text-gray-400 hover:text-red-600'
                                                                        : 'text-gray-400 hover:text-green-600'
                                                                }`}
                                                                title={user.status === 'active' ? 'Suspend' : 'Activate'}
                                                            >
                                                                <i className={`fi ${user.status === 'active' ? 'fi-rr-ban' : 'fi-rr-check'} text-sm`} />
                                                            </button>

                                                            {/* Delete */}
                                                            <button
                                                                onClick={() => deleteUser(user)}
                                                                disabled={processing === user.id}
                                                                className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                                                title="Delete"
                                                            >
                                                                <i className="fi fi-rr-trash text-sm" />
                                                            </button>
                                                        </div>
                                                    ) : null}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="border-t border-gray-200 px-6 py-4">
                            <Pagination links={users.links} />
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
