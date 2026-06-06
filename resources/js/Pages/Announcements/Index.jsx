import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';

const PRIORITY_STYLES = {
    urgent: { label: 'Urgent', bg: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
    high: { label: 'High', bg: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
    normal: { label: 'Normal', bg: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
    low: { label: 'Low', bg: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
};

function AnnouncementCard({ announcement }) {
    const pStyle = PRIORITY_STYLES[announcement.priority] || PRIORITY_STYLES.normal;

    return (
        <Link
            href={route('announcements.show', announcement.id)}
            className={`block bg-white rounded-xl border transition-all hover:shadow-md ${
                !announcement.is_read ? 'border-primary-200 ring-1 ring-primary-100' : 'border-gray-100'
            }`}
        >
            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                            {announcement.is_pinned && (
                                <span className="text-yellow-500" title="Pinned">
                                    <i className="fi fi-rr-thumbtack text-xs" />
                                </span>
                            )}
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${pStyle.bg}`}>
                                {pStyle.label}
                            </span>
                            {!announcement.is_read && (
                                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-primary-100 text-primary-700">
                                    New
                                </span>
                            )}
                            {announcement.target_roles?.length > 0 && (
                                <span className="text-xs text-gray-400">
                                    <i className="fi fi-rr-shield text-[10px] mr-0.5" />
                                    {announcement.target_roles.join(', ')}
                                </span>
                            )}
                        </div>
                        <h3 className={`text-base ${!announcement.is_read ? 'font-bold text-gray-900' : 'font-semibold text-gray-800'}`}>
                            {announcement.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                            {announcement.body}
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                    <div className="flex items-center gap-2">
                        {announcement.author?.avatar ? (
                            <img src={announcement.author.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                        ) : (
                            <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                                <span className="text-[10px] font-bold text-primary-600">
                                    {announcement.author?.name?.charAt(0) || '?'}
                                </span>
                            </div>
                        )}
                        <span className="text-xs text-gray-500">{announcement.author?.name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span title={announcement.published_at}>{announcement.published_ago}</span>
                        <span><i className="fi fi-rr-eye text-[10px] mr-0.5" /> {announcement.readers_count}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}

export default function Index() {
    const { announcements, auth, flash } = usePage().props;
    const permissions = auth?.permissions || [];
    const canCreate = permissions.includes('users.create'); // admins can create announcements

    return (
        <AuthenticatedLayout>
            <Head title="Announcements" />

            <div className="p-4 md:p-6 max-w-[900px] mx-auto space-y-6">
                {/* Flash */}
                {flash?.success && (
                    <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-50 border border-green-100 text-sm text-green-700">
                        <i className="fi fi-rr-check-circle" />
                        {flash.success}
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            <i className="fi fi-rr-megaphone text-primary-500 mr-2" />
                            Announcements
                        </h1>
                        <p className="text-sm text-gray-400 mt-0.5">
                            Important announcements and information from system administrators.
                        </p>
                    </div>
                    {canCreate && (
                        <Link
                            href={route('announcements.create')}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                        >
                            <i className="fi fi-rr-plus text-xs" />
                            New Announcement
                        </Link>
                    )}
                </div>

                {/* List */}
                {announcements.data.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
                        <i className="fi fi-rr-megaphone text-4xl text-gray-200" />
                            <p className="text-sm text-gray-400 mt-3">No announcements at this time.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {announcements.data.map((a) => (
                            <AnnouncementCard key={a.id} announcement={a} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {announcements.last_page > 1 && (
                    <div className="flex items-center justify-center gap-1 pt-2">
                        {announcements.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url || '#'}
                                preserveScroll
                                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                                    link.active
                                        ? 'bg-primary-600 text-white'
                                        : link.url
                                            ? 'text-gray-500 hover:bg-gray-100'
                                            : 'text-gray-300 cursor-not-allowed'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
