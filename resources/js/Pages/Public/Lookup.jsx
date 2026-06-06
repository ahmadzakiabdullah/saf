import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_COLORS = {
    scheduled: 'bg-blue-100 text-blue-700',
    live: 'bg-green-100 text-green-700',
    completed: 'bg-gray-100 text-gray-600',
    postponed: 'bg-amber-100 text-amber-700',
    cancelled: 'bg-red-100 text-red-700',
};

const PARTICIPATION_COLORS = {
    draft: 'bg-gray-100 text-gray-600',
    submitted: 'bg-blue-100 text-blue-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
};

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════

export default function Lookup({ edition, query: initialQuery, person, sports, matches }) {
    const [search, setSearch] = useState(initialQuery || '');

    const handleSearch = (e) => {
        e.preventDefault();
        if (search.trim().length < 3) return;
        router.get(route('lookup'), { q: search.trim() }, { preserveState: false });
    };

    const liveMatches = matches.filter(m => m.status === 'live');
    const upcomingMatches = matches.filter(m => m.status === 'scheduled');
    const completedMatches = matches.filter(m => m.status === 'completed');

    return (
        <>
            <Head title="My Schedule — Lookup" />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
                {/* Header */}
                <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-30">
                    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Link href={route('home')} className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white text-lg font-black shadow-sm">
                                        S
                                    </div>
                                    <div>
                                        <h1 className="text-lg font-bold text-gray-900">My Schedule</h1>
                                        <p className="text-xs text-gray-500">
                                            {edition ? `${edition.name} (${edition.year})` : 'Inter-Faculty Sports'}
                                        </p>
                                    </div>
                                </Link>
                            </div>
                            <div className="flex items-center gap-4">
                                <Link href={route('home')} className="text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors">
                                    <i className="fi fi-rr-home text-[10px] mr-1" />
                                    Home
                                </Link>
                                <Link href={route('scoreboard')} className="hidden sm:inline text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors">
                                    <i className="fi fi-rr-chart-histogram text-[10px] mr-1" />
                                    Scoreboard
                                </Link>
                                <Link href={route('login')} className="text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors">
                                    Login →
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
                    {/* Search Section */}
                    <div className="mb-8 text-center">
                        <div className="mb-4 inline-flex items-center justify-center rounded-full bg-primary-50 p-3">
                            <i className="fi fi-rr-search text-2xl text-primary-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">Find My Schedule</h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Enter your matric number or IC number to view your sports involvement and match schedule.
                        </p>

                        <form onSubmit={handleSearch} className="mx-auto mt-6 flex max-w-md gap-2">
                            <div className="relative flex-1">
                                <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="e.g. B123456789 or 990101-14-5678"
                                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 transition-colors"
                                    minLength={3}
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
                            >
                                <i className="fi fi-rr-search text-xs" />
                                Search
                            </button>
                        </form>
                    </div>

                    {/* No Edition */}
                    {!edition && (
                        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                            <div className="text-4xl mb-3">🏟️</div>
                            <h3 className="text-lg font-semibold text-gray-700">No Active Edition</h3>
                            <p className="text-sm text-gray-500 mt-1">Please wait for the next edition announcement.</p>
                        </div>
                    )}

                    {/* Searched but not found */}
                    {edition && initialQuery && !person && (
                        <div className="rounded-xl border border-dashed border-gray-200 bg-white p-10 text-center">
                            <div className="text-4xl mb-3">🔍</div>
                            <h3 className="text-sm font-semibold text-gray-900">No records found</h3>
                            <p className="mt-1 text-sm text-gray-500">
                                No athlete or official found with "<span className="font-medium text-gray-700">{initialQuery}</span>" in the current edition.
                            </p>
                            <p className="mt-2 text-xs text-gray-400">
                                Make sure you enter your exact matric number or IC number.
                            </p>
                        </div>
                    )}

                    {/* Results */}
                    {person && (
                        <div className="space-y-6">
                            {/* Person Card */}
                            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                                <div className="flex items-center gap-4">
                                    {person.faculty.logo_url ? (
                                        <img src={person.faculty.logo_url} alt="" className="h-14 w-14 rounded-xl object-contain" />
                                    ) : (
                                        <div
                                            className="flex h-14 w-14 items-center justify-center rounded-xl text-sm font-bold text-white"
                                            style={{ backgroundColor: person.faculty.color || '#6B7280' }}
                                        >
                                            {person.faculty.short_name?.substring(0, 3)}
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{person.name}</h3>
                                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                                                {person.role}
                                            </span>
                                            <span>{person.faculty.name}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Registered Sports */}
                            {sports.length > 0 && (
                                <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                    <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
                                        <h3 className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                            ⚽ Registered Sports
                                            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-700">{sports.length}</span>
                                        </h3>
                                    </div>
                                    <div className="divide-y divide-gray-50">
                                        {sports.map((s, idx) => (
                                            <div key={idx} className="flex items-center justify-between px-5 py-3.5">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    {s.sport_icon && <i className={`${s.sport_icon} text-lg`} />}
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-semibold text-gray-900">{s.sport_name}</div>
                                                        <div className="text-xs text-gray-500">{s.sport_category} · {s.role}</div>
                                                    </div>
                                                </div>
                                                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${PARTICIPATION_COLORS[s.status] || 'bg-gray-100 text-gray-600'}`}>
                                                    {s.status_label}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Live Matches */}
                            {liveMatches.length > 0 && (
                                <section className="rounded-xl border border-red-200 bg-red-50/30 shadow-sm overflow-hidden">
                                    <div className="border-b border-red-100 bg-red-50 px-5 py-3">
                                        <h3 className="flex items-center gap-2 text-sm font-bold text-red-700">
                                            <span className="relative flex h-2.5 w-2.5">
                                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                                            </span>
                                            Live Now
                                        </h3>
                                    </div>
                                    <div className="divide-y divide-red-50">
                                        {liveMatches.map((m) => (
                                            <MatchRow key={m.id} match={m} />
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Upcoming Matches */}
                            {upcomingMatches.length > 0 && (
                                <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                    <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
                                        <h3 className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                            📅 Upcoming Matches
                                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">{upcomingMatches.length}</span>
                                        </h3>
                                    </div>
                                    <div className="divide-y divide-gray-50">
                                        {upcomingMatches.map((m) => (
                                            <MatchRow key={m.id} match={m} />
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Completed Matches */}
                            {completedMatches.length > 0 && (
                                <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                    <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
                                        <h3 className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                            📋 Completed Matches
                                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600">{completedMatches.length}</span>
                                        </h3>
                                    </div>
                                    <div className="divide-y divide-gray-50">
                                        {completedMatches.map((m) => (
                                            <MatchRow key={m.id} match={m} />
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* No matches at all */}
                            {matches.length === 0 && sports.length > 0 && (
                                <div className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center">
                                    <div className="text-3xl mb-2">📅</div>
                                    <p className="text-sm text-gray-500">No matches scheduled yet for your sports.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Initial state — no search yet */}
                    {edition && !initialQuery && (
                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-xl border border-gray-100 bg-white p-5 text-center">
                                <div className="text-2xl mb-2">🔍</div>
                                <h4 className="text-sm font-semibold text-gray-800">Search</h4>
                                <p className="mt-1 text-xs text-gray-500">Enter your matric or IC number</p>
                            </div>
                            <div className="rounded-xl border border-gray-100 bg-white p-5 text-center">
                                <div className="text-2xl mb-2">⚽</div>
                                <h4 className="text-sm font-semibold text-gray-800">View Sports</h4>
                                <p className="mt-1 text-xs text-gray-500">See your registered sports & status</p>
                            </div>
                            <div className="rounded-xl border border-gray-100 bg-white p-5 text-center">
                                <div className="text-2xl mb-2">📅</div>
                                <h4 className="text-sm font-semibold text-gray-800">Check Schedule</h4>
                                <p className="mt-1 text-xs text-gray-500">View upcoming & past matches</p>
                            </div>
                        </div>
                    )}
                </main>

                {/* Footer */}
                <footer className="border-t border-gray-100 bg-white/50 py-8 mt-8">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6">
                        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                            <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white text-sm font-black">
                                    S
                                </div>
                                <span className="text-sm font-semibold text-gray-700">Inter-Faculty Sports</span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-400">
                                <Link href={route('home')} className="hover:text-primary-600 transition-colors">Home</Link>
                                <Link href={route('scoreboard')} className="hover:text-primary-600 transition-colors">Scoreboard</Link>
                                <Link href={route('scoreboard.results')} className="hover:text-primary-600 transition-colors">Results</Link>
                                <Link href={route('login')} className="hover:text-primary-600 transition-colors">Login</Link>
                            </div>
                        </div>
                        <div className="mt-4 text-center text-xs text-gray-400">
                            © {new Date().getFullYear()} Universiti Teknikal Malaysia Melaka
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}

// ─── Match Row ───────────────────────────────────────

function MatchRow({ match: m }) {
    const isCompleted = m.status === 'completed';
    const isLive = m.status === 'live';
    const isMyTeamA = m.faculty_a_id === m.my_faculty_id;
    const isMyTeamB = m.faculty_b_id === m.my_faculty_id;
    const myWon = isCompleted && (
        (isMyTeamA && m.winner_faculty_id === m.faculty_a_id) ||
        (isMyTeamB && m.winner_faculty_id === m.faculty_b_id)
    );
    const myLost = isCompleted && !m.is_draw && !myWon;

    return (
        <div className={`px-5 py-3.5 ${isLive ? 'bg-red-50/50' : ''}`}>
            {/* Sport & Round */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs">
                    {m.sport_icon && <i className={`${m.sport_icon} text-sm`} />}
                    <span className="font-medium text-gray-500">{m.sport_name}</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-gray-400">{m.round_label}{m.group_name ? ` — Group ${m.group_name}` : ''}</span>
                </div>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[m.status] || 'bg-gray-100 text-gray-600'}`}>
                    {isLive && (
                        <span className="relative mr-1.5 flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
                        </span>
                    )}
                    {m.status_label}
                </span>
            </div>

            {/* Teams & Score */}
            <div className="flex items-center justify-center gap-3">
                <span className={`text-sm font-bold flex-1 text-right ${
                    isMyTeamA ? 'text-primary-700' :
                    isCompleted && m.winner_faculty_id === m.faculty_a_id ? 'text-green-700' :
                    isCompleted ? 'text-gray-400' : 'text-gray-800'
                }`}>
                    {m.faculty_a}
                    {isMyTeamA && <span className="ml-1 text-[10px] font-normal text-primary-400">(You)</span>}
                </span>

                {isCompleted || isLive ? (
                    <div className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                        isLive ? 'bg-red-50 ring-1 ring-red-200' :
                        myWon ? 'bg-green-50' :
                        myLost ? 'bg-red-50/50' : 'bg-gray-50'
                    }`}>
                        <span className={`text-base font-black tabular-nums ${
                            isCompleted && m.winner_faculty_id === m.faculty_a_id ? 'text-green-600' : isLive ? 'text-gray-900' : 'text-gray-400'
                        }`}>{m.score_a ?? 0}</span>
                        <span className="text-gray-300 text-sm">:</span>
                        <span className={`text-base font-black tabular-nums ${
                            isCompleted && m.winner_faculty_id === m.faculty_b_id ? 'text-green-600' : isLive ? 'text-gray-900' : 'text-gray-400'
                        }`}>{m.score_b ?? 0}</span>
                    </div>
                ) : (
                    <div className="rounded-lg bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-400">
                        {m.match_time || 'TBD'}
                    </div>
                )}

                <span className={`text-sm font-bold flex-1 ${
                    isMyTeamB ? 'text-primary-700' :
                    isCompleted && m.winner_faculty_id === m.faculty_b_id ? 'text-green-700' :
                    isCompleted ? 'text-gray-400' : 'text-gray-800'
                }`}>
                    {isMyTeamB && <span className="mr-1 text-[10px] font-normal text-primary-400">(You)</span>}
                    {m.faculty_b}
                </span>
            </div>

            {/* Meta */}
            <div className="mt-1.5 flex items-center justify-center gap-3 text-[11px] text-gray-400">
                {m.match_date && <span>{m.match_date}</span>}
                {m.match_time && m.status === 'scheduled' && <span>{m.match_time}</span>}
                {m.venue && <span>📍 {m.venue}</span>}
                {isCompleted && (
                    <span className={`font-semibold ${myWon ? 'text-green-600' : myLost ? 'text-red-500' : 'text-gray-500'}`}>
                        {myWon ? '✓ Won' : myLost ? '✗ Lost' : '— Draw'}
                    </span>
                )}
            </div>
        </div>
    );
}
