import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function General({ settings, fonts, timezones }) {
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        site_font: settings.site_font || 'Inter',
        site_timezone: settings.site_timezone || 'UTC',
        site_favicon: null,
        site_logo: null,
    });

    const faviconInput = useRef(null);
    const logoInput = useRef(null);
    const restoreInput = useRef(null);

    const [faviconPreview, setFaviconPreview] = useState(
        settings.site_favicon ? `/storage/${settings.site_favicon}` : null
    );
    const [logoPreview, setLogoPreview] = useState(
        settings.site_logo ? `/storage/${settings.site_logo}` : null
    );

    const handleFaviconChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('site_favicon', file);
            setFaviconPreview(URL.createObjectURL(file));
        }
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('site_logo', file);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('settings.general.update'), {
            forceFormData: true,
        });
    };

    const removeFavicon = () => {
        if (confirm('Remove favicon?')) {
            router.delete(route('settings.remove-favicon'));
            setFaviconPreview(null);
        }
    };

    const removeLogo = () => {
        if (confirm('Remove logo?')) {
            router.delete(route('settings.remove-logo'));
            setLogoPreview(null);
        }
    };

    const handleRestore = (e) => {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('backup_file', file);
            router.post(route('settings.restore'), formData);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    General Settings
                </h2>
            }
        >
            <Head title="General Settings" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    {/* Flash messages */}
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

                    <form onSubmit={submit} className="space-y-6">
                        {/* Font System */}
                        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                            <div className="border-b border-gray-200 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-text mr-2 text-gray-400" />
                                    System Font
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Choose the font used throughout the system interface.
                                </p>
                            </div>
                            <div className="px-6 py-4">
                                <select
                                    value={data.site_font}
                                    onChange={(e) => setData('site_font', e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                >
                                    {Object.entries(fonts).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                                {errors.site_font && (
                                    <p className="mt-1 text-sm text-red-600">{errors.site_font}</p>
                                )}
                                <div
                                    className="mt-3 rounded-lg border border-gray-100 bg-gray-50 p-4 text-sm text-gray-600"
                                    style={{ fontFamily: data.site_font }}
                                >
                                    Preview: The quick brown fox jumps over the lazy dog. (
                                    {data.site_font})
                                </div>
                            </div>
                        </div>

                        {/* Timezone */}
                        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                            <div className="border-b border-gray-200 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-clock mr-2 text-gray-400" />
                                    Timezone (UTC)
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Set the default timezone for dates and times displayed in the system.
                                </p>
                            </div>
                            <div className="px-6 py-4">
                                <select
                                    value={data.site_timezone}
                                    onChange={(e) => setData('site_timezone', e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                >
                                    {Object.entries(timezones).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                                {errors.site_timezone && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.site_timezone}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Favicon */}
                        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                            <div className="border-b border-gray-200 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-picture mr-2 text-gray-400" />
                                    Favicon
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Upload a favicon for the browser tab. Recommended: 32×32 or 64×64 pixels, ICO/PNG/SVG format.
                                </p>
                            </div>
                            <div className="px-6 py-4">
                                <div className="flex items-center gap-6">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
                                        {faviconPreview ? (
                                            <img
                                                src={faviconPreview}
                                                alt="Favicon preview"
                                                className="h-10 w-10 object-contain"
                                            />
                                        ) : (
                                            <i className="fi fi-rr-browser text-2xl text-gray-300" />
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => faviconInput.current?.click()}
                                                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                                            >
                                                <i className="fi fi-rr-upload mr-1.5" />
                                                Upload
                                            </button>
                                            {faviconPreview && settings.site_favicon && (
                                                <button
                                                    type="button"
                                                    onClick={removeFavicon}
                                                    className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 shadow-sm transition hover:bg-red-50"
                                                >
                                                    <i className="fi fi-rr-trash mr-1.5" />
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400">
                                            Max 512KB · ICO, PNG, JPG, SVG
                                        </p>
                                    </div>
                                </div>
                                <input
                                    ref={faviconInput}
                                    type="file"
                                    className="hidden"
                                    accept=".ico,.png,.jpg,.jpeg,.svg"
                                    onChange={handleFaviconChange}
                                />
                                {errors.site_favicon && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {errors.site_favicon}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Logo */}
                        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                            <div className="border-b border-gray-200 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-graphic-style mr-2 text-gray-400" />
                                    System Logo
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Upload the system logo displayed in the sidebar and login page. Recommended: PNG/SVG with transparent background.
                                </p>
                            </div>
                            <div className="px-6 py-4">
                                <div className="flex items-center gap-6">
                                    <div className="flex h-20 w-40 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
                                        {logoPreview ? (
                                            <img
                                                src={logoPreview}
                                                alt="Logo preview"
                                                className="max-h-16 max-w-36 object-contain"
                                            />
                                        ) : (
                                            <i className="fi fi-rr-gallery text-2xl text-gray-300" />
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => logoInput.current?.click()}
                                                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                                            >
                                                <i className="fi fi-rr-upload mr-1.5" />
                                                Upload
                                            </button>
                                            {logoPreview && settings.site_logo && (
                                                <button
                                                    type="button"
                                                    onClick={removeLogo}
                                                    className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 shadow-sm transition hover:bg-red-50"
                                                >
                                                    <i className="fi fi-rr-trash mr-1.5" />
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400">
                                            Max 2MB · PNG, JPG, SVG, WebP
                                        </p>
                                    </div>
                                </div>
                                <input
                                    ref={logoInput}
                                    type="file"
                                    className="hidden"
                                    accept=".png,.jpg,.jpeg,.svg,.webp"
                                    onChange={handleLogoChange}
                                />
                                {errors.site_logo && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {errors.site_logo}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Backup & Restore */}
                        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                            <div className="border-b border-gray-200 px-6 py-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    <i className="fi fi-rr-database mr-2 text-gray-400" />
                                    Backup & Restore
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Download a backup of your settings or restore from a previous backup file.
                                </p>
                            </div>
                            <div className="px-6 py-4">
                                <div className="flex flex-wrap gap-3">
                                    <a
                                        href={route('settings.backup')}
                                        className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                                    >
                                        <i className="fi fi-rr-download mr-2" />
                                        Download Backup
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => restoreInput.current?.click()}
                                        className="inline-flex items-center rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-amber-700 shadow-sm transition hover:bg-amber-50"
                                    >
                                        <i className="fi fi-rr-undo mr-2" />
                                        Restore from Backup
                                    </button>
                                </div>
                                <input
                                    ref={restoreInput}
                                    type="file"
                                    className="hidden"
                                    accept=".json"
                                    onChange={handleRestore}
                                />
                                {errors.backup_file && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {errors.backup_file}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Save Button */}
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <svg
                                            className="mr-2 h-4 w-4 animate-spin"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                        >
                                            <circle
                                                className="opacity-25"
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="4"
                                            />
                                            <path
                                                className="opacity-75"
                                                fill="currentColor"
                                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                            />
                                        </svg>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <i className="fi fi-rr-disk mr-2" />
                                        Save Settings
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
