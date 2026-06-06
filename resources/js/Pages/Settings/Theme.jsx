import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

function SectionCard({ icon, title, description, children }) {
    return (
        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
            <div className="border-b border-gray-200 px-6 py-4">
                <h3 className="text-base font-semibold text-gray-900">
                    <i className={icon + ' mr-2 text-gray-400'} />
                    {title}
                </h3>
                {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
            </div>
            <div className="px-6 py-5">{children}</div>
        </div>
    );
}

function OptionButton({ selected, onClick, children, className = '' }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={
                'flex items-center justify-center rounded-lg border-2 px-4 py-2.5 text-sm font-medium transition-all ' +
                (selected
                    ? 'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50') +
                ' ' + className
            }
        >
            {children}
        </button>
    );
}

function ColorSwatch({ color, hex, label, selected, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={label}
            className={
                'group relative flex h-10 w-10 items-center justify-center rounded-full transition-all ' +
                (selected ? 'ring-2 ring-offset-2' : 'hover:scale-110')
            }
            style={{
                backgroundColor: hex,
                ringColor: selected ? hex : undefined,
            }}
        >
            {selected && (
                <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
            )}
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-gray-400 opacity-0 transition-opacity group-hover:opacity-100">
                {label}
            </span>
        </button>
    );
}

const RADIUS_OPTIONS = [
    { value: 'none', label: 'None', preview: 'rounded-none' },
    { value: 'sm', label: 'Small', preview: 'rounded-sm' },
    { value: 'md', label: 'Medium', preview: 'rounded-md' },
    { value: 'lg', label: 'Large', preview: 'rounded-lg' },
    { value: 'xl', label: 'Extra Large', preview: 'rounded-xl' },
];

