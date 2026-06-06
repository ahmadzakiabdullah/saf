import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

const medalColors = {
    gold: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700' },
    silver: { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-600' },
    bronze: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
};

function MedalBadge({ type }) {
    const icon = type === 'gold' ? '🥇' : type === 'silver' ? '🥈' : '🥉';
    return <span className="text-sm">{icon}</span>;
}

function LivePulse() {
    return (
        <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
        </span>
    );
}

export default function Scoreboard({ edition, tallies, sportMedals, liveMatches, recentResults, sports, pointSystem }) {
    const [activeTab, setActiveTab] = useState('medals');

    const tabs = [
        { key: 'medals', label: 'Medal Tally', icon: '🏅' },
        { key: 'live', label: 'Live', icon: '🔴', badge: liveMatches?.length },
        { key: 'results', label: 'Results', icon: '📋' },
        { key: 'sports', label: 'Sports', icon: '⚽' },
    ];

    return (
        <>
            <Head title={`Scoreboard — ${edition?.name || 'SAF'}`} />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
                {/* Header */}
                <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-30">
                    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Link href={route('home')} className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white text-lg font-black">
                                        S
                                    </div>
                                    <div>
                                        <h1 className="text-lg font-bold text-gray-900">SAF Scoreboard</h1>
                                        <p className="text-xs text-gray-500">
                                            {edition ? `${edition.name} (${edition.year})` : 'Inter-Faculty Sports'}
                                        </p>
                                    </div>
                                </Link>
                            </div>
                            <div className="flex items-center gap-4">
                                <Link
                                    href={route('home')}
                                    className="text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors"
                                >
                                    ← Home
                                </Link>
                                <Link
                                    href={route('lookup')}
                                    className="text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors"
                                >
                                    My Schedule
                                </Link>
                                <Link
                                    href={route('login')}
                                    className="text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors"
                                >
                                    Login →
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Tab Navigation */}
                <div className="border-b border-gray-200 bg-white/60 backdrop-blur-sm sticky top-[73px] z-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6">
                        <nav className="flex gap-1 -mb-px overflow-x-auto">
                            {tabs.map(tab => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-1.5 whitespace-nowrap px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                                        activeTab === tab.key
                                            ? 'border-primary-600 text-primary-700'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    <span>{tab.icon}</span>
                                    {tab.label}
                                    {tab.badge > 0 && (
                                        <span className="ml-1 flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                                            <LivePulse /> {tab.badge}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Content */}
                <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
                    {!edition && (
                        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                            <div className="text-4xl mb-3">🏟️</div>
                            <h2 className="text-lg font-semibold text-gray-700">No Active Edition</h2>
                            <p className="text-sm text-gray-500 mt-1">Please wait for the next edition announcement.</p>
                        </div>
                    )}

                    {edition && activeTab === 'medals' && (
                        <MedalTab tallies={tallies} sportMedals={sportMedals} pointSystem={pointSystem} />
                    )}

                    {edition && activeTab === 'live' && (
                        <LiveTab liveMatches={liveMatches} />
                    )}

                    {edition && activeTab === 'results' && (
                        <ResultsTab recentResults={recentResults} />
                    )}

                    {edition && activeTab === 'sports' && (
                        <SportsTab sports={sports} />
                    )}
                </main>

                {/* Footer */}
                <footer className="border-t border-gray-100 bg-white/50 py-6 text-center text-xs text-gray-400">
                    Inter-Faculty Sports · Universiti Teknikal Malaysia Melaka
                </footer>
            </div>
        </>
    );
}

// ─── Medal Tally Tab ─────────────────────────────────

function MedalTab({ tallies, sportMedals, pointSystem }) {
    const [showBreakdown, setShowBreakdown] = useState(false);

    if (!tallies || tallies.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
                <div className="text-3xl mb-2">🏅</div>
                <p className="text-sm text-gray-500">No medal tallies yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Summary */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <SummaryCard label="🥇 Gold" value={tallies.reduce((s, t) => s + t.gold, 0)} color="yellow" />
                <SummaryCard label="🥈 Silver" value={tallies.reduce((s, t) => s + t.silver, 0)} color="gray" />
                <SummaryCard label="🥉 Bronze" value={tallies.reduce((s, t) => s + t.bronze, 0)} color="orange" />
                <SummaryCard label="Total" value={tallies.reduce((s, t) => s + t.total_medals, 0)} color="blue" />
            </div>

            {/* Leaderboard */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-200 bg-gray-50">
                                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 w-12">#</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Faculty</th>
                                <th className="px-4 py-3 text-center text-xs font-semibold text-yellow-600 w-16">🥇</th>
                                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 w-16">🥈</th>
                                <th className="px-4 py-3 text-center text-xs font-semibold text-orange-600 w-16">🥉</th>
                                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 w-16">Total</th>
                                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 w-16">Points</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {tallies.map((t, idx) => (
                                <tr
                                    key={idx}
                                    className={`transition-colors ${
                                        idx === 0 ? 'bg-yellow-50/60' :
                                        idx === 1 ? 'bg-gray-50/60' :
                                        idx === 2 ? 'bg-orange-50/60' : 'hover:bg-gray-50'
                                    }`}
                                >
                                    <td className="px-4 py-3 text-center">
                                        {idx < 3 ? (
                                            <span className="text-base">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</span>
                                        ) : (
                                            <span className="text-sm font-medium text-gray-400">{idx + 1}</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            {t.faculty_logo_url && (
                                                <img src={t.faculty_logo_url} alt="" className="h-6 w-6 rounded-full object-cover" />
                                            )}
                                            <div>
                                                <div className="font-semibold text-gray-900">{t.faculty_short_name}</div>
                                                <div className="text-xs text-gray-500 hidden sm:block">{t.faculty_name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center font-bold text-yellow-700">{t.gold}</td>
                                    <td className="px-4 py-3 text-center font-bold text-gray-600">{t.silver}</td>
                                    <td className="px-4 py-3 text-center font-bold text-orange-700">{t.bronze}</td>
                                    <td className="px-4 py-3 text-center font-bold text-gray-800">{t.total_medals}</td>
                                    <td className="px-4 py-3 text-center font-bold text-primary-600">{t.total_points}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="border-t border-gray-100 px-4 py-2 text-xs text-gray-400 text-center">
                    Points: Gold = {pointSystem.gold}, Silver = {pointSystem.silver}, Bronze = {pointSystem.bronze}
                </div>
            </div>

            {/* Sport Breakdown Toggle */}
            {sportMedals?.length > 0 && (
                <div>
                    <button
                        onClick={() => setShowBreakdown(!showBreakdown)}
                        className="mb-3 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
                    >
                        {showBreakdown ? '▼ Hide' : '▶ View'} Breakdown by Sport
                    </button>

                    {showBreakdown && (
                        <div className="grid gap-3 sm:grid-cols-2">
                            {sportMedals.map((sport, idx) => (
                                <div key={idx} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                                    <h4 className="text-sm font-semibold text-gray-800 mb-2">
                                        {sport.sport_icon && <i className={`${sport.sport_icon} mr-1`} />}
                                        {sport.sport_name}
                                        <span className="ml-1 text-xs font-normal text-gray-400">({sport.sport_category_label})</span>
                                    </h4>
                                    <div className="space-y-1">
                                        {sport.medals.map((m, mi) => (
                                            <div key={mi} className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs ${
                                                medalColors[m.medal]?.bg || ''
                                            } ${medalColors[m.medal]?.border ? 'border ' + medalColors[m.medal].border : ''}`}>
                                                <MedalBadge type={m.medal} />
                                                <span className="font-medium text-gray-800">{m.faculty_short_name}</span>
                                                <span className="text-gray-400">({m.faculty_name})</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ─── Live Matches Tab ─────────────────────────────────

function LiveTab({ liveMatches }) {
    if (!liveMatches || liveMatches.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
                <div className="text-3xl mb-2">📺</div>
                <p className="text-sm text-gray-500">No live matches at the moment.</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <LivePulse /> Live Matches
            </h2>
            {liveMatches.map((m, idx) => (
                <div key={idx} className="rounded-xl border border-red-100 bg-red-50/30 p-4 shadow-sm">
                    <div className="text-xs text-red-600 font-medium mb-2">{m.sport_name} · {m.round}</div>
                    <div className="flex items-center justify-center gap-4">
                        <span className="text-sm font-bold text-gray-800 text-right flex-1">{m.faculty_a}</span>
                        <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-sm">
                            <span className="text-lg font-black text-gray-900">{m.score_a ?? 0}</span>
                            <span className="text-gray-300">-</span>
                            <span className="text-lg font-black text-gray-900">{m.score_b ?? 0}</span>
                        </div>
                        <span className="text-sm font-bold text-gray-800 text-left flex-1">{m.faculty_b}</span>
                    </div>
                    {m.venue && <div className="text-xs text-gray-400 text-center mt-2">📍 {m.venue}</div>}
                </div>
            ))}
        </div>
    );
}

// ─── Results Tab ──────────────────────────────────────

function ResultsTab({ recentResults }) {
    if (!recentResults || recentResults.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
                <div className="text-3xl mb-2">📋</div>
                <p className="text-sm text-gray-500">No match results yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-700">Recent Results</h2>
                <Link
                    href={route('scoreboard.results')}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors"
                >
                    View All Results →
                </Link>
            </div>
            {recentResults.map((m, idx) => (
                <div key={idx} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-gray-500">{m.sport_name} · {m.round}</span>
                        <span className="text-xs text-gray-400">{m.date}</span>
                    </div>
                    <div className="flex items-center justify-center gap-4">
                        <span className={`text-sm font-bold text-right flex-1 ${m.winner_name === m.faculty_a ? 'text-green-700' : 'text-gray-600'}`}>
                            {m.faculty_a}
                        </span>
                        <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-4 py-2">
                            <span className={`text-lg font-black ${m.winner_name === m.faculty_a ? 'text-green-600' : 'text-gray-500'}`}>{m.score_a}</span>
                            <span className="text-gray-300">-</span>
                            <span className={`text-lg font-black ${m.winner_name === m.faculty_b ? 'text-green-600' : 'text-gray-500'}`}>{m.score_b}</span>
                        </div>
                        <span className={`text-sm font-bold text-left flex-1 ${m.winner_name === m.faculty_b ? 'text-green-700' : 'text-gray-600'}`}>
                            {m.faculty_b}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─── Sports Tab ───────────────────────────────────────

function SportsTab({ sports }) {
    if (!sports || sports.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
                <div className="text-3xl mb-2">⚽</div>
                <p className="text-sm text-gray-500">No sports registered yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-700">Sports List</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sports.map((sport, idx) => {
                    const pct = sport.total_matches > 0 ? Math.round((sport.completed_matches / sport.total_matches) * 100) : 0;
                    return (
                        <div key={idx} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <div className="flex items-center gap-2 mb-3">
                                {sport.icon && <i className={`${sport.icon} text-lg`} />}
                                <div>
                                    <div className="text-sm font-semibold text-gray-800">{sport.name}</div>
                                    <div className="text-xs text-gray-400">{sport.category}</div>
                                </div>
                            </div>
                            <div className="mb-1.5 flex items-center justify-between text-xs text-gray-500">
                                <span>{sport.completed_matches}/{sport.total_matches} matches</span>
                                <span className="font-medium">{pct}%</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? 'bg-green-500' : 'bg-primary-500'}`}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Helper ───────────────────────────────────────────

function SummaryCard({ label, value, color }) {
    const colorMap = {
        yellow: 'border-yellow-100 bg-yellow-50 text-yellow-700',
        gray: 'border-gray-100 bg-gray-50 text-gray-600',
        orange: 'border-orange-100 bg-orange-50 text-orange-700',
        blue: 'border-primary-100 bg-primary-50 text-primary-700',
    };

    return (
        <div className={`rounded-xl border p-4 text-center ${colorMap[color] || colorMap.blue}`}>
            <div className="text-2xl font-black">{value}</div>
            <div className="text-xs font-medium">{label}</div>
        </div>
    );
}
