import { Head, Link, router } from '@inertiajs/react';

const STATUS_COLORS = {
    scheduled: 'bg-blue-100 text-blue-700',
    live: 'bg-green-100 text-green-700',
    completed: 'bg-gray-100 text-gray-600',
    postponed: 'bg-amber-100 text-amber-700',
    cancelled: 'bg-red-100 text-red-700',
};

const CATEGORY_COLORS = {
    male: 'bg-blue-50 text-blue-600 border-blue-100',
    female: 'bg-pink-50 text-pink-600 border-pink-100',
    mixed: 'bg-purple-50 text-purple-600 border-purple-100',
};

// ─── Faculty Badge ───────────────────────────────────

function FacultyBadge({ faculty, size = 'sm' }) {
    const dims = { sm: 'h-9 w-9', md: 'h-10 w-10', lg: 'h-14 w-14' }[size] || 'h-9 w-9';
    const textSize = { sm: 'text-[10px]', md: 'text-[11px]', lg: 'text-sm' }[size] || 'text-[10px]';
    const rounding = size === 'lg' ? 'rounded-full' : 'rounded-lg';

    if (faculty?.logo_url) {
        return (
            <img
                src={faculty.logo_url}
                alt={faculty.short_name || ''}
                className={`${dims} shrink-0 ${rounding} object-contain`}
            />
        );
    }
    return (
        <div
            className={`flex ${dims} shrink-0 items-center justify-center ${rounding} ${textSize} font-bold text-white`}
            style={{ backgroundColor: faculty?.color || '#6B7280' }}
        >
            {faculty?.short_name?.substring(0, 3) || '?'}
        </div>
    );
}

// ─── Sport League Card ───────────────────────────────