export default function Theme({ settings, colorPresets }) {
    const { flash } = usePage().props;

    const { data, setData, post, processing } = useForm({
        theme_mode: settings.theme_mode,
        theme_color: settings.theme_color,
        theme_sidebar: settings.theme_sidebar,
        theme_topbar: settings.theme_topbar,
        theme_radius: settings.theme_radius,
        theme_density: settings.theme_density,
        theme_sidebar_position: settings.theme_sidebar_position,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('settings.theme.update'));
    };

    const resetTheme = () => {
        if (confirm('Reset all theme settings to defaults?')) {
            post(route('settings.theme.reset'));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Theme Settings
                </h2>
            }
        >
            <Head title="Theme Settings" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    {/* Flash messages */}
                    {flash?.success && (
                        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                            <i className="fi fi-rr-check-circle mr-2" />
                            {flash.success}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-6">
                        {/* Appearance Mode */}
                        <SectionCard
                            icon="fi fi-rr-moon"
                            title="Appearance Mode"
                            description="Choose between light, dark, or system preference."
                        >
                            <div className="grid grid-cols-3 gap-3">
                                <OptionButton
                                    selected={data.theme_mode === 'light'}
                                    onClick={() => setData('theme_mode', 'light')}
                                >
                                    <i className="fi fi-rr-sun mr-2" />
                                    Light
                                </OptionButton>
                                <OptionButton
                                    selected={data.theme_mode === 'dark'}
                                    onClick={() => setData('theme_mode', 'dark')}
                                >
                                    <i className="fi fi-rr-moon mr-2" />
                                    Dark
                                </OptionButton>
                                <OptionButton
                                    selected={data.theme_mode === 'system'}
                                    onClick={() => setData('theme_mode', 'system')}
                                >
                                    <i className="fi fi-rr-computer mr-2" />
                                    System
                                </OptionButton>
                            </div>
                        </SectionCard>

                        {/* Primary Color */}
                        <SectionCard
                            icon="fi fi-rr-palette"
                            title="Primary Color"
                            description="Select the primary accent color used throughout the interface."
                        >
                            <div className="flex flex-wrap gap-5 pb-4">
                                {Object.entries(colorPresets).map(([key, preset]) => (
                                    <ColorSwatch
                                        key={key}
                                        color={key}
                                        hex={preset.primary}
                                        label={preset.label}
                                        selected={data.theme_color === key}
                                        onClick={() => setData('theme_color', key)}
                                    />
                                ))}
                            </div>
                            <div className="mt-2 flex items-center gap-2 rounded-lg bg-gray-50 px-4 py-2.5">
                                <div
                                    className="h-5 w-5 rounded-full"
                                    style={{ backgroundColor: colorPresets[data.theme_color]?.primary }}
                                />
                                <span className="text-sm font-medium text-gray-700">
                                    {colorPresets[data.theme_color]?.label}
                                </span>
                                <span className="text-xs text-gray-400">
                                    {colorPresets[data.theme_color]?.primary}
                                </span>
                            </div>
                        </SectionCard>

                        {/* Sidebar Style */}
                        <SectionCard
                            icon="fi fi-rr-sidebar"
                            title="Sidebar Style"
                            description="Choose the sidebar appearance."
                        >
                            <div className="grid grid-cols-2 gap-4">
                                {/* Light sidebar */}
                                <button
                                    type="button"
                                    onClick={() => setData('theme_sidebar', 'light')}
                                    className={
                                        'group overflow-hidden rounded-lg border-2 transition-all ' +
                                        (data.theme_sidebar === 'light'
                                            ? 'border-primary-500 ring-1 ring-primary-500'
                                            : 'border-gray-200 hover:border-gray-300')
                                    }
                                >
                                    <div className="flex h-24">
                                        <div className="flex w-10 flex-col gap-1.5 border-r border-gray-200 bg-white p-2">
                                            <div className="h-1.5 w-full rounded bg-gray-300" />
                                            <div className="h-1.5 w-full rounded bg-primary-400" />
                                            <div className="h-1.5 w-full rounded bg-gray-200" />
                                            <div className="h-1.5 w-full rounded bg-gray-200" />
                                        </div>
                                        <div className="flex-1 bg-gray-50 p-2">
                                            <div className="h-2 w-3/4 rounded bg-gray-200" />
                                            <div className="mt-2 h-8 rounded bg-white" />
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600">
                                        Light
                                    </div>
                                </button>

                                {/* Dark sidebar */}
                                <button
                                    type="button"
                                    onClick={() => setData('theme_sidebar', 'dark')}
                                    className={
                                        'group overflow-hidden rounded-lg border-2 transition-all ' +
                                        (data.theme_sidebar === 'dark'
                                            ? 'border-primary-500 ring-1 ring-primary-500'
                                            : 'border-gray-200 hover:border-gray-300')
                                    }
                                >
                                    <div className="flex h-24">
                                        <div className="flex w-10 flex-col gap-1.5 bg-gray-900 p-2">
                                            <div className="h-1.5 w-full rounded bg-gray-600" />
                                            <div className="h-1.5 w-full rounded bg-primary-400" />
                                            <div className="h-1.5 w-full rounded bg-gray-700" />
                                            <div className="h-1.5 w-full rounded bg-gray-700" />
                                        </div>
                                        <div className="flex-1 bg-gray-50 p-2">
                                            <div className="h-2 w-3/4 rounded bg-gray-200" />
                                            <div className="mt-2 h-8 rounded bg-white" />
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600">
                                        Dark
                                    </div>
                                </button>
                            </div>
                        </SectionCard>

                        {/* Top Bar Style */}
                        <SectionCard
                            icon="fi fi-rr-menu-burger"
                            title="Top Bar Style"
                            description="Select the header bar style."
                        >
                            <div className="grid grid-cols-3 gap-3">
                                <OptionButton
                                    selected={data.theme_topbar === 'white'}
                                    onClick={() => setData('theme_topbar', 'white')}
                                >
                                    <span className="mr-2 inline-block h-3 w-3 rounded-full border border-gray-300 bg-white" />
                                    White
                                </OptionButton>
                                <OptionButton
                                    selected={data.theme_topbar === 'colored'}
                                    onClick={() => setData('theme_topbar', 'colored')}
                                >
                                    <span
                                        className="mr-2 inline-block h-3 w-3 rounded-full"
                                        style={{ backgroundColor: colorPresets[data.theme_color]?.primary }}
                                    />
                                    Colored
                                </OptionButton>
                                <OptionButton
                                    selected={data.theme_topbar === 'dark'}
                                    onClick={() => setData('theme_topbar', 'dark')}
                                >
                                    <span className="mr-2 inline-block h-3 w-3 rounded-full bg-gray-800" />
                                    Dark
                                </OptionButton>
                            </div>
                        </SectionCard>

                        {/* Border Radius */}
                        <SectionCard
                            icon="fi fi-rr-vector-polygon"
                            title="Border Radius"
                            description="Control the roundness of UI elements."
                        >
                            <div className="grid grid-cols-5 gap-3">
                                {RADIUS_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setData('theme_radius', opt.value)}
                                        className={
                                            'flex flex-col items-center gap-2 rounded-lg border-2 p-3 transition-all ' +
                                            (data.theme_radius === opt.value
                                                ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                                                : 'border-gray-200 hover:border-gray-300')
                                        }
                                    >
                                        <div
                                            className={'h-8 w-8 border-2 border-gray-400 bg-gray-100 ' + opt.preview}
                                        />
                                        <span className="text-xs font-medium text-gray-600">{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        </SectionCard>

                        {/* Layout Density */}
                        <SectionCard
                            icon="fi fi-rr-apps"
                            title="Layout Density"
                            description="Adjust the spacing and padding of UI elements."
                        >
                            <div className="grid grid-cols-3 gap-3">
                                <OptionButton
                                    selected={data.theme_density === 'compact'}
                                    onClick={() => setData('theme_density', 'compact')}
                                >
                                    <i className="fi fi-rr-compress mr-2" />
                                    Compact
                                </OptionButton>
                                <OptionButton
                                    selected={data.theme_density === 'comfortable'}
                                    onClick={() => setData('theme_density', 'comfortable')}
                                >
                                    <i className="fi fi-rr-align-justify mr-2" />
                                    Comfortable
                                </OptionButton>
                                <OptionButton
                                    selected={data.theme_density === 'spacious'}
                                    onClick={() => setData('theme_density', 'spacious')}
                                >
                                    <i className="fi fi-rr-expand mr-2" />
                                    Spacious
                                </OptionButton>
                            </div>
                        </SectionCard>

                        {/* Sidebar Position */}
                        <SectionCard
                            icon="fi fi-rr-layout-fluid"
                            title="Sidebar Position"
                            description="Choose how the sidebar behaves on scroll."
                        >
                            <div className="grid grid-cols-2 gap-3">
                                <OptionButton
                                    selected={data.theme_sidebar_position === 'fixed'}
                                    onClick={() => setData('theme_sidebar_position', 'fixed')}
                                >
                                    <i className="fi fi-rr-lock mr-2" />
                                    Fixed
                                </OptionButton>
                                <OptionButton
                                    selected={data.theme_sidebar_position === 'sticky'}
                                    onClick={() => setData('theme_sidebar_position', 'sticky')}
                                >
                                    <i className="fi fi-rr-pin mr-2" />
                                    Sticky
                                </OptionButton>
                            </div>
                        </SectionCard>

                        {/* Actions */}
                        <div className="flex items-center justify-between">
                            <button
                                type="button"
                                onClick={resetTheme}
                                className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                            >
                                <i className="fi fi-rr-undo mr-2" />
                                Reset to Defaults
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <i className="fi fi-rr-disk mr-2" />
                                        Save Theme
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
