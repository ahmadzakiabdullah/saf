import { router } from '@inertiajs/react';

export default function FacultySelector({ faculties, currentFacultyId, routeName, className = '' }) {
    const handleChange = (e) => {
        router.get(route(routeName), { faculty_id: e.target.value }, {
            preserveState: false,
            preserveScroll: false,
        });
    };

    return (
        <select
            value={currentFacultyId}
            onChange={handleChange}
            className={`rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:border-primary-500 focus:ring-primary-500 transition ${className}`}
        >
            {faculties.map((f) => (
                <option key={f.id} value={f.id}>
                    {f.short_name}
                </option>
            ))}
        </select>
    );
}
