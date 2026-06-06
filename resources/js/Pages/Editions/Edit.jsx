import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Edit({ edition }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        name: edition.name,
        year: edition.year,
        theme: edition.theme || '',
        logo: null,
        start_date: edition.start_date || '',
        end_date: edition.end_date || '',
        registration_start: edition.registration_start || '',
        registration_end: edition.registration_end || '',
        status: edition.status,
        description: edition.description || '',
    });

    const [preview, setPreview] = useState(edition.logo);

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('logo', file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('editions.update', edition.id), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('editions.index')}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <i className="fi fi-rr-arrow-left text-sm" />
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Edition
                    </h2>
                </div>
            }
        >
            <Head title="Edit Edition" />

            <div className="py-6">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <form onSubmit={submit} className="space-y-6 bg-white p-6 shadow sm:rounded-lg">

                        {/* Logo */}
                        <div>
                            <InputLabel value="Edition Logo" />
                            <div className="mt-2 flex items-center gap-4">
                                <div className="h-16 w-16 overflow-hidden rounded-lg bg-gray-100">
                                    {preview ? (
                                        <img src={preview} alt="Preview" className="h-full w-full object-contain p-1" />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-gray-400">
                                            <i className="fi fi-rr-calendar text-2xl" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoChange}
                                        className="text-sm text-gray-500 file:mr-2 file:rounded-md file:border-0 file:bg-primary-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100"
                                    />
                                    <p className="mt-1 text-xs text-gray-400">Max 2MB. JPG, PNG, GIF.</p>
                                </div>
                            </div>
                            <InputError message={errors.logo} className="mt-1" />
                        </div>

                        {/* Name & Year */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="name" value="Edition Name" />
                                <TextInput
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. SAF 2026"
                                    required
                                    isFocused
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="year" value="Year" />
                                <TextInput
                                    id="year"
                                    type="number"
                                    min="2020"
                                    max="2099"
                                    value={data.year}
                                    onChange={(e) => setData('year', parseInt(e.target.value) || new Date().getFullYear())}
                                    className="mt-1 block w-full"
                                    required
                                />
                                <InputError message={errors.year} className="mt-1" />
                            </div>
                        </div>

                        {/* Theme */}
                        <div>
                            <InputLabel htmlFor="theme" value="Theme / Tagline" />
                            <TextInput
                                id="theme"
                                value={data.theme}
                                onChange={(e) => setData('theme', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder='e.g. "United Through Sports"'
                            />
                            <InputError message={errors.theme} className="mt-1" />
                        </div>

                        {/* Event Dates */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="start_date" value="Event Start Date" />
                                <TextInput
                                    id="start_date"
                                    type="date"
                                    value={data.start_date}
                                    onChange={(e) => setData('start_date', e.target.value)}
                                    className="mt-1 block w-full"
                                />
                                <InputError message={errors.start_date} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="end_date" value="Event End Date" />
                                <TextInput
                                    id="end_date"
                                    type="date"
                                    value={data.end_date}
                                    onChange={(e) => setData('end_date', e.target.value)}
                                    className="mt-1 block w-full"
                                />
                                <InputError message={errors.end_date} className="mt-1" />
                            </div>
                        </div>

                        {/* Registration Dates */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="registration_start" value="Registration Opens" />
                                <TextInput
                                    id="registration_start"
                                    type="date"
                                    value={data.registration_start}
                                    onChange={(e) => setData('registration_start', e.target.value)}
                                    className="mt-1 block w-full"
                                />
                                <InputError message={errors.registration_start} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="registration_end" value="Registration Closes" />
                                <TextInput
                                    id="registration_end"
                                    type="date"
                                    value={data.registration_end}
                                    onChange={(e) => setData('registration_end', e.target.value)}
                                    className="mt-1 block w-full"
                                />
                                <InputError message={errors.registration_end} className="mt-1" />
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <InputLabel htmlFor="description" value="Description" />
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                rows={3}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                placeholder="Brief description of this edition..."
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>

                        {/* Status */}
                        <div>
                            <InputLabel htmlFor="status" value="Status" />
                            <select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                            >
                                <option value="upcoming">Upcoming</option>
                                <option value="active">Active</option>
                                <option value="completed">Completed</option>
                            </select>
                            <p className="mt-1 text-xs text-gray-400">Setting as "Active" will deactivate any currently active edition.</p>
                            <InputError message={errors.status} className="mt-1" />
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-6">
                            <Link
                                href={route('editions.index')}
                                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50"
                            >
                                {processing && <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                                Update Edition
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
