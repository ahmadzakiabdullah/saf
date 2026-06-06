import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const MEDAL_ICONS = { gold: '🥇', silver: '🥈', bronze: '🥉' };
const MEDAL_COLORS = {
    gold:   { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700' },
    silver: { bg: 'bg-gray-50',   border: 'border-gray-200',   text: 'text-gray-600' },
    bronze: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
};

// ─── Faculty Logo Badge ──────────────────────────────────

function FacultyBadge({ faculty, size = 'md' }) {
    const dims = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-12 w-12' }[size] || 'h-10 w-10';
    const textSize = { sm: 'text-[10px]', md: 'text-xs', lg: 'text-sm' }[size] || 'text-xs';

    if (faculty?.faculty_logo_url) {
        return (
            <img src={faculty.faculty_logo_url} alt={faculty.faculty_short_name}
                className={`${dims} rounded-lg object-cover ring-1 ring-gray-200`} />
        );
    }
    return (
        <div className={`${dims} flex items-center justify-center rounded-lg font-bold ${textSize}`}
            style={{ backgroundColor: (faculty?.faculty_color || '#666') + '20', color: faculty?.faculty_color || '#666' }}>
            {(faculty?.faculty_short_name || '?').substring(0, 3)}
        </div>
    );
}

// ─── Podium for Top 3 ────────────────────────────────────

function Podium({ tallies }) {
    if (tallies.length < 3) return null;

    const podiumOrder = [tallies[1], tallies[0], tallies[2]]; // Silver, Gold, Bronze (visual)
    const heights = ['h-28', 'h-40', 'h-20'];
    const medals = ['silver', 'gold', 'bronze'];
    const positions = ['2nd', '1st', '3rd'];
    const ringColors = ['ring-gray-300', 'ring-yellow-400', 'ring-orange-400'];

    return (
        <div className="mb-8 flex items-end justify-center gap-3">
            {podiumOrder.map((t, i) => (
                <div key={t.faculty_id} className="flex flex-col items-center">
                    <div className="mb-2 flex flex-col items-center">
                        <div className={`mb-1 flex h-14 w-14 items-center justify-center rounded-full ring-3 ${ringColors[i]} bg-white shadow-sm overflow-hidden`}>
                            {t.faculty_logo_url ? (
                                <img src={t.faculty_logo_url} alt={t.faculty_short_name} className="h-full w-full object-cover" />
                            ) : (
                                <span className="text-sm font-bold" style={{ color: t.faculty_color }}>{t.faculty_short_name?.substring(0, 3)}</span>
                            )}
                        </div>
                        <span className="text-lg">{MEDAL_ICONS[medals[i]]}</span>
                        <span className="text-xs font-bold text-gray-700">{t.faculty_short_name}</span>
                        <span className="text-[10px] text-gray-400">{t.total_points} pts</span>
                    </div>
                    <div className={`${heights[i]} w-24 rounded-t-xl flex items-center justify-center ${
                        i === 1 ? 'bg-gradient-to-t from-yellow-400 to-yellow-300' :
                        i === 0 ? 'bg-gradient-to-t from-gray-300 to-gray-200' :
                        'bg-gradient-to-t from-orange-400 to-orange-300'
                    }`}>
                        <span className="text-lg font-black text-white">{positions[i]}</span>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─── Sport Medal Card ────────────────────────────────────

function SportMedalCard({ sport }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                    <i className={`${sport.sport_icon || 'fi fi-rr-trophy'} text-sm`} />
                </div>
                <div>
                    <h4 className="text-sm font-semibold text-gray-900">{sport.sport_name}</h4>
                    <span className="text-[10px] text-gray-400">{sport.sport_category_label}</span>
                </div>
            </div>
            <div className="space-y-1.5">
                {sport.medals.map((m, idx) => (
                    <div key={idx} className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 ${MEDAL_COLORS[m.medal].bg} ${MEDAL_COLORS[m.medal].border} border`}>
                        <span className="text-sm">{MEDAL_ICONS[m.medal]}</span>
                        <span className={`text-xs font-semibold ${MEDAL_COLORS[m.medal].text}`}>{m.faculty_short_name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────

export default function Index({ edition, tallies, sportMedals, pointSystem }) {
    const { auth } = usePage().props;
    const permissions = auth?.permissions || [];
    const canManage = permissions.includes('medals.manage');
    const [recalculating, setRecalculating] = useState(false);
    const [activeTab, setActiveTab] = useState('leaderboard');
    const flash = usePage().props.flash || {};

    const handleRecalculate = () => {
        if (recalculating) return;
        setRecalculating(true);
        router.post(route('medals.recalculate'), {}, {
            preserveScroll: true,
            onFinish: () => setRecalculating(false),
        });
    };

    const totalGold = tallies.reduce((s, t) => s + t.gold, 0);
    const totalSilver = tallies.reduce((s, t) => s + t.silver, 0);
    const totalBronze = tallies.reduce((s, t) => s + t.bronze, 0);
    const totalMedals = totalGold + totalSilver + totalBronze;

    return (
        <AuthenticatedLayout>
            <Head title="Medal Tally" />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                {/* Flash Message */}
                {flash?.success && (
                    <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                        <i className="fi fi-rr-check mr-2" />{flash.success}
                    </div>
                )}

                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
                            <i className="fi fi-rr-medal text-xl" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Medal Tally</h1>
                            <p className="mt-0.5 text-sm text-gray-500">
                                {edition ? `${edition.name} (${edition.year})` : 'No active edition'}
                                {' '}— Overall medal standings across all sports
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {tallies.length > 0 && (
                            <a
                                href={route('medals.export-pdf')}
                                target="_blank"
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                            >
                                <i className="fi fi-rr-file-pdf text-xs text-red-500" />
                                Export PDF
                            </a>
                        )}
                        {canManage && (
                            <button
                                onClick={handleRecalculate}
                                disabled={recalculating}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors disabled:opacity-50"
                            >
                                <i className={`fi fi-rr-refresh text-xs ${recalculating ? 'animate-spin' : ''}`} />
                                {recalculating ? 'Recalculating...' : 'Recalculate'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-yellow-100 bg-yellow-50 p-4 text-center">
                        <div className="text-2xl font-black text-yellow-600">{totalGold}</div>
                        <div className="text-xs font-medium text-yellow-700">🥇 Gold</div>
                    </div>
                    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-center">
                        <div className="text-2xl font-black text-gray-600">{totalSilver}</div>
                        <div className="text-xs font-medium text-gray-600">🥈 Silver</div>
                    </div>
                    <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 text-center">
                        <div className="text-2xl font-black text-orange-600">{totalBronze}</div>
                        <div className="text-xs font-medium text-orange-700">🥉 Bronze</div>
                    </div>
                    <div className="rounded-xl border border-primary-100 bg-primary-50 p-4 text-center">
                        <div className="text-2xl font-black text-primary-600">{totalMedals}</div>
                        <div className="text-xs font-medium text-primary-700">Total Medals</div>
                    </div>
                </div>

                {tallies.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
                        <i className="fi fi-rr-medal text-4xl text-gray-300" />
                        <h3 className="mt-4 text-sm font-semibold text-gray-900">No medal data yet</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {canManage
                                ? 'Click "Recalculate" to generate medal tallies from completed match results.'
                                : 'Medal tallies will appear once sports have been completed.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Tab Navigation */}
                        <div className="mb-6 flex gap-1 rounded-lg bg-gray-100 p-1">
                            {['leaderboard', 'by-sport'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                                        activeTab === tab
                                            ? 'bg-white text-gray-900 shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    {tab === 'leaderboard' ? '🏆 Leaderboard' : '🏅 By Sport'}
                                </button>
                            ))}
                        </div>

                        {activeTab === 'leaderboard' ? (
                            <>
                                {/* Podium */}
                                {tallies.length >= 3 && <Podium tallies={tallies} />}

                                {/* Full Leaderboard Table */}
                                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100 bg-gray-50">
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500 w-12">#</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">Faculty</th>
                                                <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-yellow-600 w-16">🥇</th>
                                                <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-500 w-16">🥈</th>
                                                <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-orange-600 w-16">🥉</th>
                                                <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-500 w-16">Total</th>
                                                <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-primary-600 w-20">Points</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {tallies.map((t, idx) => {
                                                const rowMedal = idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : null;
                                                const rowBg = rowMedal ? MEDAL_COLORS[rowMedal].bg : idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30';

                                                return (
                                                    <tr key={t.faculty_id} className={`${rowBg} transition-colors hover:bg-gray-50`}>
                                                        <td className="px-4 py-3 text-center">
                                                            {idx < 3 ? (
                                                                <span className="text-lg">{MEDAL_ICONS[['gold', 'silver', 'bronze'][idx]]}</span>
                                                            ) : (
                                                                <span className="text-sm font-bold text-gray-400">{idx + 1}</span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-3">
                                                                <FacultyBadge faculty={t} />
                                                                <div>
                                                                    <div className="text-sm font-semibold text-gray-900">{t.faculty_short_name}</div>
                                                                    <div className="text-[11px] text-gray-400">{t.faculty_name}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-center text-sm font-bold text-yellow-600">{t.gold || '-'}</td>
                                                        <td className="px-4 py-3 text-center text-sm font-bold text-gray-500">{t.silver || '-'}</td>
                                                        <td className="px-4 py-3 text-center text-sm font-bold text-orange-600">{t.bronze || '-'}</td>
                                                        <td className="px-4 py-3 text-center text-sm font-bold text-gray-700">{t.total_medals}</td>
                                                        <td className="px-4 py-3 text-center">
                                                            <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-sm font-bold text-primary-700">
                                                                {t.total_points}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Point System Info */}
                                <div className="mt-4 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-xs text-gray-500">
                                    <span className="font-semibold text-gray-600">Point System:</span>
                                    {' '}🥇 Gold = {pointSystem.gold}pts • 🥈 Silver = {pointSystem.silver}pts • 🥉 Bronze = {pointSystem.bronze}pts
                                </div>
                            </>
                        ) : (
                            /* By Sport Tab */
                            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                                {sportMedals.length > 0 ? sportMedals.map((sport) => (
                                    <SportMedalCard key={sport.sport_id} sport={sport} />
                                )) : (
                                    <div className="col-span-full rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center">
                                        <p className="text-sm text-gray-500">No sports have medal results yet.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
