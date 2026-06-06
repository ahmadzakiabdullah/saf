import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Create({ managers }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        code: '',
        short_name: '',
        logo: null,
        color: '#6366f1',
        manager_id: '',
        phone: '',
        email: '',
        status: 'active',
    });

    const [preview, setPreview] = useState(null);

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('logo', file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('faculties.store'), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('faculties.index')}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <i className="fi fi-rr-arrow-left text-sm" />
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Add Faculty
                    </h2>
                </div>
            }
        >
            <Head title="Add Faculty" />

            <div className="py-6">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <form onSubmit={submit} className="space-y-6 bg-white p-6 shadow sm:rounded-lg">

                        {/* Logo */}
                        <div>
                            <InputLabel value="Logo" />
                            <div className="mt-2 flex items-center gap-4">
                                <div className="h-16 w-16 overflow-hidden rounded-lg bg-gray-100">
                                    {preview ? (
                                        <img src={preview} alt="Preview" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-gray-400 bg-gray-100">
                                            <i className="fi fi-rr-building text-2xl" />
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

                        {/* Name & Code */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="name" value="Faculty Name" />
                                <TextInput
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 block w-full"
                                    required
                                    isFocused
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="code" value="Code" />
                                <TextInput
                                    id="code"
                                    value={data.code}
                                    onChange={(e) => setData('code', e.target.value.toUpperCase())}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. FTMK"
                                    required
                                />
                                <InputError message={errors.code} className="mt-1" />
                            </div>
                        </div>

                        {/* Short Name & Color */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="short_name" value="Short Name" />
                                <TextInput
                                    id="short_name"
                                    value={data.short_name}
                                    onChange={(e) => setData('short_name', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. FTMK"
                                />
                                <InputError message={errors.short_name} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="color" value="Faculty Color" />
                                <div className="mt-1 flex items-center gap-2">
                                    <input
                                        type="color"
                                        id="color"
                                        value={data.color || '#6366f1'}
                                        onChange={(e) => setData('color', e.target.value)}
                                        className="h-10 w-10 cursor-pointer rounded-lg border border-gray-200"
                                    />
                                    <TextInput
                                        value={data.color || ''}
                                        onChange={(e) => setData('color', e.target.value)}
                                        className="block w-full"
                                        placeholder="#6366f1"
                                    />
                                </div>
                                <p className="mt-1 text-xs text-gray-400">Used as the team colour badge across the system.</p>
                                <InputError message={errors.color} className="mt-1" />
                            </div>
                        </div>

                        {/* Manager */}
                        <div>
                            <InputLabel htmlFor="manager_id" value="Manager" />
                            <select
                                id="manager_id"
                                value={data.manager_id}
                                onChange={(e) => setData('manager_id', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                            >
                                <option value="">— No Manager —</option>
                                {managers.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name} ({m.email})
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.manager_id} className="mt-1" />
                        </div>

                        {/* Phone & Email */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="phone" value="Phone" />
                                <TextInput
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. 06-270 1234"
                                />
                                <InputError message={errors.phone} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="email" value="Email" />
                                <TextInput
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. ftmk@utem.edu.my"
                                />
                                <InputError message={errors.email} className="mt-1" />
                            </div>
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
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                            <InputError message={errors.status} className="mt-1" />
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-6">
                            <Link
                                href={route('faculties.index')}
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
                                Create Faculty
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
