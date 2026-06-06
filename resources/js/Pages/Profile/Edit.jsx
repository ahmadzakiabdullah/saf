import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

function FlashMessage({ flash }) {
    if (!flash?.success && !flash?.error) return null;
    return (
        <div className={`mb-6 rounded-lg px-4 py-3 text-sm ${flash.success ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            <div className="flex items-center gap-2">
                <i className={`fi ${flash.success ? 'fi-rr-check' : 'fi-rr-cross-circle'} text-base`} />
                {flash.success || flash.error}
            </div>
        </div>
    );
}

function AvatarSection({ profile }) {
    const fileRef = useRef(null);
    const [uploading, setUploading] = useState(false);

    const handleUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);
        setUploading(true);

        router.post(route('profile.avatar'), formData, {
            forceFormData: true,
            preserveScroll: true,
            onFinish: () => {
                setUploading(false);
                if (fileRef.current) fileRef.current.value = '';
            },
        });
    };

    const handleRemove = () => {
        if (!confirm('Remove your avatar?')) return;
        router.delete(route('profile.avatar.remove'), { preserveScroll: true });
    };

    return (
        <div className="flex items-center gap-6">
            <div className="relative group">
                <div className="h-20 w-20 overflow-hidden rounded-full bg-gray-100 ring-4 ring-white shadow-md">
                    {profile.avatar ? (
                        <img src={profile.avatar} alt={profile.name} className="h-full w-full object-cover" />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-primary-100 text-2xl font-bold text-primary-600">
                            {profile.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                </div>
                <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100"
                >
                    <i className="fi fi-rr-camera text-white text-lg" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </div>
            <div>
                <h3 className="text-lg font-semibold text-gray-900">{profile.name}</h3>
                <p className="text-sm text-gray-500">@{profile.username}</p>
                <div className="mt-1 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                        className="text-xs font-medium text-primary-600 hover:text-primary-700 disabled:opacity-50"
                    >
                        {uploading ? 'Uploading...' : 'Change photo'}
                    </button>
                    {profile.avatar && (
                        <>
                            <span className="text-gray-300">·</span>
                            <button
                                type="button"
                                onClick={handleRemove}
                                className="text-xs font-medium text-red-500 hover:text-red-600"
                            >
                                Remove
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function AccountInfoCard({ profile }) {
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-4">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Account Details</h4>
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Email</span>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{profile.email}</span>
                        {profile.email_verified_at ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                                <i className="fi fi-rr-check text-[10px]" /> Verified
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
                                <i className="fi fi-rr-exclamation text-[10px]" /> Unverified
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Roles</span>
                    <div className="flex flex-wrap justify-end gap-1">
                        {profile.roles.map((r) => (
                            <span key={r} className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                                {r}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Status</span>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        profile.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                        {profile.status.charAt(0).toUpperCase() + profile.status.slice(1)}
                    </span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Member Since</span>
                    <span className="text-sm font-medium text-gray-900">{formatDate(profile.created_at)}</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Last Updated</span>
                    <span className="text-sm font-medium text-gray-900">{formatDate(profile.updated_at)}</span>
                </div>
            </div>
        </div>
    );
}

const TABS = [
    { key: 'info', label: 'Profile Info', icon: 'fi-rr-user' },
    { key: 'password', label: 'Password', icon: 'fi-rr-lock' },
    { key: 'danger', label: 'Danger Zone', icon: 'fi-rr-triangle-warning' },
];

export default function Edit({ mustVerifyEmail, status, userProfile }) {
    const { flash } = usePage().props;
    const [activeTab, setActiveTab] = useState('info');

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    My Profile
                </h2>
            }
        >
            <Head title="My Profile" />

            <div className="py-6">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <FlashMessage flash={flash} />

                    {/* Profile Header Card */}
                    <div className="mb-6 overflow-hidden rounded-lg bg-white shadow">
                        {/* Cover gradient */}
                        <div className="h-24 bg-gradient-to-r from-primary-500 to-primary-700" />

                        <div className="px-6 pb-6">
                            {/* Avatar - overlapping cover */}
                            <div className="-mt-10">
                                <AvatarSection profile={userProfile} />
                            </div>

                            {/* Account Info */}
                            <div className="mt-6">
                                <AccountInfoCard profile={userProfile} />
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="mb-6">
                        <nav className="flex gap-1 rounded-lg bg-white p-1 shadow">
                            {TABS.map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition ${
                                        activeTab === tab.key
                                            ? tab.key === 'danger'
                                                ? 'bg-red-50 text-red-700'
                                                : 'bg-primary-50 text-primary-700'
                                            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                                    }`}
                                >
                                    <i className={`fi ${tab.icon} text-sm`} />
                                    <span className="hidden sm:inline">{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'info' && (
                        <div className="rounded-lg bg-white p-6 shadow">
                            <UpdateProfileInformationForm
                                mustVerifyEmail={mustVerifyEmail}
                                status={status}
                            />
                        </div>
                    )}

                    {activeTab === 'password' && (
                        <div className="rounded-lg bg-white p-6 shadow">
                            <UpdatePasswordForm />
                        </div>
                    )}

                    {activeTab === 'danger' && (
                        <div className="rounded-lg bg-white p-6 shadow">
                            <DeleteUserForm />
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
