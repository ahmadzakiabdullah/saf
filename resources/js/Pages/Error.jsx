import { Head, Link, usePage } from '@inertiajs/react';

const ERRORS = {
    401: { title: 'Unauthorized', message: 'Please log in to continue.', color: 'text-yellow-500' },
    403: { title: 'Forbidden', message: 'You do not have permission to access this resource.', color: 'text-red-500' },
    404: { title: 'Not Found', message: 'The page you are looking for does not exist.', color: 'text-blue-500' },
    419: { title: 'Page Expired', message: 'Your session has expired. Please refresh and try again.', color: 'text-orange-500' },
    429: { title: 'Too Many Requests', message: 'Please slow down and try again later.', color: 'text-amber-500' },
    500: { title: 'Server Error', message: 'Something went wrong on our end.', color: 'text-red-500' },
    503: { title: 'Service Unavailable', message: 'We are currently down for maintenance.', color: 'text-amber-500' },
};

export default function Error({ status, title, message }) {
    const defaults = ERRORS[status] || { title: 'Error', message: 'An unexpected error occurred.', color: 'text-gray-500' };

    const pageTitle = title || defaults.title;
    const pageMessage = message || defaults.message;

    let isAuthenticated = false;
    try {
        const { auth } = usePage().props;
        isAuthenticated = !!auth?.user;
    } catch (e) {}

    return (
        <>
            <Head title={`${status} — ${pageTitle}`} />

            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
                <p className={`text-[8rem] font-black leading-none tracking-tighter ${defaults.color} opacity-15 select-none`}>
                    {status}
                </p>

                <h1 className="text-xl font-bold text-gray-900 -mt-4">{pageTitle}</h1>

                <p className="text-sm text-gray-500 mt-2 text-center max-w-sm">{pageMessage}</p>

                <div className="flex items-center gap-3 mt-8">
                    <button
                        onClick={() => window.history.back()}
                        className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                    >
                        ← Back
                    </button>
                    <Link
                        href={isAuthenticated ? '/dashboard' : '/'}
                        className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition"
                    >
                        {isAuthenticated ? 'Dashboard' : 'Home'}
                    </Link>
                </div>
            </div>
        </>
    );
}
