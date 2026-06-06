import { Head, Link } from '@inertiajs/react';

// ─── Live Pulse Indicator ────────────────────────────

function LivePulse() {
    return (
        <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
        </span>
    );
}

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════

export default function Home({ edition, stats, tallies, liveMatches, recentResults, upcomingMatches, announcements }) {
    return (
        <>
            <Head title={edition ? `${edition.name} (${edition.year})` : 'Inter-Faculty Sports'} />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
                {/* ── Header ─────────────────────────────── */}
                <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-30">
                    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white text-lg font-black shadow-sm">
                                    S
                                </div>
                                <div>
                                    <h1 className="text-lg font-bold text-gray-900">Inter-Faculty Sports</h1>
                                    <p className="text-xs text-gray-500">
                                        {edition ? `${edition.name} (${edition.year})` : 'Public Portal'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 sm:gap-4">
                                <Link
                                    href={route('scoreboard')}
                                    className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors"
                                >
                                    <i className="fi fi-rr-chart-histogram text-[10px]" />
                                    Scoreboard
                                </Link>
                                <Link
                                    href={route('scoreboard.results')}
                                    className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors"
                                >
                                    <i className="fi fi-rr-trophy text-[10px]" />
                                    Results
                                </Link>
                                <Link
                                    href={route('lookup')}
                                    className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors"
                                >
                                    <i className="fi fi-rr-search text-[10px]" />
                                    My Schedule
                                </Link>
                                <Link
                                    href={route('login')}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
                                >
                                    Login
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>

                {/* ── Hero Section ────────────────────────── */}
                <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(255,255,255,0.2) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(255,255,255,0.15) 0%, transparent 50%)' }} />
                    </div>
                    <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
                        <div className="text-center">
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
                                <span className="text-lg">🏟️</span>
                                {edition ? `Edition ${edition.year}` : 'Inter-Faculty Sports'}
                            </div>
                            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                                {edition?.name || 'Inter-Faculty Sports'}
                            </h2>
                            <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 sm:text-lg">
                                Official portal for the inter-faculty sports championship. View medal standings, match results and latest updates.
                            </p>

                            {/* Quick Stats */}
                            {edition && (
                                <div className="mx-auto mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4 sm:max-w-2xl">
                                    <StatBadge icon="⚽" value={stats.sports} label="Sports" />
                                    <StatBadge icon="📋" value={stats.matches} label="Matches" suffix={stats.completed_matches > 0 ? `${stats.completed_matches} completed` : null} />
                                    <StatBadge icon="🏫" value={stats.faculties} label="Faculties" />
                                    <StatBadge icon="🏅" value={stats.medals} label="Medals" />
                                </div>
                            )}

                            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                                <Link
                                    href={route('scoreboard')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-primary-700 shadow-md hover:bg-gray-50 transition-colors"
                                >
                                    <i className="fi fi-rr-chart-histogram text-sm" />
                                    Full Scoreboard
                                </Link>
                                <Link
                                    href={route('scoreboard.results')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
                                >
                                    <i className="fi fi-rr-trophy text-sm" />
                                    Match Results
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Main Content ────────────────────────── */}
                <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">

                    {/* Announcements */}
                    {announcements?.length > 0 && (
                        <section>
                            <div className="space-y-3">
                                {announcements.map((a) => (
                                    <div
                                        key={a.id}
                                        className={`rounded-xl border p-4 shadow-sm ${
                                            a.priority === 'urgent'
                                                ? 'border-red-200 bg-red-50'
                                                : a.priority === 'important'
                                                ? 'border-amber-200 bg-amber-50'
                                                : 'border-blue-200 bg-blue-50'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <span className="text-lg mt-0.5">
                                                {a.priority === 'urgent' ? '🚨' : a.priority === 'important' ? '📢' : 'ℹ️'}
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <h3 className={`text-sm font-bold ${
                                                        a.priority === 'urgent' ? 'text-red-800' :
                                                        a.priority === 'important' ? 'text-amber-800' : 'text-blue-800'
                                                    }`}>
                                                        {a.is_pinned && <i className="fi fi-rr-thumbtack text-[10px] mr-1" />}
                                                        {a.title}
                                                    </h3>
                                                </div>
                                                <p className={`mt-1 text-sm line-clamp-2 ${
                                                    a.priority === 'urgent' ? 'text-red-700' :
                                                    a.priority === 'important' ? 'text-amber-700' : 'text-blue-700'
                                                }`}>
                                                    {a.body}
                                                </p>
                                                <span className="mt-1 block text-[11px] text-gray-400">{a.published_at}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {!edition && (
                        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
                            <div className="text-5xl mb-4">🏟️</div>
                            <h2 className="text-xl font-bold text-gray-800">No Active Edition</h2>
                            <p className="mt-2 text-sm text-gray-500">Please wait for the next championship edition announcement.</p>
                        </div>
                    )}

                    {edition && (
                        <div className="grid gap-6 lg:grid-cols-3">
                            {/* ── Left Column (2/3) ─────────────────── */}
                            <div className="lg:col-span-2 space-y-6">

                                {/* Live Matches */}
                                {liveMatches?.length > 0 && (
                                    <section className="rounded-xl border border-red-100 bg-white shadow-sm overflow-hidden">
                                        <div className="flex items-center gap-2 border-b border-red-100 bg-red-50 px-5 py-3">
                                            <LivePulse />
                                            <h2 className="text-sm font-bold text-red-700">Live Matches</h2>
                                            <span className="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                                                {liveMatches.length}
                                            </span>
                                        </div>
                                        <div className="divide-y divide-gray-50">
                                            {liveMatches.map((m, idx) => (
                                                <div key={idx} className="px-5 py-4">
                                                    <div className="text-[11px] font-medium text-red-500 mb-2">{m.sport_name} · {m.round}</div>
                                                    <div className="flex items-center justify-center gap-4">
                                                        <div className="flex items-center gap-2 flex-1 justify-end">
                                                            <span className="text-sm font-bold text-gray-800 text-right">{m.faculty_a}</span>
                                                            {m.faculty_a_logo ? (
                                                                <img src={m.faculty_a_logo} alt="" className="h-8 w-8 rounded-lg object-contain" />
                                                            ) : (
                                                                <div className="h-8 w-8 rounded-lg flex items-center justify-center text-[9px] font-bold text-white" style={{ backgroundColor: m.faculty_a_color || '#6B7280' }}>
                                                                    {m.faculty_a?.substring(0, 3)}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2 shadow-lg">
                                                            <span className="text-lg font-black text-white tabular-nums">{m.score_a ?? 0}</span>
                                                            <span className="text-gray-500">:</span>
                                                            <span className="text-lg font-black text-white tabular-nums">{m.score_b ?? 0}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 flex-1">
                                                            {m.faculty_b_logo ? (
                                                                <img src={m.faculty_b_logo} alt="" className="h-8 w-8 rounded-lg object-contain" />
                                                            ) : (
                                                                <div className="h-8 w-8 rounded-lg flex items-center justify-center text-[9px] font-bold text-white" style={{ backgroundColor: m.faculty_b_color || '#6B7280' }}>
                                                                    {m.faculty_b?.substring(0, 3)}
                                                                </div>
                                                            )}
                                                            <span className="text-sm font-bold text-gray-800">{m.faculty_b}</span>
                                                        </div>
                                                    </div>
                                                    {m.venue && <div className="text-[11px] text-gray-400 text-center mt-2">📍 {m.venue}</div>}
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                )}

                                {/* Medal Tally (Top 5) */}
                                {tallies?.length > 0 && (
                                    <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
                                            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                                🏅 Medal Standings
                                            </h2>
                                            <Link
                                                href={route('scoreboard')}
                                                className="text-[11px] font-medium text-primary-600 hover:text-primary-700 transition-colors"
                                            >
                                                View All →
                                            </Link>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="border-b border-gray-100 text-xs text-gray-500">
                                                        <th className="px-4 py-2.5 text-center w-10">#</th>
                                                        <th className="px-4 py-2.5 text-left">Faculty</th>
                                                        <th className="px-4 py-2.5 text-center w-14">🥇</th>
                                                        <th className="px-4 py-2.5 text-center w-14">🥈</th>
                                                        <th className="px-4 py-2.5 text-center w-14">🥉</th>
                                                        <th className="px-4 py-2.5 text-center w-14">Pts</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {tallies.map((t, idx) => (
                                                        <tr
                                                            key={idx}
                                                            className={
                                                                idx === 0 ? 'bg-yellow-50/60' :
                                                                idx === 1 ? 'bg-gray-50/40' :
                                                                idx === 2 ? 'bg-orange-50/40' : ''
                                                            }
                                                        >
                                                            <td className="px-4 py-2.5 text-center">
                                                                {idx < 3 ? (
                                                                    <span className="text-sm">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</span>
                                                                ) : (
                                                                    <span className="text-xs font-medium text-gray-400">{idx + 1}</span>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-2.5">
                                                                <div className="flex items-center gap-2">
                                                                    {t.faculty_logo_url ? (
                                                                        <img src={t.faculty_logo_url} alt="" className="h-6 w-6 rounded-full object-cover" />
                                                                    ) : (
                                                                        <div
                                                                            className="h-6 w-6 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
                                                                            style={{ backgroundColor: t.faculty_color || '#6B7280' }}
                                                                        >
                                                                            {t.faculty_short_name?.substring(0, 2)}
                                                                        </div>
                                                                    )}
                                                                    <span className="font-semibold text-gray-900">{t.faculty_short_name}</span>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-2.5 text-center font-bold text-yellow-700">{t.gold}</td>
                                                            <td className="px-4 py-2.5 text-center font-bold text-gray-500">{t.silver}</td>
                                                            <td className="px-4 py-2.5 text-center font-bold text-orange-700">{t.bronze}</td>
                                                            <td className="px-4 py-2.5 text-center font-bold text-primary-600">{t.total_points}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </section>
                                )}

                                {/* Recent Results */}
                                {recentResults?.length > 0 && (
                                    <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
                                            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                                📋 Recent Results
                                            </h2>
                                            <Link
                                                href={route('scoreboard.results')}
                                                className="text-[11px] font-medium text-primary-600 hover:text-primary-700 transition-colors"
                                            >
                                                View All →
                                            </Link>
                                        </div>
                                        <div className="divide-y divide-gray-50">
                                            {recentResults.map((m, idx) => (
                                                <div key={idx} className="px-5 py-3.5">
                                                    <div className="flex items-center justify-between mb-1.5">
                                                        <span className="text-[11px] font-medium text-gray-500">{m.sport_name} · {m.round}</span>
                                                        <span className="text-[11px] text-gray-400">{m.date}</span>
                                                    </div>
                                                    <div className="flex items-center justify-center gap-3">
                                                        <span className={`text-sm font-bold flex-1 text-right ${m.winner_name === m.faculty_a ? 'text-green-700' : 'text-gray-500'}`}>
                                                            {m.faculty_a}
                                                        </span>
                                                        <div className="flex items-center gap-1.5 rounded-lg bg-gray-50 px-3 py-1.5">
                                                            <span className={`text-base font-black tabular-nums ${m.winner_name === m.faculty_a ? 'text-green-600' : 'text-gray-400'}`}>
                                                                {m.score_a}
                                                            </span>
                                                            <span className="text-gray-300 text-sm">:</span>
                                                            <span className={`text-base font-black tabular-nums ${m.winner_name === m.faculty_b ? 'text-green-600' : 'text-gray-400'}`}>
                                                                {m.score_b}
                                                            </span>
                                                        </div>
                                                        <span className={`text-sm font-bold flex-1 ${m.winner_name === m.faculty_b ? 'text-green-700' : 'text-gray-500'}`}>
                                                            {m.faculty_b}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                )}
                            </div>

                            {/* ── Right Column (1/3) ────────────────── */}
                            <div className="space-y-6">

                                {/* Quick Navigation */}
                                <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                    <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
                                        <h2 className="text-sm font-bold text-gray-700">🔗 Quick Links</h2>
                                    </div>
                                    <div className="p-3 space-y-2">
                                        <QuickLink
                                            href={route('scoreboard')}
                                            icon="fi fi-rr-chart-histogram"
                                            label="Full Scoreboard"
                                            desc="Complete medal tally"
                                            color="bg-blue-50 text-blue-600"
                                        />
                                        <QuickLink
                                            href={route('scoreboard.results')}
                                            icon="fi fi-rr-trophy"
                                            label="Match Results"
                                            desc="All sports & standings"
                                            color="bg-emerald-50 text-emerald-600"
                                        />
                                        <QuickLink
                                            href={route('lookup')}
                                            icon="fi fi-rr-search"
                                            label="My Schedule"
                                            desc="Find your matches & sports"
                                            color="bg-amber-50 text-amber-600"
                                        />
                                        <QuickLink
                                            href={route('login')}
                                            icon="fi fi-rr-sign-in-alt"
                                            label="Login"
                                            desc="Access management panel"
                                            color="bg-purple-50 text-purple-600"
                                        />
                                    </div>
                                </section>

                                {/* Upcoming Matches */}
                                {upcomingMatches?.length > 0 && (
                                    <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                        <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
                                            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                                📅 Upcoming Matches
                                            </h2>
                                        </div>
                                        <div className="divide-y divide-gray-50">
                                            {upcomingMatches.map((m, idx) => (
                                                <div key={idx} className="px-4 py-3">
                                                    <div className="flex items-center gap-2 mb-1.5">
                                                        {m.sport_icon && <i className={`${m.sport_icon} text-sm`} />}
                                                        <span className="text-[11px] font-medium text-gray-500">{m.sport_name}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <div className="text-sm font-semibold text-gray-800">
                                                            {m.faculty_a} <span className="text-gray-400 font-normal">vs</span> {m.faculty_b}
                                                        </div>
                                                    </div>
                                                    <div className="mt-1 flex items-center gap-3 text-[11px] text-gray-400">
                                                        <span>{m.date}</span>
                                                        {m.time && <span>{m.time}</span>}
                                                        {m.venue && <span>📍 {m.venue}</span>}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                )}
                            </div>
                        </div>
                    )}
                </main>

                {/* ── Footer ─────────────────────────────── */}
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
                                <Link href={route('scoreboard')} className="hover:text-primary-600 transition-colors">Scoreboard</Link>
                                <Link href={route('scoreboard.results')} className="hover:text-primary-600 transition-colors">Results</Link>
                                <Link href={route('lookup')} className="hover:text-primary-600 transition-colors">My Schedule</Link>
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

// ─── Sub Components ──────────────────────────────────

function StatBadge({ icon, value, label, suffix }) {
    return (
        <div className="rounded-xl bg-white/15 px-4 py-3 text-center backdrop-blur-sm">
            <div className="text-lg mb-0.5">{icon}</div>
            <div className="text-2xl font-black">{value}</div>
            <div className="text-xs text-white/70 font-medium">{label}</div>
            {suffix && <div className="text-[10px] text-white/50 mt-0.5">{suffix}</div>}
        </div>
    );
}

function QuickLink({ href, icon, label, desc, color }) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 rounded-lg border border-gray-100 p-3 transition-all hover:border-primary-200 hover:shadow-sm"
        >
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
                <i className={`${icon} text-sm`} />
            </div>
            <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-800">{label}</div>
                <div className="text-[11px] text-gray-500">{desc}</div>
            </div>
            <i className="fi fi-rr-angle-small-right text-gray-300 ml-auto shrink-0" />
        </Link>
    );
}
