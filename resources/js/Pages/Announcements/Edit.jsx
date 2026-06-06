import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

const PRIORITIES = [
    { value: 'low', label: 'Low', desc: 'General information, not urgent' },
    { value: 'normal', label: 'Normal', desc: 'Standard information' },
    { value: 'high', label: 'High', desc: 'Important, requires attention' },
    { value: 'urgent', label: 'Urgent', desc: 'Critical, immediate action required' },
];

export default function Edit() {
    const { announcement, roles } = usePage().props;
    const isPublished = !!announcement.published_at;

    const { data, setData, put, processing, errors } = useForm({
        title: announcement.title || '',
        body: announcement.body || '',
        priority: announcement.priority || 'normal',
        target_roles: announcement.target_roles || [],
        is_pinned: announcement.is_pinned || false,
        publish_now: false,
        expires_at: announcement.expires_at || '',
    });

    const toggleRole = (roleName) => {
        setData('target_roles',
            data.target_roles.includes(roleName)
                ? data.target_roles.filter(r => r !== roleName)
                : [...data.target_roles, roleName]
        );
    };

    const submit = (e) => {
        e.preventDefault();
        put(route('announcements.update', announcement.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Edit Announcement" />

            <div className="p-4 md:p-6 max-w-[800px] mx-auto space-y-6">
                {/* Back */}
                <Link
                    href={route('announcements.index')}
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                    <i className="fi fi-rr-arrow-left text-xs" />
                    Back to Announcements
                </Link>

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Edit Announcement</h1>
                        <p className="text-sm text-gray-500 mt-1">Edit announcement content and settings.</p>
                    </div>
                    {isPublished && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                            Published
                        </span>
                    )}
                </div>

                <form onSubmit={submit} className="space-y-6">
                    {/* Content */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
                        <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <i className="fi fi-rr-document text-primary-500" />
                            Content
                        </h2>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={e => setData('title', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                                placeholder="Enter announcement title..."
                            />
                            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Content <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={data.body}
                                onChange={e => setData('body', e.target.value)}
                                rows={8}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-y"
                                placeholder="Write announcement content..."
                            />
                            {errors.body && <p className="text-xs text-red-500 mt-1">{errors.body}</p>}
                        </div>
                    </div>

                    {/* Settings */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
                        <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <i className="fi fi-rr-settings text-primary-500" />
                            Settings
                        </h2>

                        {/* Priority */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {PRIORITIES.map(p => (
                                    <button
                                        key={p.value}
                                        type="button"
                                        onClick={() => setData('priority', p.value)}
                                        className={`p-3 rounded-lg border text-left transition-all ${
                                            data.priority === p.value
                                                ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <p className="text-sm font-medium text-gray-900">{p.label}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{p.desc}</p>
                                    </button>
                                ))}
                            </div>
                            {errors.priority && <p className="text-xs text-red-500 mt-1">{errors.priority}</p>}
                        </div>

                        {/* Toggles */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={data.is_pinned}
                                    onChange={e => setData('is_pinned', e.target.checked)}
                                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                />
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Pin</p>
                                    <p className="text-xs text-gray-500">Display at top of list</p>
                                </div>
                            </label>
                            {!isPublished && (
                                <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={data.publish_now}
                                        onChange={e => setData('publish_now', e.target.checked)}
                                        className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                    />
                                    <div>
                                    <p className="text-sm font-medium text-gray-900">Publish Now</p>
                                    <p className="text-xs text-gray-500">Send notifications immediately</p>
                                    </div>
                                </label>
                            )}
                        </div>

                        {/* Expires at */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Expiry Date <span className="text-xs text-gray-400">(optional)</span>
                            </label>
                            <input
                                type="datetime-local"
                                value={data.expires_at}
                                onChange={e => setData('expires_at', e.target.value)}
                                className="w-full md:w-1/2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                            />
                            {errors.expires_at && <p className="text-xs text-red-500 mt-1">{errors.expires_at}</p>}
                        </div>
                    </div>

                    {/* Target Roles */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
                        <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <i className="fi fi-rr-users text-primary-500" />
                            Target
                        </h2>
                        <p className="text-xs text-gray-500">
                            Select roles that will receive this announcement. Leave empty for all users.
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {roles.map(r => (
                                <label
                                    key={r.name}
                                    className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                                        data.target_roles.includes(r.name)
                                            ? 'border-primary-500 bg-primary-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={data.target_roles.includes(r.name)}
                                        onChange={() => toggleRole(r.name)}
                                        className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                    />
                                    <span className="text-sm text-gray-700">{r.display_name || r.name}</span>
                                </label>
                            ))}
                        </div>
                        {data.target_roles.length === 0 && (
                            <p className="text-xs text-blue-600 flex items-center gap-1">
                                <i className="fi fi-rr-info text-[10px]" />
                                All users will receive this announcement.
                            </p>
                        )}
                        {errors.target_roles && <p className="text-xs text-red-500">{errors.target_roles}</p>}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3">
                        <Link
                            href={route('announcements.index')}
                            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <i className="fi fi-rr-spinner animate-spin text-xs" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <i className="fi fi-rr-check text-xs" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
