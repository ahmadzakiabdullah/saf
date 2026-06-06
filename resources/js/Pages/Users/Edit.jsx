import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Edit({ user, roles, faculties }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        name: user.name,
        username: user.username,
        email: user.email,
        password: '',
        password_confirmation: '',
        roles: user.roles || [],
        status: user.status,
        avatar: null,
        faculty_id: user.faculty_id || '',
    });

    const [preview, setPreview] = useState(user.avatar);

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('avatar', file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const removeAvatar = () => {
        if (!confirm('Remove avatar?')) return;
        router.delete(route('users.remove-avatar', user.id), {
            preserveState: true,
            onSuccess: () => setPreview(null),
        });
    };

    const toggleRole = (id) => {
        setData('roles', data.roles.includes(id)
            ? data.roles.filter((r) => r !== id)
            : [...data.roles, id]
        );
    };

    // Check if any selected role requires a faculty
    const selectedRoleNames = roles.filter((r) => data.roles.includes(r.id)).map((r) => r.name);
    const needsFaculty = selectedRoleNames.some((n) => n === 'faculty-manager' || n === 'faculty-dean');

    const submit = (e) => {
        e.preventDefault();
        post(route('users.update', user.id), {
            forceFormData: true,
        });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('en-US', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('users.index')}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <i className="fi fi-rr-arrow-left text-sm" />
                    </Link>
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Edit User
                        </h2>
                        <p className="text-sm text-gray-500">{user.name} &middot; @{user.username}</p>
                    </div>
                </div>
            }
        >
            <Head title={`Edit ${user.name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    {/* User Info */}
                    <div className="mb-4 flex items-center gap-4 rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
                        <div className="text-xs text-gray-400">
                            <span className="font-medium text-gray-500">Created:</span> {formatDate(user.created_at)}
                        </div>
                        {user.email_verified_at && (
                            <div className="text-xs text-gray-400">
                                <span className="font-medium text-gray-500">Verified:</span> {formatDate(user.email_verified_at)}
                            </div>
                        )}
                        <Link
                            href={route('users.activity', user.id)}
                            className="ml-auto inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
                        >
                            <i className="fi fi-rr-time-past text-xs" /> Activity
                        </Link>
                    </div>

                    <form onSubmit={submit} className="space-y-6 bg-white p-6 shadow sm:rounded-lg">
                        {/* Avatar */}
                        <div>
                            <InputLabel value="Avatar" />
                            <div className="mt-2 flex items-center gap-4">
                                <div className="h-16 w-16 overflow-hidden rounded-full bg-gray-100">
                                    {preview ? (
                                        <img src={preview} alt="Avatar" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-gray-400">
                                            <i className="fi fi-rr-user text-xl" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleAvatarChange}
                                        className="text-sm text-gray-500 file:mr-2 file:rounded-md file:border-0 file:bg-primary-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100"
                                    />
                                    <p className="mt-1 text-xs text-gray-400">
                                        Max 2MB. JPG, PNG, GIF.
                                        {user.avatar && (
                                            <button type="button" onClick={removeAvatar} className="ml-2 text-red-500 hover:underline">
                                                Remove current
                                            </button>
                                        )}
                                    </p>
                                </div>
                            </div>
                            <InputError message={errors.avatar} className="mt-1" />
                        </div>

                        {/* Name & Username */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="name" value="Full Name" />
                                <TextInput
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 block w-full"
                                    required
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="username" value="Username" />
                                <TextInput
                                    id="username"
                                    value={data.username}
                                    onChange={(e) => setData('username', e.target.value)}
                                    className="mt-1 block w-full"
                                    required
                                />
                                <InputError message={errors.username} className="mt-1" />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <InputLabel htmlFor="email" value="Email Address" />
                            <TextInput
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.email} className="mt-1" />
                        </div>

                        {/* Password (optional) */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="password" value="New Password" />
                                <TextInput
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="Leave blank to keep current"
                                />
                                <InputError message={errors.password} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="password_confirmation" value="Confirm Password" />
                                <TextInput
                                    id="password_confirmation"
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="Confirm new password"
                                />
                            </div>
                        </div>

                        {/* Status */}
                        <div>
                            <InputLabel value="Status" />
                            <div className="mt-2 flex gap-4">
                                {['active', 'suspended'].map((s) => (
                                    <label key={s} className="inline-flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="status"
                                            value={s}
                                            checked={data.status === s}
                                            onChange={(e) => setData('status', e.target.value)}
                                            className="text-primary-600 focus:ring-primary-500"
                                        />
                                        <span className="text-sm capitalize text-gray-700">{s}</span>
                                    </label>
                                ))}
                            </div>
                            <InputError message={errors.status} className="mt-1" />
                        </div>

                        {/* Roles */}
                        <div>
                            <InputLabel value="Roles" />
                            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {roles.map((r) => (
                                    <label
                                        key={r.id}
                                        className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 transition ${
                                            data.roles.includes(r.id)
                                                ? 'border-primary-300 bg-primary-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={data.roles.includes(r.id)}
                                            onChange={() => toggleRole(r.id)}
                                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                        />
                                        <span className="text-sm font-medium text-gray-700">{r.display_name}</span>
                                    </label>
                                ))}
                            </div>
                            <InputError message={errors.roles} className="mt-1" />
                        </div>

                        {/* Faculty (shown for faculty-manager / faculty-dean roles) */}
                        {needsFaculty && (
                            <div>
                                <InputLabel htmlFor="faculty_id" value="Faculty" />
                                <select
                                    id="faculty_id"
                                    value={data.faculty_id}
                                    onChange={(e) => setData('faculty_id', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                >
                                    <option value="">-- Select Faculty --</option>
                                    {faculties.map((f) => (
                                        <option key={f.id} value={f.id}>{f.name} ({f.short_name})</option>
                                    ))}
                                </select>
                                <InputError message={errors.faculty_id} className="mt-1" />
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-6">
                            <Link
                                href={route('users.index')}
                                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 disabled:opacity-50"
                            >
                                {processing ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
