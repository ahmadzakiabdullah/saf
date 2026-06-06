import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ sport }) {
    const { data, setData, put, processing, errors } = useForm({
        name: sport.name,
        icon: sport.icon || '',
        category: sport.category,
        max_players: sport.max_players,
        quota_male: sport.quota_male,
        quota_female: sport.quota_female,
        managers: sport.managers,
        description: sport.description || '',
        venue: sport.venue || '',
        status: sport.status,
        phase: sport.phase,
    });

    const handleCategoryChange = (val) => {
        setData((prev) => {
            const updated = { ...prev, category: val };
            if (val === 'male') {
                updated.quota_male = prev.max_players;
                updated.quota_female = 0;
            } else if (val === 'female') {
                updated.quota_male = 0;
                updated.quota_female = prev.max_players;
            }
            return updated;
        });
    };

    const submit = (e) => {
        e.preventDefault();
        put(route('sports.update', sport.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('sports.index')}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <i className="fi fi-rr-arrow-left text-sm" />
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Sport
                    </h2>
                </div>
            }
        >
            <Head title="Edit Sport" />

            <div className="py-6">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <form onSubmit={submit} className="space-y-6 bg-white p-6 shadow sm:rounded-lg">

                        {/* Name & Icon */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="name" value="Sport Name" />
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
                                <InputLabel htmlFor="icon" value="Icon (Flaticon class)" />
                                <div className="mt-1 flex items-center gap-2">
                                    <TextInput
                                        id="icon"
                                        value={data.icon}
                                        onChange={(e) => setData('icon', e.target.value)}
                                        className="block w-full"
                                        placeholder="e.g. fi fi-rr-football"
                                    />
                                    {data.icon && (
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                                            <i className={`${data.icon} text-base`} />
                                        </div>
                                    )}
                                </div>
                                <InputError message={errors.icon} className="mt-1" />
                            </div>
                        </div>

                        {/* Category */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="category" value="Category" />
                                <select
                                    id="category"
                                    value={data.category}
                                    onChange={(e) => handleCategoryChange(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="mixed">Mixed</option>
                                </select>
                                <InputError message={errors.category} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="max_players" value="Total Players (Quota)" />
                                <TextInput
                                    id="max_players"
                                    type="number"
                                    min="1"
                                    max="200"
                                    value={data.max_players}
                                    onChange={(e) => setData('max_players', parseInt(e.target.value) || 1)}
                                    className="mt-1 block w-full"
                                    required
                                />
                                <InputError message={errors.max_players} className="mt-1" />
                            </div>
                        </div>

                        {/* Quota */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                            <div>
                                <InputLabel htmlFor="quota_male" value="Male Quota" />
                                <TextInput
                                    id="quota_male"
                                    type="number"
                                    min="0"
                                    max="200"
                                    value={data.quota_male}
                                    onChange={(e) => setData('quota_male', parseInt(e.target.value) || 0)}
                                    className="mt-1 block w-full"
                                    required
                                    disabled={data.category === 'female'}
                                />
                                <InputError message={errors.quota_male} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="quota_female" value="Female Quota" />
                                <TextInput
                                    id="quota_female"
                                    type="number"
                                    min="0"
                                    max="200"
                                    value={data.quota_female}
                                    onChange={(e) => setData('quota_female', parseInt(e.target.value) || 0)}
                                    className="mt-1 block w-full"
                                    required
                                    disabled={data.category === 'male'}
                                />
                                <InputError message={errors.quota_female} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="managers" value="Managers" />
                                <TextInput
                                    id="managers"
                                    type="number"
                                    min="0"
                                    max="10"
                                    value={data.managers}
                                    onChange={(e) => setData('managers', parseInt(e.target.value) || 0)}
                                    className="mt-1 block w-full"
                                    required
                                />
                                <InputError message={errors.managers} className="mt-1" />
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
                                placeholder="Brief description of the sport..."
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>

                        {/* Venue */}
                        <div>
                            <InputLabel htmlFor="venue" value="Location / Venue" />
                            <TextInput
                                id="venue"
                                value={data.venue}
                                onChange={(e) => setData('venue', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="e.g. Stadium A, Court 3"
                            />
                            <InputError message={errors.venue} className="mt-1" />
                        </div>

                        {/* Status & Phase */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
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
                            <div>
                                <InputLabel htmlFor="phase" value="Phase" />
                                <select
                                    id="phase"
                                    value={data.phase}
                                    onChange={(e) => setData('phase', parseInt(e.target.value))}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                >
                                    <option value={1}>Phase 1</option>
                                    <option value={2}>Phase 2</option>
                                </select>
                                <InputError message={errors.phase} className="mt-1" />
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-6">
                            <Link
                                href={route('sports.index')}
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
                                Update Sport
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