function LeagueCard({ league, onSelect, isActive }) {
    const progress = league.matches_total > 0
        ? Math.round((league.matches_completed / league.matches_total) * 100)
        : 0;

    return (
        <button
            onClick={() => onSelect(league.slug)}
            className={`group relative flex flex-col rounded-xl border p-4 text-left transition-all hover:shadow-md ${
                isActive
                    ? 'border-primary-300 bg-primary-50/50 ring-1 ring-primary-200'
                    : 'border-gray-100 bg-white hover:border-primary-200'
            }`}
        >
            <div className="flex items-center gap-3 mb-2">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${CATEGORY_COLORS[league.category] || 'bg-gray-50 text-gray-500'}`}>
                    <i className={`${league.icon || 'fi fi-rr-trophy'} text-base`} />
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className={`text-sm font-bold leading-tight ${isActive ? 'text-primary-700' : 'text-gray-900 group-hover:text-primary-700'} transition-colors`}>
                        {league.name}
                    </h3>
                    <p className="text-[11px] text-gray-500">{league.category_label}</p>
                </div>
            </div>

            {league.has_schedule ? (
                <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">
                        {league.matches_completed}/{league.matches_total}
                    </span>
                    <span className={`font-semibold ${progress === 100 ? 'text-green-600' : 'text-gray-600'}`}>{progress}%</span>
                </div>
            ) : (
                <span className="text-[11px] text-gray-400">{league.team_count} teams</span>
            )}
        </button>
    );
}

// ─── Medal Badge ─────────────────────────────────────

const MEDAL_CONFIG = {
    gold:   { icon: '🥇', bg: 'bg-yellow-50',  border: 'border-yellow-200', text: 'text-yellow-700', label: 'Gold' },
    silver: { icon: '🥈', bg: 'bg-gray-50',     border: 'border-gray-200',   text: 'text-gray-600',   label: 'Silver' },
    bronze: { icon: '🥉', bg: 'bg-orange-50',   border: 'border-orange-200', text: 'text-orange-700', label: 'Bronze' },
};

// ─── Standings Table ─────────────────────────────────

function StandingsTable({ group, rows, leagueCompleted }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white overflow-hidden">
            <div className={`px-4 py-2.5 border-b border-gray-100 ${leagueCompleted ? 'bg-gradient-to-r from-yellow-50 to-orange-50' : 'bg-gray-50'}`}>
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-700">
                        {group === '-'
                            ? (leagueCompleted ? '🏆 Final Standings' : 'League Standings')
                            : `Group ${group}`}
                    </h3>
                    {leagueCompleted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                            <i className="fi fi-rr-check text-[8px]" /> Completed
                        </span>
                    )}
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-100 text-xs text-gray-500">
                            <th className="px-4 py-2.5 text-left font-medium">#</th>
                            <th className="px-4 py-2.5 text-left font-medium">Team</th>
                            <th className="px-4 py-2.5 text-center font-medium">M</th>
                            <th className="px-4 py-2.5 text-center font-medium">W</th>
                            <th className="px-4 py-2.5 text-center font-medium">D</th>
                            <th className="px-4 py-2.5 text-center font-medium">L</th>
                            <th className="px-4 py-2.5 text-center font-medium">GF</th>
                            <th className="px-4 py-2.5 text-center font-medium">GA</th>
                            <th className="px-4 py-2.5 text-center font-medium">GD</th>
                            <th className="px-4 py-2.5 text-center font-medium">Pts</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, idx) => {
                            const medal = row.medal ? MEDAL_CONFIG[row.medal] : null;
                            return (
                                <tr
                                    key={row.faculty_id}
                                    className={`border-b border-gray-50 ${
                                        medal ? `${medal.bg}` : idx < 2 ? 'bg-green-50/30' : ''
                                    }`}
                                >
                                    <td className="px-4 py-2.5 font-medium">
                                        {medal ? (
                                            <span className="text-base leading-none">{medal.icon}</span>
                                        ) : (
                                            <span className="text-gray-500">{idx + 1}</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <div className="flex items-center gap-2">
                                            {row.faculty_logo_url ? (
                                                <img src={row.faculty_logo_url} alt={row.faculty_short_name} className="h-7 w-7 rounded-sm object-contain shrink-0" />
                                            ) : (
                                                <div
                                                    className="h-4 w-4 rounded-sm shrink-0"
                                                    style={{ backgroundColor: row.faculty_color }}
                                                />
                                            )}
                                            <span className="font-medium text-gray-900">{row.faculty_short_name}</span>
                                            {medal && (
                                                <span className={`text-[10px] font-semibold ${medal.text}`}>{medal.label}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-2.5 text-center text-gray-600">{row.played}</td>
                                    <td className="px-4 py-2.5 text-center text-green-600 font-medium">{row.won}</td>
                                    <td className="px-4 py-2.5 text-center text-gray-500">{row.drawn}</td>
                                    <td className="px-4 py-2.5 text-center text-red-500">{row.lost}</td>
                                    <td className="px-4 py-2.5 text-center text-gray-600">{row.goals_for}</td>
                                    <td className="px-4 py-2.5 text-center text-gray-600">{row.goals_against}</td>
                                    <td className="px-4 py-2.5 text-center text-gray-600">
                                        {row.goal_difference > 0 ? `+${row.goal_difference}` : row.goal_difference}
                                    </td>
                                    <td className="px-4 py-2.5 text-center font-bold text-gray-900">{row.points}</td>
                                </tr>
                            );
                        })}
                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={10} className="px-4 py-8 text-center text-sm text-gray-400">
                                    No completed matches yet
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// ─── Knockout Bracket ────────────────────────────────

function BracketMatchCard({ match, label }) {
    if (!match) {
        return (
            <div className="w-56 rounded-lg border border-dashed border-gray-200 bg-gray-50 p-3 text-center">
                <div className="text-[10px] font-semibold uppercase text-gray-400 mb-1">{label}</div>
                <div className="text-xs text-gray-400">TBD</div>
            </div>
        );
    }

    const result = match.result;
    const isCompleted = match.status === 'completed';

    const TeamRow = ({ faculty, score, isWinner, isTop }) => (
        <div className={`flex items-center justify-between px-3 py-2 transition-colors duration-300 ${isTop ? 'border-b border-gray-100' : ''} ${
            isWinner ? 'bg-green-50' : ''
        }`}>
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
                {isWinner && <span className="text-xs">✓</span>}
                <span className={`text-xs truncate ${isWinner ? 'font-bold text-green-800' : 'text-gray-800'}`}>
                    {faculty?.short_name || 'TBD'}
                </span>
            </div>
            {result && (
                <span className={`text-sm font-bold ml-2 tabular-nums ${isWinner ? 'text-green-600' : 'text-gray-400'}`}>
                    {score}
                </span>
            )}
        </div>
    );

    const winnerA = result?.winner_faculty_id === match.faculty_a?.id;
    const winnerB = result?.winner_faculty_id === match.faculty_b?.id;

    return (
        <div className={`w-56 rounded-lg border shadow-sm overflow-hidden transition-all duration-300 ${
            isCompleted ? 'border-green-200 bg-green-50/30 ring-1 ring-green-100' : 'border-gray-200 bg-white hover:shadow-md'
        }`}>
            <div className={`px-3 py-1.5 text-[10px] font-semibold uppercase flex items-center justify-between ${
                match.round === 'final' ? 'bg-amber-100 text-amber-700' :
                match.round === 'third_place' ? 'bg-orange-100 text-orange-700' :
                'bg-purple-100 text-purple-700'
            }`}>
                <span>{label}</span>
                {isCompleted && match.round === 'final' && <span className="text-xs">🏆</span>}
                {isCompleted && match.round === 'third_place' && <span className="text-xs">🥉</span>}
            </div>
            <TeamRow faculty={match.faculty_a} score={result?.faculty_a_score} isWinner={winnerA} isTop />
            <TeamRow faculty={match.faculty_b} score={result?.faculty_b_score} isWinner={winnerB} isTop={false} />
        </div>
    );
}

function BracketConnector() {
    return (
        <svg width="40" height="160" viewBox="0 0 40 160" fill="none" className="flex-shrink-0">
            <path d="M0 40 H15 Q20 40 20 45 V75 Q20 80 25 80 H40" stroke="#d1d5db" strokeWidth="2" fill="none" />
            <path d="M0 120 H15 Q20 120 20 115 V85 Q20 80 25 80 H40" stroke="#d1d5db" strokeWidth="2" fill="none" />
        </svg>
    );
}

function KnockoutBracket({ matches }) {
    const knockoutMatches = matches.filter(m => ['semi_final', 'third_place', 'final'].includes(m.round));
    if (knockoutMatches.length === 0) return null;

    const semiX = knockoutMatches.find(m => m.round === 'semi_final' && m.group_name === 'X');
    const semiY = knockoutMatches.find(m => m.round === 'semi_final' && m.group_name === 'Y');
    const thirdPlace = knockoutMatches.find(m => m.round === 'third_place');
    const final_ = knockoutMatches.find(m => m.round === 'final');

    const allDone = [semiX, semiY, thirdPlace, final_].every(m => m?.status === 'completed');

    return (
        <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <i className="fi fi-rr-trophy text-amber-500" />
                Knockout Bracket
                {allDone && <span className="ml-2 text-[10px] font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Completed</span>}
            </h3>
            <div className="flex items-center justify-center overflow-x-auto pb-2">
                <div className="flex flex-col gap-6">
                    <BracketMatchCard match={semiX} label="Semi Final X" />
                    <BracketMatchCard match={semiY} label="Semi Final Y" />
                </div>
                <BracketConnector />
                <div className="flex flex-col gap-6">
                    <BracketMatchCard match={final_} label="🏆 Final" />
                    <BracketMatchCard match={thirdPlace} label="🥉 3rd Place" />
                </div>
            </div>
        </div>
    );
}

// ─── Match Result Row ────────────────────────────────

function MatchResultRow({ match }) {
    const scorers = match.result?.extra_data?.scorers || [];

    const groupScorers = (list) => {
        const map = new Map();
        list.forEach((s) => {
            const key = s.athlete_id || s.name;
            if (!map.has(key)) {
                map.set(key, { name: s.name, minutes: [], count: 0 });
            }
            const entry = map.get(key);
            if (s.minute) entry.minutes.push(s.minute);
            entry.count++;
        });
        return Array.from(map.values()).map((g) => ({
            name: g.name,
            minutes: g.minutes.sort((a, b) => a - b),
            count: g.count,
        }));
    };

    const scorersA = groupScorers(scorers.filter(s => s.faculty_id === match.faculty_a?.id));
    const scorersB = groupScorers(scorers.filter(s => s.faculty_id === match.faculty_b?.id));
    const hasScorers = scorers.length > 0;
    const isCompleted = !!match.result;
    const isLive = match.status === 'live';

    return (
        <div className={`rounded-xl border bg-white transition-all hover:shadow-sm ${isLive ? 'border-green-200 ring-1 ring-green-100' : 'border-gray-100'}`}>
            <div className="flex items-center px-4 py-3.5">
                <div className="w-10 shrink-0">
                    {match.match_number && (
                        <span className="inline-flex items-center justify-center rounded-md bg-gray-50 px-1.5 py-0.5 text-[10px] font-medium text-gray-400 tabular-nums">
                            #{match.match_number}
                        </span>
                    )}
                </div>

                {/* Faculty A */}
                <div className="flex flex-1 items-center justify-end gap-2.5 min-w-0">
                    <span className={`text-sm font-semibold truncate transition-colors ${
                        isCompleted
                            ? match.result.winner_faculty_id === match.faculty_a?.id
                                ? 'text-gray-900'
                                : match.result.is_draw ? 'text-gray-700' : 'text-gray-400'
                            : 'text-gray-900'
                    }`}>
                        {match.faculty_a?.short_name || 'TBD'}
                    </span>
                    <FacultyBadge faculty={match.faculty_a} size="md" />
                </div>

                {/* Score / Status */}
                <div className="flex items-center justify-center min-w-[88px] px-3">
                    {isCompleted ? (
                        <div className="flex items-center gap-2.5">
                            <span className={`text-xl font-bold tabular-nums ${
                                match.result.winner_faculty_id === match.faculty_a?.id ? 'text-gray-900' : match.result.is_draw ? 'text-gray-700' : 'text-gray-400'
                            }`}>
                                {match.result.faculty_a_score}
                            </span>
                            <span className="text-sm font-medium text-gray-300">:</span>
                            <span className={`text-xl font-bold tabular-nums ${
                                match.result.winner_faculty_id === match.faculty_b?.id ? 'text-gray-900' : match.result.is_draw ? 'text-gray-700' : 'text-gray-400'
                            }`}>
                                {match.result.faculty_b_score}
                            </span>
                        </div>
                    ) : isLive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-600 uppercase">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                            Live
                        </span>
                    ) : (
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${STATUS_COLORS[match.status]}`}>
                            {match.status_label}
                        </span>
                    )}
                </div>

                {/* Faculty B */}
                <div className="flex flex-1 items-center gap-2.5 min-w-0">
                    <FacultyBadge faculty={match.faculty_b} size="md" />
                    <span className={`text-sm font-semibold truncate transition-colors ${
                        isCompleted
                            ? match.result.winner_faculty_id === match.faculty_b?.id
                                ? 'text-gray-900'
                                : match.result.is_draw ? 'text-gray-700' : 'text-gray-400'
                            : 'text-gray-900'
                    }`}>
                        {match.faculty_b?.short_name || 'TBD'}
                    </span>
                </div>

                {/* Time */}
                <div className="hidden sm:flex items-center gap-2 shrink-0 ml-2">
                    {match.match_time && (
                        <span className="text-xs text-gray-400 tabular-nums">{match.match_time}</span>
                    )}
                    {match.venue && (
                        <span className="text-xs text-gray-400">{match.venue}</span>
                    )}
                </div>
            </div>

            {/* Scorers row */}
            {hasScorers && (
                <div className="flex items-start border-t border-gray-50 px-4 py-2 bg-gray-50/40">
                    <div className="w-10 shrink-0" />
                    <div className="flex-1 flex flex-col items-end gap-0.5 min-w-0">
                        {scorersA.map((s, i) => (
                            <span key={i} className="text-[11px] text-gray-500 truncate max-w-full">
                                <span className="font-medium text-gray-700">{s.name}</span>
                                {s.minutes.length > 0 && (
                                    <span className="text-gray-400 ml-1">{s.minutes.map(m => m + "'").join(', ')}</span>
                                )}
                                {s.count > 1 && s.minutes.length === 0 && (
                                    <span className="text-gray-400 ml-1">×{s.count}</span>
                                )}
                                <span className="ml-1 text-gray-300">⚽</span>
                            </span>
                        ))}
                    </div>
                    <div className="min-w-[88px] px-3" />
                    <div className="flex-1 flex flex-col items-start gap-0.5 min-w-0">
                        {scorersB.map((s, i) => (
                            <span key={i} className="text-[11px] text-gray-500 truncate max-w-full">
                                <span className="text-gray-300 mr-1">⚽</span>
                                <span className="font-medium text-gray-700">{s.name}</span>
                                {s.minutes.length > 0 && (
                                    <span className="text-gray-400 ml-1">{s.minutes.map(m => m + "'").join(', ')}</span>
                                )}
                                {s.count > 1 && s.minutes.length === 0 && (
                                    <span className="text-gray-400 ml-1">×{s.count}</span>
                                )}
                            </span>
                        ))}
                    </div>
                    <div className="hidden sm:block w-[120px] shrink-0" />
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════

export default function Results({ edition, leagues, selectedSport, matches, standings, leagueCompleted, filters }) {
    const selectSport = (sportSlug) => {
        router.get(route('scoreboard.results'), { sport: sportSlug }, { preserveState: false });
    };

    const isSportSelected = !!selectedSport;

    // Group matches by round, then by date
    const groupedMatches = {};
    (matches || []).forEach((m) => {
        const roundKey = m.group_name ? `${m.round_label} — Group ${m.group_name}` : m.round_label;
        if (!groupedMatches[roundKey]) groupedMatches[roundKey] = {};
        const dateKey = m.match_date || 'Unscheduled';
        if (!groupedMatches[roundKey][dateKey]) groupedMatches[roundKey][dateKey] = [];
        groupedMatches[roundKey][dateKey].push(m);
    });

    const standingGroups = Object.entries(standings || {});

    return (
        <>
            <Head title={isSportSelected ? `${selectedSport.name} — Results` : 'Match Results'} />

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
                                        <h1 className="text-lg font-bold text-gray-900">Match Results</h1>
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
                                    <i className="fi fi-rr-home text-[10px] mr-1" />
                                    Home
                                </Link>
                                <Link
                                    href={route('scoreboard')}
                                    className="text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors"
                                >
                                    <i className="fi fi-rr-chart-histogram text-[10px] mr-1" />
                                    Scoreboard
                                </Link>
                                <Link
                                    href={route('lookup')}
                                    className="hidden sm:inline text-xs font-medium text-gray-500 hover:text-primary-600 transition-colors"
                                >
                                    <i className="fi fi-rr-search text-[10px] mr-1" />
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

                {/* Content */}
                <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
                    {/* Breadcrumb / Back */}
                    {isSportSelected && (
                        <button
                            onClick={() => router.get(route('scoreboard.results'), {}, { preserveState: false })}
                            className="mb-3 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors"
                        >
                            <i className="fi fi-rr-arrow-left text-xs" />
                            All Sports
                        </button>
                    )}

                    {/* Sport Header */}
                    <div className="flex items-center gap-3 mb-6">
                        {isSportSelected && (
                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${CATEGORY_COLORS[selectedSport.category] || 'bg-gray-100 text-gray-500'}`}>
                                <i className={`${selectedSport.icon || 'fi fi-rr-trophy'} text-xl`} />
                            </div>
                        )}
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {isSportSelected ? selectedSport.name : 'Results & Standings'}
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                {edition ? `${edition.name} (${edition.year})` : 'No active edition'}
                                {isSportSelected && selectedSport.category_label && ` — ${selectedSport.category_label}`}
                                {!isSportSelected && ' — Select a sport to view results and standings.'}
                            </p>
                        </div>
                    </div>

                    {!isSportSelected ? (
                        /* ═══ SPORT SELECTION MODE ═════════════════════════ */
                        leagues.length > 0 ? (
                            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {leagues.map((league) => (
                                    <LeagueCard
                                        key={league.id}
                                        league={league}
                                        onSelect={selectSport}
                                        isActive={false}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
                                <i className="fi fi-rr-chart-histogram text-4xl text-gray-300" />
                                <h3 className="mt-4 text-sm font-semibold text-gray-900">No sports available</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {edition ? 'No active sports found.' : 'No active edition.'}
                                </p>
                            </div>
                        )
                    ) : (
                        /* ═══ SPORT RESULTS VIEW ══════════════════════════ */
                        <>
                            {/* Standings */}
                            {standingGroups.length > 0 && (
                                <div className="mb-8">
                                    <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">Standings</h2>
                                    <div className={`grid gap-4 ${standingGroups.length > 1 ? 'lg:grid-cols-2' : ''}`}>
                                        {standingGroups.map(([group, rows]) => (
                                            <StandingsTable key={group} group={group} rows={rows} leagueCompleted={leagueCompleted} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Knockout Bracket */}
                            {(matches || []).some(m => ['semi_final', 'third_place', 'final'].includes(m.round)) && (
                                <KnockoutBracket matches={matches} />
                            )}

                            {/* Match Results */}
                            <div>
                                <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">Matches</h2>

                                {Object.keys(groupedMatches).length > 0 ? (
                                    <div className="space-y-8">
                                        {Object.entries(groupedMatches).map(([roundLabel, dateGroups]) => (
                                            <div key={roundLabel}>
                                                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
                                                    {roundLabel}
                                                </h3>
                                                <div className="space-y-5">
                                                    {Object.entries(dateGroups).map(([date, dateMatches]) => (
                                                        <div key={date}>
                                                            {date !== 'Unscheduled' && (
                                                                <div className="flex items-center gap-3 mb-2.5">
                                                                    <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                                                                        <i className="fi fi-rr-calendar text-[9px] mr-1" />
                                                                        {date}
                                                                    </span>
                                                                    <div className="h-px flex-1 bg-gray-100" />
                                                                </div>
                                                            )}
                                                            <div className="space-y-2">
                                                                {dateMatches.map((match) => (
                                                                    <MatchResultRow
                                                                        key={match.id}
                                                                        match={match}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
                                        <i className="fi fi-rr-chart-histogram text-4xl text-gray-300" />
                                        <h3 className="mt-4 text-sm font-semibold text-gray-900">No matches</h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            No matches scheduled for this sport yet.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </main>

                {/* Footer */}
                <footer className="border-t border-gray-100 bg-white/50 py-6 text-center text-xs text-gray-400">
                    Inter-Faculty Sports — {edition?.name || 'SAF'}
                </footer>
            </div>
        </>
    );
}
