import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage, Link } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_COLORS = {
    scheduled: 'bg-blue-100 text-blue-700',
    live: 'bg-green-100 text-green-700',
    completed: 'bg-gray-100 text-gray-600',
    postponed: 'bg-amber-100 text-amber-700',
    cancelled: 'bg-red-100 text-red-700',
};

const ROUND_BADGES = {
    group: 'bg-blue-50 text-blue-600',
    semi_final: 'bg-purple-50 text-purple-600',
    final: 'bg-amber-50 text-amber-700',
    third_place: 'bg-orange-50 text-orange-600',
};

const CATEGORY_COLORS = {
    male: 'bg-blue-50 text-blue-600 border-blue-100',
    female: 'bg-pink-50 text-pink-600 border-pink-100',
    mixed: 'bg-purple-50 text-purple-600 border-purple-100',
};

// ─── Sport League Card (Dashboard mode) ──────────────────

function LeagueCard({ league, onSelect }) {
    const progress = league.matches_total > 0
        ? Math.round((league.matches_completed / league.matches_total) * 100)
        : 0;

    return (
        <button
            onClick={() => onSelect(league.slug)}
            className="group relative flex flex-col rounded-xl border border-gray-100 bg-white p-5 text-left transition-all hover:border-primary-200 hover:shadow-md"
        >
            {/* Phase badge */}
            <div className="absolute top-3 right-3 text-[10px] font-medium text-gray-400">
                Phase {league.phase}
            </div>

            {/* Sport icon & name */}
            <div className="flex items-start gap-3 mb-4">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${CATEGORY_COLORS[league.category] || 'bg-gray-50 text-gray-500'}`}>
                    <i className={`${league.icon || 'fi fi-rr-trophy'} text-lg`} />
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-gray-900 leading-tight group-hover:text-primary-700 transition-colors">
                        {league.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">{league.category_label}</p>
                </div>
            </div>

            {/* Stats row */}
            <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                <span className="flex items-center gap-1">
                    <i className="fi fi-rr-users text-[10px]" />
                    {league.team_count} team{league.team_count !== 1 ? 's' : ''}
                </span>
                {league.team_count >= 2 && (
                    <span className="flex items-center gap-1">
                        <i className="fi fi-rr-layers text-[10px]" />
                        {league.format_label}
                    </span>
                )}
            </div>

            {/* Match progress */}
            {league.has_schedule ? (
                <div className="mt-auto">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-gray-500">
                            {league.matches_completed}/{league.matches_total} matches
                        </span>
                        <span className="font-semibold text-gray-700">{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-gray-100">
                        <div
                            className={`h-full rounded-full transition-all ${progress === 100 ? 'bg-green-500' : progress > 0 ? 'bg-primary-500' : 'bg-gray-200'}`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    {league.matches_live > 0 && (
                        <div className="mt-2 flex items-center gap-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                            </span>
                            <span className="text-[10px] font-semibold text-green-600">
                                {league.matches_live} LIVE
                            </span>
                        </div>
                    )}
                </div>
            ) : league.team_count >= 2 ? (
                <div className="mt-auto rounded-lg border border-dashed border-gray-200 bg-gray-50/50 py-2 text-center">
                    <span className="text-[11px] text-gray-400">No schedule yet</span>
                </div>
            ) : (
                <div className="mt-auto rounded-lg bg-amber-50 py-2 text-center">
                    <span className="text-[11px] text-amber-600">
                        {league.team_count === 0 ? 'No approved teams' : 'Need at least 2 teams'}
                    </span>
                </div>
            )}
        </button>
    );
}

// ─── Medal Badge ─────────────────────────────────────────

const MEDAL_CONFIG = {
    gold:   { icon: '🥇', bg: 'bg-yellow-50',  text: 'text-yellow-700', label: 'Gold' },
    silver: { icon: '🥈', bg: 'bg-gray-50',     text: 'text-gray-600',   label: 'Silver' },
    bronze: { icon: '🥉', bg: 'bg-orange-50',   text: 'text-orange-700', label: 'Bronze' },
};

// ─── Standings Table ─────────────────────────────────────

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
                            <th className="px-4 py-2.5 text-center font-medium">P</th>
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
                                                    className="h-6 w-6 rounded-sm shrink-0"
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

// ─── Faculty Badge (logo with fallback) ──────────────────

function FacultyBadge({ faculty, size = 'sm' }) {
    const dims = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
    const textSize = size === 'sm' ? 'text-[10px]' : 'text-[11px]';

    if (faculty?.logo_url) {
        return (
            <img
                src={faculty.logo_url}
                alt={faculty.short_name || ''}
                className={`${dims} shrink-0 rounded-lg object-contain`}
            />
        );
    }

    return (
        <div
            className={`flex ${dims} shrink-0 items-center justify-center rounded-lg ${textSize} font-bold text-white`}
            style={{ backgroundColor: faculty?.color || '#6B7280' }}
        >
            {faculty?.short_name?.substring(0, 3) || '?'}
        </div>
    );
}

// ─── Knockout Bracket (visual playoff bracket) ──────────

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

    return (
        <div className={`w-56 rounded-lg border ${isCompleted ? 'border-green-200 bg-green-50/30' : 'border-gray-200 bg-white'} shadow-sm overflow-hidden`}>
            <div className={`px-3 py-1.5 text-[10px] font-semibold uppercase ${
                match.round === 'final' ? 'bg-amber-100 text-amber-700' :
                match.round === 'third_place' ? 'bg-orange-100 text-orange-700' :
                'bg-purple-100 text-purple-700'
            }`}>
                {label}
            </div>
            {/* Team A */}
            <div className={`flex items-center justify-between px-3 py-2 border-b border-gray-100 ${
                result?.winner_faculty_id === match.faculty_a?.id ? 'bg-green-50 font-bold' : ''
            }`}>
                <span className="text-xs text-gray-800 truncate flex-1">
                    {match.faculty_a?.short_name || 'TBD'}
                </span>
                {result && (
                    <span className={`text-sm font-bold ml-2 ${result.winner_faculty_id === match.faculty_a?.id ? 'text-green-600' : 'text-gray-400'}`}>
                        {result.faculty_a_score}
                    </span>
                )}
            </div>
            {/* Team B */}
            <div className={`flex items-center justify-between px-3 py-2 ${
                result?.winner_faculty_id === match.faculty_b?.id ? 'bg-green-50 font-bold' : ''
            }`}>
                <span className="text-xs text-gray-800 truncate flex-1">
                    {match.faculty_b?.short_name || 'TBD'}
                </span>
                {result && (
                    <span className={`text-sm font-bold ml-2 ${result.winner_faculty_id === match.faculty_b?.id ? 'text-green-600' : 'text-gray-400'}`}>
                        {result.faculty_b_score}
                    </span>
                )}
            </div>
        </div>
    );
}

function KnockoutBracket({ matches }) {
    const knockoutMatches = matches.filter(m => ['semi_final', 'third_place', 'final'].includes(m.round));
    if (knockoutMatches.length === 0) return null;

    const semiX = knockoutMatches.find(m => m.round === 'semi_final' && m.group_name === 'X');
    const semiY = knockoutMatches.find(m => m.round === 'semi_final' && m.group_name === 'Y');
    const thirdPlace = knockoutMatches.find(m => m.round === 'third_place');
    const final_ = knockoutMatches.find(m => m.round === 'final');

    return (
        <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <i className="fi fi-rr-trophy text-amber-500" />
                Knockout Bracket
            </h3>
            <div className="flex items-center justify-center gap-4 overflow-x-auto pb-2">
                {/* Semi-finals column */}
                <div className="flex flex-col gap-6">
                    <BracketMatchCard match={semiX} label="Semi Final X" />
                    <BracketMatchCard match={semiY} label="Semi Final Y" />
                </div>

                {/* Connector arrows */}
                <div className="flex flex-col items-center gap-6 text-gray-300">
                    <i className="fi fi-rr-arrow-right text-lg" />
                    <i className="fi fi-rr-arrow-right text-lg" />
                </div>

                {/* Final & 3rd Place column */}
                <div className="flex flex-col gap-6">
                    <BracketMatchCard match={final_} label="🏆 Final" />
                    <BracketMatchCard match={thirdPlace} label="🥉 3rd Place" />
                </div>
            </div>
        </div>
    );
}

// ─── Match Row (Fixture-list style) ──────────────────────

function MatchRow({ match, permissions }) {
    const [confirming, setConfirming] = useState(false);

    const handleDelete = () => {
        router.delete(route('matches.destroy', match.id), {
            preserveScroll: true,
            onSuccess: () => setConfirming(false),
        });
    };

    // Status label for left column
    const statusDisplay = () => {
        if (match.result) {
            return <span className="text-[11px] font-bold text-gray-500 uppercase">FT</span>;
        }
        if (match.status === 'live') {
            return (
                <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[11px] font-bold text-green-600 uppercase">Live</span>
                </span>
            );
        }
        if (match.status === 'postponed') {
            return <span className="text-[11px] font-bold text-amber-600 uppercase">PP</span>;
        }
        if (match.status === 'cancelled') {
            return <span className="text-[11px] font-bold text-red-500 uppercase">CAN</span>;
        }
        // Scheduled — show time if available
        if (match.match_time) {
            return <span className="text-[11px] font-semibold text-gray-500">{match.match_time}</span>;
        }
        return <span className="text-[11px] font-medium text-gray-400">—</span>;
    };

    // Center score / time display
    const centerDisplay = () => {
        if (match.result) {
            return (
                <div className="flex items-center gap-2">
                    <span className={`text-base font-bold tabular-nums ${match.result.winner_faculty_id === match.faculty_a?.id ? 'text-gray-900' : match.result.is_draw ? 'text-gray-700' : 'text-gray-400'}`}>
                        {match.result.faculty_a_score}
                    </span>
                    <span className="text-xs text-gray-400">-</span>
                    <span className={`text-base font-bold tabular-nums ${match.result.winner_faculty_id === match.faculty_b?.id ? 'text-gray-900' : match.result.is_draw ? 'text-gray-700' : 'text-gray-400'}`}>
                        {match.result.faculty_b_score}
                    </span>
                </div>
            );
        }
        if (match.match_time) {
            return <span className="text-sm font-semibold text-gray-600">{match.match_time}</span>;
        }
        return <span className="text-sm font-medium text-gray-400">vs</span>;
    };

    return (
        <div className={`group flex items-center border-b transition-colors hover:bg-gray-50/80 ${match.status === 'live' ? 'border-l-2 border-l-green-500 bg-green-50/20' : 'border-gray-100'}`}>
            {/* Status column */}
            <div className="w-12 sm:w-16 shrink-0 flex items-center justify-center py-3.5 px-1">
                {statusDisplay()}
            </div>

            {/* Match content — centered fixture */}
            <div className="flex-1 flex items-center justify-center gap-0 py-3.5 min-w-0">
                {/* Team A — name right-aligned → logo */}
                <div className="flex items-center justify-end gap-2 flex-1 min-w-0 pr-3">
                    <span className={`text-sm font-semibold truncate text-right ${match.result && match.result.winner_faculty_id === match.faculty_a?.id ? 'text-gray-900' : match.result ? 'text-gray-400' : 'text-gray-800'}`} title={match.faculty_a?.name}>
                        {match.faculty_a?.short_name || 'TBD'}
                    </span>
                    <FacultyBadge faculty={match.faculty_a} size="sm" />
                </div>

                {/* Score / Time */}
                <div className="min-w-[60px] flex justify-center shrink-0">
                    {centerDisplay()}
                </div>

                {/* Team B — logo → name left-aligned */}
                <div className="flex items-center gap-2 flex-1 min-w-0 pl-3">
                    <FacultyBadge faculty={match.faculty_b} size="sm" />
                    <span className={`text-sm font-semibold truncate ${match.result && match.result.winner_faculty_id === match.faculty_b?.id ? 'text-gray-900' : match.result ? 'text-gray-400' : 'text-gray-800'}`} title={match.faculty_b?.name}>
                        {match.faculty_b?.short_name || 'TBD'}
                    </span>
                </div>
            </div>

            {/* Actions column */}
            <div className="w-auto shrink-0 flex items-center gap-0.5 pr-3 opacity-0 group-hover:opacity-100 transition-opacity">
                {permissions.includes('matches.edit') && (
                    <Link
                        href={route('matches.edit', match.id)}
                        className="inline-flex items-center justify-center rounded-lg h-7 w-7 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                        title="Edit"
                    >
                        <i className="fi fi-rr-edit text-[11px]" />
                    </Link>
                )}
                {permissions.includes('matches.edit') && (
                    <>
                        {!confirming ? (
                            <button
                                onClick={() => setConfirming(true)}
                                className="inline-flex items-center justify-center rounded-lg h-7 w-7 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                title="Delete"
                            >
                                <i className="fi fi-rr-trash text-[11px]" />
                            </button>
                        ) : (
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={handleDelete}
                                    className="rounded-lg bg-red-600 px-2 py-1 text-[10px] font-medium text-white hover:bg-red-700 transition-colors"
                                >
                                    Yes
                                </button>
                                <button
                                    onClick={() => setConfirming(false)}
                                    className="rounded-lg bg-gray-200 px-2 py-1 text-[10px] font-medium text-gray-600 hover:bg-gray-300 transition-colors"
                                >
                                    No
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

// ─── Auto Generate Panel ─────────────────────────────────

function AutoGeneratePanel({ sportId, sportName, sportVenue }) {
    const [matchDate, setMatchDate] = useState('');
    const [venue, setVenue] = useState(sportVenue || '');
    const [generating, setGenerating] = useState(false);
    const [showPanel, setShowPanel] = useState(false);

    const handleGenerate = () => {
        setGenerating(true);
        router.post(route('matches.auto-generate'), {
            sport_id: sportId,
            match_date: matchDate || null,
            venue: venue || null,
        }, {
            preserveScroll: true,
            onFinish: () => setGenerating(false),
            onSuccess: () => {
                setMatchDate('');
                setVenue('');
                setShowPanel(false);
            },
        });
    };

    return (
        <div className="mb-6">
            {!showPanel ? (
                <button
                    onClick={() => setShowPanel(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-600 hover:border-primary-300 hover:text-primary-600 transition-colors w-full justify-center"
                >
                    <i className="fi fi-rr-magic-wand text-sm" />
                    Auto Generate Schedule for {sportName}
                </button>
            ) : (
                <div className="rounded-xl border border-primary-200 bg-primary-50/30 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-gray-900">
                            <i className="fi fi-rr-magic-wand text-xs text-primary-600 mr-1" />
                            Auto Generate — {sportName}
                        </h3>
                        <button
                            onClick={() => setShowPanel(false)}
                            className="rounded-lg p-1 text-gray-400 hover:text-gray-600"
                        >
                            <i className="fi fi-rr-cross-small text-sm" />
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">
                        Generates round-robin schedule based on SAF rules (≤5 teams = single group, ≥6 teams = two groups + knockout).
                        <strong className="text-gray-700"> Existing matches for this sport will be replaced.</strong>
                    </p>
                    <div className="flex flex-wrap items-end gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
                            <input
                                type="date"
                                value={matchDate}
                                onChange={(e) => setMatchDate(e.target.value)}
                                className="rounded-lg border border-gray-200 py-2 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Venue</label>
                            <input
                                type="text"
                                value={venue}
                                onChange={(e) => setVenue(e.target.value)}
                                placeholder="e.g. Dewan Sukan"
                                className="rounded-lg border border-gray-200 py-2 px-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                            />
                        </div>
                        <button
                            onClick={handleGenerate}
                            disabled={generating}
                            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {generating ? (
                                <>
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <i className="fi fi-rr-magic-wand text-xs" />
                                    Generate
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Reset & Regenerate Button ───────────────────────────

function ResetScheduleButton({ sportId, sportName }) {
    const [showConfirm, setShowConfirm] = useState(false);
    const [confirmText, setConfirmText] = useState('');
    const [resetting, setResetting] = useState(false);

    const handleReset = () => {
        if (confirmText !== 'RESET') return;
        setResetting(true);
        router.post(route('matches.auto-generate'), {
            sport_id: sportId,
        }, {
            preserveScroll: true,
            onFinish: () => {
                setResetting(false);
                setShowConfirm(false);
                setConfirmText('');
            },
        });
    };

    return (
        <>
            <button
                onClick={() => setShowConfirm(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                title="Reset & regenerate all matches for this sport"
            >
                <i className="fi fi-rr-refresh text-xs" />
                <span className="hidden sm:inline">Reset Schedule</span>
            </button>

            {/* Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/50" onClick={() => { setShowConfirm(false); setConfirmText(''); }} />
                    <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                                <i className="fi fi-rr-triangle-warning text-red-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Reset Schedule</h3>
                                <p className="text-sm text-gray-500">{sportName}</p>
                            </div>
                        </div>
                        <div className="mb-4 rounded-lg bg-red-50 border border-red-100 p-3">
                            <p className="text-sm text-red-700">
                                <strong>This will permanently delete all existing matches and results</strong> for this sport and regenerate a fresh schedule from the current draw.
                            </p>
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Type <strong className="text-red-600">RESET</strong> to confirm
                            </label>
                            <input
                                type="text"
                                value={confirmText}
                                onChange={(e) => setConfirmText(e.target.value)}
                                placeholder="RESET"
                                className="w-full rounded-lg border border-gray-200 py-2 px-3 text-sm focus:border-red-300 focus:ring-red-200"
                                autoFocus
                            />
                        </div>
                        <div className="flex items-center justify-end gap-3">
                            <button
                                onClick={() => { setShowConfirm(false); setConfirmText(''); }}
                                className="rounded-xl px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReset}
                                disabled={confirmText !== 'RESET' || resetting}
                                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {resetting ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        Resetting...
                                    </>
                                ) : (
                                    <>
                                        <i className="fi fi-rr-refresh text-xs" />
                                        Reset & Regenerate
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

// ─── League Draw Panel ───────────────────────────────────

function LeagueDrawPanel({ faculties, sportId, drawComplete, permissions, hasMatches, standings, leagueCompleted }) {
    const teamCount = faculties.length;
    const isTwoGroup = teamCount >= 6;
    const standingGroups = Object.entries(standings || {});
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    // Build initial state from server data
    const buildInitial = () => {
        if (isTwoGroup) {
            const groupA = faculties
                .filter((f) => f.group_name === 'A')
                .sort((a, b) => (a.draw_position || 99) - (b.draw_position || 99));
            const groupB = faculties
                .filter((f) => f.group_name === 'B')
                .sort((a, b) => (a.draw_position || 99) - (b.draw_position || 99));
            const unassigned = faculties.filter((f) => !f.group_name);
            return { groupA, groupB, unassigned };
        } else {
            const ordered = [...faculties].sort((a, b) => (a.draw_position || 99) - (b.draw_position || 99));
            return { single: ordered };
        }
    };

    const [draw, setDraw] = useState(buildInitial);

    const canEdit = permissions.includes('matches.create');

    // Move faculty between zones (two-group mode)
    const assignTo = (faculty, target) => {
        setDraw((prev) => {
            const newState = {
                groupA: prev.groupA.filter((f) => f.id !== faculty.id),
                groupB: prev.groupB.filter((f) => f.id !== faculty.id),
                unassigned: prev.unassigned.filter((f) => f.id !== faculty.id),
            };
            newState[target] = [...newState[target], faculty];
            return newState;
        });
    };

    // Move within group (reorder)
    const moveInGroup = (groupKey, index, direction) => {
        setDraw((prev) => {
            const arr = [...(prev[groupKey] || prev.single)];
            const newIdx = index + direction;
            if (newIdx < 0 || newIdx >= arr.length) return prev;
            [arr[index], arr[newIdx]] = [arr[newIdx], arr[index]];
            return { ...prev, [groupKey]: arr };
        });
    };

    const handleSave = () => {
        const drawData = [];
        if (isTwoGroup) {
            draw.groupA.forEach((f, i) => drawData.push({ faculty_id: f.id, group_name: 'A', draw_position: i + 1 }));
            draw.groupB.forEach((f, i) => drawData.push({ faculty_id: f.id, group_name: 'B', draw_position: i + 1 }));
        } else {
            (draw.single || []).forEach((f, i) => drawData.push({ faculty_id: f.id, group_name: null, draw_position: i + 1 }));
        }

        setSaving(true);
        router.post(route('matches.save-draw'), {
            sport_id: sportId,
            draw: drawData,
        }, {
            preserveScroll: true,
            onFinish: () => {
                setSaving(false);
                setEditing(false);
            },
        });
    };

    const isDrawValid = isTwoGroup
        ? draw.groupA?.length > 0 && draw.groupB?.length > 0 && draw.unassigned?.length === 0
        : true;

    // ── Read-only: League Table (when draw is complete and not editing) ──
    if (drawComplete && !editing) {
        return (
            <div className="mb-6 space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <i className="fi fi-rr-trophy text-sm text-primary-600" />
                        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            League Table
                        </h2>
                    </div>
                    {canEdit && (
                        <button
                            onClick={() => setEditing(true)}
                            className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-primary-600 transition-colors"
                        >
                            <i className="fi fi-rr-edit text-[10px]" />Edit Draw
                        </button>
                    )}
                </div>

                {/* League tables */}
                {standingGroups.length > 0 ? (
                    <div className={`grid gap-4 ${isTwoGroup ? 'lg:grid-cols-2' : ''}`}>
                        {standingGroups.map(([group, rows]) => (
                            <div key={group} className="rounded-xl border border-gray-100 bg-white overflow-hidden">
                                <div className={`px-4 py-2.5 border-b border-gray-100 ${!isTwoGroup && leagueCompleted ? 'bg-gradient-to-r from-yellow-50 to-orange-50' : 'bg-gray-50'}`}>
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-semibold text-gray-700">
                                            {group === '-'
                                                ? (leagueCompleted ? '🏆 Final Standings' : 'League Standings')
                                                : `Group ${group}`}
                                        </h3>
                                        {!isTwoGroup && leagueCompleted && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                                                <i className="fi fi-rr-check text-[8px]" /> Completed
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-100 text-[11px] text-gray-500">
                                                <th className="px-3 py-2 text-left font-medium w-8">#</th>
                                                <th className="px-3 py-2 text-left font-medium">Team</th>
                                                <th className="px-2 py-2 text-center font-medium w-8">P</th>
                                                <th className="px-2 py-2 text-center font-medium w-8">W</th>
                                                <th className="px-2 py-2 text-center font-medium w-8">D</th>
                                                <th className="px-2 py-2 text-center font-medium w-8">L</th>
                                                <th className="px-2 py-2 text-center font-medium w-8">GF</th>
                                                <th className="px-2 py-2 text-center font-medium w-8">GA</th>
                                                <th className="px-2 py-2 text-center font-medium w-8">GD</th>
                                                <th className="px-2 py-2 text-center font-medium w-10">Pts</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {rows.map((row, idx) => {
                                                const isQualify = isTwoGroup && idx < 2;
                                                const medal = row.medal ? MEDAL_CONFIG[row.medal] : null;
                                                return (
                                                    <tr
                                                        key={row.faculty_id}
                                                        className={`border-b border-gray-50 transition-colors hover:bg-gray-50/50 ${
                                                            medal ? medal.bg : isQualify ? 'bg-green-50/30' : ''
                                                        }`}
                                                    >
                                                        <td className="px-3 py-2.5">
                                                            {medal ? (
                                                                <span className="text-sm leading-none">{medal.icon}</span>
                                                            ) : (
                                                                <span className={`text-xs font-bold ${isQualify ? 'text-green-600' : 'text-gray-400'}`}>{idx + 1}</span>
                                                            )}
                                                        </td>
                                                        <td className="px-3 py-2.5">
                                                            <div className="flex items-center gap-2">
                                                                {row.faculty_logo_url ? (
                                                                    <img src={row.faculty_logo_url} alt={row.faculty_short_name} className="h-7 w-7 rounded-sm object-contain shrink-0" />
                                                                ) : (
                                                                    <div
                                                                        className="h-6 w-6 rounded-sm shrink-0"
                                                                        style={{ backgroundColor: row.faculty_color }}
                                                                    />
                                                                )}
                                                                <span className="font-medium text-gray-900 text-xs" title={row.faculty_name}>{row.faculty_short_name}</span>
                                                                {medal && (
                                                                    <span className={`text-[9px] font-semibold ${medal.text}`}>{medal.label}</span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-2 py-2.5 text-center text-xs text-gray-600">{row.played}</td>
                                                        <td className="px-2 py-2.5 text-center text-xs font-medium text-green-600">{row.won}</td>
                                                        <td className="px-2 py-2.5 text-center text-xs text-gray-500">{row.drawn}</td>
                                                        <td className="px-2 py-2.5 text-center text-xs text-red-500">{row.lost}</td>
                                                        <td className="px-2 py-2.5 text-center text-xs text-gray-600">{row.goals_for}</td>
                                                        <td className="px-2 py-2.5 text-center text-xs text-gray-600">{row.goals_against}</td>
                                                        <td className="px-2 py-2.5 text-center text-xs text-gray-600">
                                                            {row.goal_difference > 0 ? `+${row.goal_difference}` : row.goal_difference}
                                                        </td>
                                                        <td className="px-2 py-2.5 text-center text-xs font-bold text-gray-900">{row.points}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                                {isTwoGroup && (
                                    <div className="border-t border-gray-100 bg-gray-50/50 px-3 py-1.5">
                                        <span className="text-[10px] text-gray-400">
                                            <span className="inline-block w-2 h-2 rounded-sm bg-green-200 mr-1 align-middle" />
                                            Top 2 qualify for Semi Finals
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    /* Fallback: simple draw list if no standings data yet */
                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                        <p className="text-xs text-gray-500 mb-3">Draw has been set — generate the schedule to see the league table.</p>
                        {isTwoGroup ? (
                            <div className="grid grid-cols-2 gap-3">
                                {['A', 'B'].map((g) => {
                                    const members = faculties
                                        .filter((f) => f.group_name === g)
                                        .sort((a, b) => (a.draw_position || 0) - (b.draw_position || 0));
                                    return (
                                        <div key={g}>
                                            <h4 className="text-xs font-bold text-gray-600 mb-1">Group {g}</h4>
                                            {members.map((f, i) => (
                                                <div key={f.id} className="flex items-center gap-2 py-1">
                                                    <span className="w-4 text-[10px] font-bold text-gray-400 text-right">{i + 1}.</span>
                                                    <FacultyBadge faculty={f} size="sm" />
                                                    <span className="text-xs font-medium text-gray-700">{f.short_name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {[...faculties].sort((a, b) => (a.draw_position || 0) - (b.draw_position || 0)).map((f, i) => (
                                    <div key={f.id} className="flex items-center gap-2 py-1">
                                        <span className="w-4 text-[10px] font-bold text-gray-400 text-right">{i + 1}.</span>
                                        <FacultyBadge faculty={f} size="sm" />
                                        <span className="text-xs font-medium text-gray-700">{f.short_name}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    // ── Edit / Setup mode ──────────────────────────────────
    if (!canEdit) {
        // Non-admin: just show chips
        return (
            <div className="mb-6 rounded-xl border border-gray-100 bg-white p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    Participating Teams ({teamCount})
                </h3>
                <div className="flex flex-wrap gap-2">
                    {faculties.map((f) => (
                        <div key={f.id} className="flex items-center gap-2 rounded-lg border border-gray-100 bg-gray-50 px-3 py-1.5">
                            <FacultyBadge faculty={f} size="sm" />
                            <span className="text-xs font-medium text-gray-700">{f.short_name}</span>
                        </div>
                    ))}
                </div>
                {!drawComplete && (
                    <p className="mt-3 text-xs text-amber-600">
                        <i className="fi fi-rr-info text-[10px] mr-1" />
                        League draw has not been set up yet. Contact an admin to set up the draw.
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="mb-6 rounded-xl border border-primary-200 bg-primary-50/20 p-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <i className="fi fi-rr-ballot text-sm text-primary-600" />
                    <h3 className="text-sm font-semibold text-gray-900">
                        League Draw Setup
                    </h3>
                    {!drawComplete && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            <i className="fi fi-rr-exclamation text-[8px]" /> Required
                        </span>
                    )}
                </div>
                {editing && drawComplete && (
                    <button
                        onClick={() => { setDraw(buildInitial()); setEditing(false); }}
                        className="text-xs text-gray-500 hover:text-gray-700"
                    >Cancel</button>
                )}
            </div>

            <p className="text-xs text-gray-500 mb-4">
                {isTwoGroup
                    ? 'Assign faculties to Group A and Group B based on the draw results. Position determines match order — earlier position plays earlier rounds.'
                    : 'Arrange the draw order. Position 1 will play the earliest matches.'}
                {hasMatches && (
                    <span className="text-amber-600 font-medium"> Changing the draw will require re-generating the schedule.</span>
                )}
            </p>

            {isTwoGroup ? (
                <>
                    {/* Unassigned pool */}
                    {draw.unassigned?.length > 0 && (
                        <div className="mb-4 rounded-lg border border-dashed border-amber-300 bg-amber-50/50 p-3">
                            <h4 className="text-xs font-semibold text-amber-700 mb-2">
                                Unassigned ({draw.unassigned.length})
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {draw.unassigned.map((f) => (
                                    <div key={f.id} className="flex items-center gap-1">
                                        <button
                                            onClick={() => assignTo(f, 'groupA')}
                                            className="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                                            title={`Assign ${f.short_name} to Group A`}
                                        >
                                            <FacultyBadge faculty={f} size="sm" />
                                            {f.short_name}
                                            <span className="text-[10px] text-blue-500 font-bold ml-1">→A</span>
                                        </button>
                                        <button
                                            onClick={() => assignTo(f, 'groupB')}
                                            className="rounded px-1.5 py-1.5 text-[10px] font-bold text-red-500 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
                                            title={`Assign to Group B`}
                                        >→B</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Group columns */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        {[
                            { key: 'groupA', label: 'Group A', filledBorder: 'border-blue-200', filledBg: 'bg-blue-50/30', filledText: 'text-blue-700' },
                            { key: 'groupB', label: 'Group B', filledBorder: 'border-red-200', filledBg: 'bg-red-50/30', filledText: 'text-red-700' },
                        ].map(({ key, label, filledBorder, filledBg, filledText }) => (
                            <div key={key} className={`rounded-lg border p-3 ${
                                draw[key]?.length > 0
                                    ? `${filledBorder} ${filledBg}`
                                    : 'border-dashed border-gray-300 bg-gray-50/50'
                            }`}>
                                <h4 className={`text-xs font-bold mb-2 ${draw[key]?.length > 0 ? filledText : 'text-gray-400'}`}>
                                    {label} ({draw[key]?.length || 0})
                                </h4>
                                {draw[key]?.length > 0 ? (
                                    <div className="space-y-1">
                                        {draw[key].map((f, i) => (
                                            <div key={f.id} className="flex items-center gap-1.5 rounded-lg bg-white/80 px-2 py-1.5 border border-gray-100">
                                                <span className="w-4 text-[10px] font-bold text-gray-400 text-right">{i + 1}.</span>
                                                <FacultyBadge faculty={f} size="sm" />
                                                <span className="flex-1 text-xs font-medium text-gray-700 truncate" title={f.name}>{f.short_name}</span>
                                                <div className="flex items-center gap-0.5">
                                                    <button
                                                        onClick={() => moveInGroup(key, i, -1)}
                                                        disabled={i === 0}
                                                        className="rounded p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-20"
                                                    ><i className="fi fi-rr-angle-up text-[10px]" /></button>
                                                    <button
                                                        onClick={() => moveInGroup(key, i, 1)}
                                                        disabled={i === draw[key].length - 1}
                                                        className="rounded p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-20"
                                                    ><i className="fi fi-rr-angle-down text-[10px]" /></button>
                                                    <button
                                                        onClick={() => assignTo(f, 'unassigned')}
                                                        className="rounded p-0.5 text-gray-400 hover:text-red-500 ml-1"
                                                        title="Remove from group"
                                                    ><i className="fi fi-rr-cross-small text-xs" /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-[11px] text-gray-400 py-3 text-center">Click a team above to assign here</p>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                /* Single group ordering */
                <div className="mb-4 rounded-lg border border-gray-200 bg-white p-3">
                    <h4 className="text-xs font-bold text-gray-600 mb-2">Draw Order</h4>
                    <div className="space-y-1">
                        {(draw.single || []).map((f, i) => (
                            <div key={f.id} className="flex items-center gap-1.5 rounded-lg bg-gray-50 px-2.5 py-1.5">
                                <span className="w-4 text-[10px] font-bold text-gray-400 text-right">{i + 1}.</span>
                                <FacultyBadge faculty={f} size="sm" />
                                <span className="flex-1 text-xs font-medium text-gray-700 truncate" title={f.name}>{f.short_name}</span>
                                <div className="flex items-center gap-0.5">
                                    <button
                                        onClick={() => moveInGroup('single', i, -1)}
                                        disabled={i === 0}
                                        className="rounded p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-20"
                                    ><i className="fi fi-rr-angle-up text-[10px]" /></button>
                                    <button
                                        onClick={() => moveInGroup('single', i, 1)}
                                        disabled={i === (draw.single?.length || 0) - 1}
                                        className="rounded p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-20"
                                    ><i className="fi fi-rr-angle-down text-[10px]" /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Save button */}
            <div className="flex items-center gap-3">
                <button
                    onClick={handleSave}
                    disabled={saving || !isDrawValid}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {saving ? (
                        <>
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Saving...
                        </>
                    ) : (
                        <>
                            <i className="fi fi-rr-disk text-xs" />
                            Save Draw
                        </>
                    )}
                </button>
                {!isDrawValid && isTwoGroup && (
                    <span className="text-xs text-amber-600">
                        <i className="fi fi-rr-info text-[10px] mr-1" />
                        All teams must be assigned to a group.
                    </span>
                )}
            </div>
        </div>
    );
}

// ─── Flash Message ───────────────────────────────────────

function FlashMessage({ flash }) {
    if (!flash?.success && !flash?.error) return null;
    return (
        <div className={`mb-4 rounded-lg px-4 py-3 text-sm ${flash.success ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            <div className="flex items-center gap-2">
                <i className={`fi ${flash.success ? 'fi-rr-check' : 'fi-rr-cross-circle'} text-base`} />
                {flash.success || flash.error}
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════

export default function Index({ edition, leagues, selectedSport, matches, standings, leagueCompleted, groups, sportFaculties, drawComplete, sports, filters }) {
    const { auth, flash } = usePage().props;
    const permissions = auth.permissions || [];

    const [search, setSearch] = useState(filters.search || '');
    const isSportSelected = !!selectedSport;

    const selectSport = (sportSlug) => {
        router.get(route('matches.index'), { sport: sportSlug }, { preserveState: false });
    };

    const handleFilter = (key, value) => {
        router.get(route('matches.index'), {
            ...filters,
            [key]: value || undefined,
            search: key === 'search' ? value || undefined : (search || undefined),
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        handleFilter('search', search);
    };

    const clearFilters = () => {
        setSearch('');
        router.get(route('matches.index'), { sport: filters.sport }, { preserveState: true, preserveScroll: true });
    };

    const backToDashboard = () => {
        router.get(route('matches.index'), {}, { preserveState: false });
    };

    const hasDetailFilters = filters.round || filters.group || filters.status || filters.search;

    // Group matches by round for display
    const groupedMatches = {};
    matches.forEach((m) => {
        const key = m.group_name ? `${m.round_label} — Group ${m.group_name}` : m.round_label;
        if (!groupedMatches[key]) groupedMatches[key] = [];
        groupedMatches[key].push(m);
    });

    // Dashboard stats
    const totalTeams = leagues.reduce((sum, l) => sum + l.team_count, 0);
    const totalMatches = leagues.reduce((sum, l) => sum + l.matches_total, 0);
    const completedMatches = leagues.reduce((sum, l) => sum + l.matches_completed, 0);
    const leaguesWithSchedule = leagues.filter((l) => l.has_schedule).length;

    return (
        <AuthenticatedLayout>
            <Head title={isSportSelected ? `${selectedSport.name} — Matches` : 'Match Schedule'} />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <FlashMessage flash={flash} />

                {!isSportSelected ? (
                    // ═══ DASHBOARD MODE: Sport League Cards ═══════════
                    <>
                        {/* Header */}
                        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Competition Dashboard</h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    {edition ? `${edition.name} (${edition.year})` : 'No active edition'}
                                    {' — '}Each sport runs its own league based on participating teams.
                                </p>
                            </div>
                            {permissions.includes('matches.create') && edition && (
                                <Link
                                    href={route('matches.create')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
                                >
                                    <i className="fi fi-rr-plus text-xs" />
                                    Add Match
                                </Link>
                            )}
                        </div>

                        {/* Summary Stats */}
                        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                                    <i className="fi fi-rr-trophy text-base" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-900">{leagues.length}</p>
                                    <p className="text-xs text-gray-500">Sports</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                                    <i className="fi fi-rr-calendar-lines text-base" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-900">{leaguesWithSchedule}/{leagues.length}</p>
                                    <p className="text-xs text-gray-500">Scheduled</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-600">
                                    <i className="fi fi-rr-check-circle text-base" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-900">{completedMatches}/{totalMatches}</p>
                                    <p className="text-xs text-gray-500">Completed</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                                    <i className="fi fi-rr-users text-base" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-900">{totalTeams}</p>
                                    <p className="text-xs text-gray-500">Total Entries</p>
                                </div>
                            </div>
                        </div>

                        {/* Sport League Cards Grid */}
                        {leagues.length > 0 ? (
                            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                                {leagues.map((league) => (
                                    <LeagueCard key={league.id} league={league} onSelect={selectSport} />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
                                <i className="fi fi-rr-trophy text-4xl text-gray-300" />
                                <h3 className="mt-4 text-sm font-semibold text-gray-900">No sports available</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {edition ? 'No active sports found for this edition.' : 'No active edition. Set up an edition first.'}
                                </p>
                            </div>
                        )}
                    </>
                ) : (
                    // ═══ DETAIL MODE: Selected Sport's Matches ═══════
                    <>
                        {/* Header with back button */}
                        <div className="mb-6">
                            <button
                                onClick={backToDashboard}
                                className="mb-3 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors"
                            >
                                <i className="fi fi-rr-arrow-left text-xs" />
                                All Sports
                            </button>
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${CATEGORY_COLORS[selectedSport.category] || 'bg-gray-100 text-gray-500'}`}>
                                        <i className={`${selectedSport.icon || 'fi fi-rr-trophy'} text-xl`} />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900">{selectedSport.name}</h1>
                                        <p className="text-sm text-gray-500">
                                            {selectedSport.category_label}
                                            {selectedSport.venue && ` — ${selectedSport.venue}`}
                                            {' — '}{edition?.name} ({edition?.year})
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {permissions.includes('matches.create') && matches.length > 0 && drawComplete && (
                                        <ResetScheduleButton sportId={selectedSport.id} sportName={selectedSport.name} />
                                    )}
                                    {permissions.includes('matches.manage-results') && matches.length > 0 && (
                                        <Link
                                            href={route('matches.results', { sport: selectedSport.slug })}
                                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                                        >
                                            <i className="fi fi-rr-chart-histogram text-xs" />
                                            Record Results
                                        </Link>
                                    )}
                                    {permissions.includes('matches.create') && (
                                        <Link
                                            href={route('matches.create')}
                                            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
                                        >
                                            <i className="fi fi-rr-plus text-xs" />
                                            Add Match
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* League Draw */}
                        {sportFaculties.length > 0 && (
                            <LeagueDrawPanel
                                faculties={sportFaculties}
                                sportId={selectedSport.id}
                                drawComplete={drawComplete}
                                permissions={permissions}
                                hasMatches={matches.length > 0}
                                standings={standings}
                                leagueCompleted={leagueCompleted}
                            />
                        )}

                        {/* Auto-generate — only when draw is complete AND no matches exist yet */}
                        {permissions.includes('matches.create') && edition && sportFaculties.length >= 2 && drawComplete && matches.length === 0 && (
                            <AutoGeneratePanel sportId={selectedSport.id} sportName={selectedSport.name} sportVenue={selectedSport.venue} />
                        )}

                        {/* Filters */}
                        {matches.length > 0 && (
                            <div className="mb-6 rounded-xl border border-gray-100 bg-white p-4">
                                <div className="flex flex-wrap items-center gap-3">
                                    {/* Search */}
                                    <form onSubmit={handleSearch} className="flex items-center gap-2">
                                        <div className="relative">
                                            <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
                                            <input
                                                type="text"
                                                value={search}
                                                onChange={(e) => setSearch(e.target.value)}
                                                placeholder="Search matches..."
                                                className="rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm focus:border-primary-300 focus:ring-primary-200"
                                            />
                                        </div>
                                    </form>

                                    {/* Round filter */}
                                    <select
                                        value={filters.round || ''}
                                        onChange={(e) => handleFilter('round', e.target.value)}
                                        className="rounded-lg border border-gray-200 py-2 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                                    >
                                        <option value="">All Rounds</option>
                                        <option value="group">Group Stage</option>
                                        <option value="semi_final">Semi Final</option>
                                        <option value="third_place">3rd Place</option>
                                        <option value="final">Final</option>
                                    </select>

                                    {/* Group filter */}
                                    {groups.length > 0 && (
                                        <select
                                            value={filters.group || ''}
                                            onChange={(e) => handleFilter('group', e.target.value)}
                                            className="rounded-lg border border-gray-200 py-2 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                                        >
                                            <option value="">All Groups</option>
                                            {groups.map((g) => (
                                                <option key={g} value={g}>Group {g}</option>
                                            ))}
                                        </select>
                                    )}

                                    {/* Status filter */}
                                    <select
                                        value={filters.status || ''}
                                        onChange={(e) => handleFilter('status', e.target.value)}
                                        className="rounded-lg border border-gray-200 py-2 pl-3 pr-8 text-sm focus:border-primary-300 focus:ring-primary-200"
                                    >
                                        <option value="">All Status</option>
                                        <option value="scheduled">Scheduled</option>
                                        <option value="live">Live</option>
                                        <option value="completed">Completed</option>
                                        <option value="postponed">Postponed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>

                                    {hasDetailFilters && (
                                        <button
                                            onClick={clearFilters}
                                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-500 hover:bg-gray-50 transition-colors"
                                        >
                                            <i className="fi fi-rr-cross-small text-xs" />
                                            Clear
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Knockout Bracket (two_group format only) */}
                        {matches.some(m => ['semi_final', 'third_place', 'final'].includes(m.round)) && (
                            <KnockoutBracket matches={matches} />
                        )}

                        {/* Matches grouped by round */}
                        {Object.keys(groupedMatches).length > 0 ? (
                            <div className="space-y-6">
                                {Object.entries(groupedMatches).map(([roundLabel, roundMatches]) => {
                                    // Sub-group by date within each round
                                    const byDate = {};
                                    roundMatches.forEach((m) => {
                                        const dateKey = m.match_date || '__no_date__';
                                        if (!byDate[dateKey]) byDate[dateKey] = [];
                                        byDate[dateKey].push(m);
                                    });

                                    return (
                                        <div key={roundLabel} className="rounded-xl border border-gray-100 bg-white overflow-hidden">
                                            {/* Section header */}
                                            <div className="flex items-center justify-between bg-gray-50 px-4 py-2.5 border-b border-gray-100">
                                                <h3 className="text-sm font-semibold text-gray-700">
                                                    {roundLabel}
                                                </h3>
                                                <span className="text-[11px] text-gray-400">{roundMatches.length} match{roundMatches.length !== 1 ? 'es' : ''}</span>
                                            </div>
                                            {/* Fixture rows grouped by date */}
                                            <div>
                                                {Object.entries(byDate).map(([dateKey, dateMatches]) => (
                                                    <div key={dateKey}>
                                                        {dateKey !== '__no_date__' && (
                                                            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50/60 border-b border-gray-100">
                                                                <i className="fi fi-rr-calendar text-[10px] text-gray-400" />
                                                                <span className="text-xs font-semibold text-gray-500">{dateKey}</span>
                                                            </div>
                                                        )}
                                                        {dateMatches.map((match) => (
                                                            <MatchRow key={match.id} match={match} permissions={permissions} />
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
                                <i className="fi fi-rr-calendar-lines text-4xl text-gray-300" />
                                <h3 className="mt-4 text-sm font-semibold text-gray-900">No matches yet</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {!drawComplete
                                        ? 'Set up the league draw first, then use "Auto Generate" to create the schedule.'
                                        : sportFaculties.length >= 2
                                        ? 'Use "Auto Generate" above to create a round-robin schedule, or add matches manually.'
                                        : 'Not enough approved teams. At least 2 approved participations are needed.'}
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
