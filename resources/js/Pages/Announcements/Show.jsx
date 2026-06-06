import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

const PRIORITY_STYLES = {
    urgent: { label: 'Urgent', bg: 'bg-red-100 text-red-700' },
    high: { label: 'High', bg: 'bg-orange-100 text-orange-700' },
    normal: { label: 'Normal', bg: 'bg-blue-100 text-blue-700' },
    low: { label: 'Low', bg: 'bg-gray-100 text-gray-600' },
};

export default function Show() {
    const { announcement, auth } = usePage().props;
    const pStyle = PRIORITY_STYLES[announcement.priority] || PRIORITY_STYLES.normal;
    const permissions = auth?.permissions || [];
    const canEdit = permissions.includes('users.create');

    return (
        <AuthenticatedLayout>
            <Head title={announcement.title} />

            <div className="p-4 md:p-6 max-w-[800px] mx-auto space-y-6">
                {/* Back */}
                <Link
                    href={route('announcements.index')}
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                    <i className="fi fi-rr-arrow-left text-xs" />
                    Back to Announcements
                </Link>

                {/* Article */}
                <article className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    {/* Priority bar */}
                    <div className={`h-1 ${
                        announcement.priority === 'urgent' ? 'bg-red-500' :
                        announcement.priority === 'high' ? 'bg-orange-500' :
                        announcement.priority === 'normal' ? 'bg-blue-500' : 'bg-gray-400'
                    }`} />

                    <div className="p-6 md:p-8">
                        {/* Meta */}
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                            {announcement.is_pinned && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-100 text-yellow-700">
                                    <i className="fi fi-rr-thumbtack text-[10px]" /> Pinned
                                </span>
                            )}
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${pStyle.bg}`}>
                                {pStyle.label}
                            </span>
                            {announcement.target_roles?.length > 0 && (
                                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-600">
                                    <i className="fi fi-rr-shield text-[10px] mr-0.5" />
                                    {announcement.target_roles.join(', ')}
                                </span>
                            )}
                        </div>

                        {/* Title */}
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">
                            {announcement.title}
                        </h1>

                        {/* Author + date */}
                        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
                            {announcement.author?.avatar ? (
                                <img src={announcement.author.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                                    <span className="text-sm font-bold text-primary-600">
                                        {announcement.author?.name?.charAt(0) || '?'}
                                    </span>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-gray-900">{announcement.author?.name}</p>
                                <p className="text-xs text-gray-400">
                                    Published {announcement.published_at}
                                    {announcement.expires_at && (
                                        <> · Expires {announcement.expires_at}</>
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                            {announcement.body}
                        </div>
                    </div>
                </article>

                {/* Admin actions */}
                {canEdit && (
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('announcements.edit', announcement.id)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                        >
                            <i className="fi fi-rr-pencil text-xs" />
                            Edit
                        </Link>
                        <Link
                            href={route('announcements.destroy', announcement.id)}
                            method="delete"
                            as="button"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors"
                        >
                            <i className="fi fi-rr-trash text-xs" />
                            Delete
                        </Link>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
