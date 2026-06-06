import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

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

// ─── Faculty Badge (logo with fallback) ──────────────────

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

// ─── Sport League Card ───────────────────────────────────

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

// ─── Medal Badge ─────────────────────────────────────────

const MEDAL_CONFIG = {
    gold:   { icon: '🥇', bg: 'bg-yellow-50',  border: 'border-yellow-200', text: 'text-yellow-700', label: 'Gold' },
    silver: { icon: '🥈', bg: 'bg-gray-50',     border: 'border-gray-200',   text: 'text-gray-600',   label: 'Silver' },
    bronze: { icon: '🥉', bg: 'bg-orange-50',   border: 'border-orange-200', text: 'text-orange-700', label: 'Bronze' },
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

// ─── Result Input Modal ──────────────────────────────────

function ResultInputModal({ match, onClose, athletesByFaculty = {} }) {
    const [scoreA, setScoreA] = useState(match.result?.faculty_a_score ?? 0);
    const [scoreB, setScoreB] = useState(match.result?.faculty_b_score ?? 0);
    const [scorers, setScorers] = useState(match.result?.extra_data?.scorers || []);
    const [saving, setSaving] = useState(false);

    const athletesA = athletesByFaculty[match.faculty_a?.id] || [];
    const athletesB = athletesByFaculty[match.faculty_b?.id] || [];
    const hasAthletes = athletesA.length > 0 || athletesB.length > 0;

    // Auto-sync scores from scorers count
    const syncScores = (updatedScorers) => {
        const validScorers = updatedScorers.filter(s => s.athlete_id);
        if (validScorers.length > 0 || updatedScorers.length > 0) {
            const countA = updatedScorers.filter(s => s.faculty_id === match.faculty_a?.id).length;
            const countB = updatedScorers.filter(s => s.faculty_id === match.faculty_b?.id).length;
            setScoreA(countA);
            setScoreB(countB);
        }
    };

    const addScorer = (facultyId) => {
        const updated = [...scorers, { athlete_id: '', name: '', faculty_id: facultyId, minute: '' }];
        setScorers(updated);
        syncScores(updated);
    };

    const removeScorer = (idx) => {
        const updated = scorers.filter((_, i) => i !== idx);
        setScorers(updated);
        syncScores(updated);
    };

    const updateScorer = (idx, field, value) => {
        const updated = [...scorers];
        if (field === 'athlete_id') {
            const allAthletes = [...athletesA, ...athletesB];
            const athlete = allAthletes.find(a => a.id === parseInt(value));
            updated[idx] = { ...updated[idx], athlete_id: parseInt(value), name: athlete?.name || '' };
        } else if (field === 'minute') {
            updated[idx] = { ...updated[idx], minute: value === '' ? '' : parseInt(value) };
        }
        setScorers(updated);
    };

    const handleSave = () => {
        setSaving(true);
        const validScorers = scorers.filter(s => s.athlete_id && s.name);
        router.post(route('matches.store-result', match.id), {
            faculty_a_score: parseInt(scoreA),
            faculty_b_score: parseInt(scoreB),
            extra_data: validScorers.length > 0 ? { scorers: validScorers } : null,
        }, {
            preserveScroll: true,
            onFinish: () => setSaving(false),
            onSuccess: () => onClose(),
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4" onClick={onClose}>
            <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Record Result</h3>
                <p className="text-sm text-gray-500 mb-6">
                    {match.sport?.name} — Match #{match.match_number}
                </p>

                <div className="flex items-center justify-center gap-6 mb-6">
                    {/* Faculty A */}
                    <div className="flex flex-col items-center gap-2">
                        <FacultyBadge faculty={match.faculty_a} size="lg" />
                        <span className="text-xs font-medium text-gray-700">{match.faculty_a?.short_name || 'TBD'}</span>
                        <input
                            type="number"
                            value={scoreA}
                            onChange={(e) => setScoreA(e.target.value)}
                            min="0"
                            readOnly={scorers.length > 0}
                            className={`w-20 rounded-xl border py-3 text-center text-2xl font-bold transition-colors ${
                                scorers.length > 0
                                    ? 'border-gray-100 bg-gray-50 text-gray-700 cursor-default'
                                    : 'border-gray-200 focus:border-primary-300 focus:ring-primary-200'
                            }`}
                        />
                    </div>

                    <span className="text-2xl font-bold text-gray-300 mt-8">—</span>

                    {/* Faculty B */}
                    <div className="flex flex-col items-center gap-2">
                        <FacultyBadge faculty={match.faculty_b} size="lg" />
                        <span className="text-xs font-medium text-gray-700">{match.faculty_b?.short_name || 'TBD'}</span>
                        <input
                            type="number"
                            value={scoreB}
                            onChange={(e) => setScoreB(e.target.value)}
                            min="0"
                            readOnly={scorers.length > 0}
                            className={`w-20 rounded-xl border py-3 text-center text-2xl font-bold transition-colors ${
                                scorers.length > 0
                                    ? 'border-gray-100 bg-gray-50 text-gray-700 cursor-default'
                                    : 'border-gray-200 focus:border-primary-300 focus:ring-primary-200'
                            }`}
                        />
                    </div>
                </div>

                {scorers.length > 0 && (
                    <p className="text-[11px] text-center text-gray-400 -mt-4 mb-4">
                        <i className="fi fi-rr-info text-[9px] mr-1" />
                        Score auto-calculated from scorers below
                    </p>
                )}

                {/* Preview */}
                <div className="mb-6 rounded-lg bg-gray-50 p-3 text-center text-sm text-gray-600">
                    {parseInt(scoreA) > parseInt(scoreB) && (
                        <span><strong className="text-green-600">{match.faculty_a?.short_name}</strong> wins</span>
                    )}
                    {parseInt(scoreA) < parseInt(scoreB) && (
                        <span><strong className="text-green-600">{match.faculty_b?.short_name}</strong> wins</span>
                    )}
                    {parseInt(scoreA) === parseInt(scoreB) && (
                        <span className="text-gray-500">Draw</span>
                    )}
                    <span className="ml-2 text-xs text-gray-400">
                        ({parseInt(scoreA) > parseInt(scoreB) || parseInt(scoreA) < parseInt(scoreB) ? '+3 pts' : '+1 pt each'})
                    </span>
                </div>

                {/* ── Goal Scorers ─────────────────────────── */}
                {hasAthletes && (
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-gray-700">
                                <i className="fi fi-rr-ball-soccer text-xs mr-1.5" />
                                Goal Scorers
                            </h4>
                            <span className="text-[11px] text-gray-400">Optional</span>
                        </div>

                        {scorers.length > 0 && (
                            <div className="space-y-2 mb-3">
                                {scorers.map((scorer, idx) => {
                                    const isTeamA = scorer.faculty_id === match.faculty_a?.id;
                                    const teamAthletes = isTeamA ? athletesA : athletesB;
                                    const teamName = isTeamA ? match.faculty_a?.short_name : match.faculty_b?.short_name;
                                    const teamColor = isTeamA ? match.faculty_a?.color : match.faculty_b?.color;

                                    return (
                                        <div key={idx} className="flex items-center gap-2 rounded-lg border border-gray-100 bg-gray-50/50 p-2">
                                            {/* Team indicator */}
                                            <div
                                                className="w-1.5 self-stretch rounded-full shrink-0"
                                                style={{ backgroundColor: teamColor || '#6B7280' }}
                                                title={teamName}
                                            />

                                            {/* Athlete dropdown */}
                                            <select
                                                value={scorer.athlete_id || ''}
                                                onChange={(e) => updateScorer(idx, 'athlete_id', e.target.value)}
                                                className="flex-1 min-w-0 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs focus:border-primary-300 focus:ring-primary-200"
                                            >
                                                <option value="">Select player...</option>
                                                {teamAthletes.map((a) => (
                                                    <option key={a.id} value={a.id}>
                                                        {a.name} {a.matric_no ? `(${a.matric_no})` : ''}
                                                    </option>
                                                ))}
                                            </select>

                                            {/* Minute input */}
                                            <div className="flex items-center gap-1 shrink-0">
                                                <input
                                                    type="number"
                                                    value={scorer.minute || ''}
                                                    onChange={(e) => updateScorer(idx, 'minute', e.target.value)}
                                                    min="1"
                                                    max="200"
                                                    placeholder="Min"
                                                    className="w-16 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-center text-xs focus:border-primary-300 focus:ring-primary-200"
                                                />
                                                <span className="text-[10px] text-gray-400">'</span>
                                            </div>

                                            {/* Remove */}
                                            <button
                                                onClick={() => removeScorer(idx)}
                                                className="shrink-0 rounded-md p-1 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                                            >
                                                <i className="fi fi-rr-cross-small text-xs" />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Add scorer buttons */}
                        <div className="flex items-center justify-between">
                            {athletesA.length > 0 ? (
                                <button
                                    onClick={() => addScorer(match.faculty_a?.id)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-200 px-3 py-1.5 text-[11px] font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700 transition-colors"
                                >
                                    <i className="fi fi-rr-plus text-[9px]" />
                                    {match.faculty_a?.short_name}
                                </button>
                            ) : <div />}
                            {athletesB.length > 0 ? (
                                <button
                                    onClick={() => addScorer(match.faculty_b?.id)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-200 px-3 py-1.5 text-[11px] font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700 transition-colors"
                                >
                                    <i className="fi fi-rr-plus text-[9px]" />
                                    {match.faculty_b?.short_name}
                                </button>
                            ) : <div />}
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-xl bg-gray-100 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex-1 rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : (match.result ? 'Update Result' : 'Save Result')}
                    </button>
                </div>
            </div>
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
                {/* Semi Finals */}
                <div className="flex flex-col gap-6">
                    <BracketMatchCard match={semiX} label="Semi Final X" />
                    <BracketMatchCard match={semiY} label="Semi Final Y" />
                </div>
                {/* Connector lines */}
                <BracketConnector />
                {/* Final & 3rd place */}
                <div className="flex flex-col gap-6">
                    <BracketMatchCard match={final_} label="🏆 Final" />
                    <BracketMatchCard match={thirdPlace} label="🥉 3rd Place" />
                </div>
            </div>
        </div>
    );
}

// ─── Match Result Row ────────────────────────────────────

function MatchResultRow({ match, permissions, onOpenResult }) {
    const scorers = match.result?.extra_data?.scorers || [];

    // Group scorers by athlete — merge minutes for the same player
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
            {/* Main row */}
            <div className="flex items-center px-4 py-3.5">
                {/* Match number */}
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

                {/* Time + Action */}
                <div className="hidden sm:flex items-center gap-2 shrink-0 ml-2">
                    {match.match_time && (
                        <span className="text-xs text-gray-400 tabular-nums">{match.match_time}</span>
                    )}
                    {permissions.includes('matches.manage-results') && match.faculty_a && match.faculty_b && match.status !== 'cancelled' && (
                        <button
                            onClick={() => onOpenResult(match)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                match.result
                                    ? 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                                    : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
                            }`}
                        >
                            <i className={`fi ${match.result ? 'fi-rr-edit' : 'fi-rr-plus'} text-[10px]`} />
                            {match.result ? 'Edit' : 'Record'}
                        </button>
                    )}
                </div>
            </div>

            {/* Scorers row */}
            {hasScorers && (
                <div className="flex items-start border-t border-gray-50 px-4 py-2 bg-gray-50/40">
                    {/* Spacer for match number */}
                    <div className="w-10 shrink-0" />

                    {/* Scorers A — right-aligned */}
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

                    {/* Center spacer aligned to score */}
                    <div className="min-w-[88px] px-3" />

                    {/* Scorers B — left-aligned */}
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

                    {/* Spacer to balance the right side */}
                    <div className="hidden sm:block w-[120px] shrink-0" />
                </div>
            )}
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

export default function Results({ edition, leagues, selectedSport, matches, sports, standings, leagueCompleted, athletesByFaculty, filters }) {
    const { auth, flash } = usePage().props;
    const permissions = auth.permissions || [];

    const [activeResult, setActiveResult] = useState(null);

    const selectSport = (sportSlug) => {
        router.get(route('matches.results'), { sport: sportSlug }, { preserveState: false });
    };

    const isSportSelected = !!selectedSport;

    // Group matches by round, then by date within each round
    const groupedMatches = {};
    matches.forEach((m) => {
        const roundKey = m.group_name ? `${m.round_label} — Group ${m.group_name}` : m.round_label;
        if (!groupedMatches[roundKey]) groupedMatches[roundKey] = {};
        const dateKey = m.match_date || 'Unscheduled';
        if (!groupedMatches[roundKey][dateKey]) groupedMatches[roundKey][dateKey] = [];
        groupedMatches[roundKey][dateKey].push(m);
    });

    const standingGroups = Object.entries(standings || {});

    return (
        <AuthenticatedLayout>
            <Head title={isSportSelected ? `${selectedSport.name} — Results` : 'Results & Standings'} />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <FlashMessage flash={flash} />

                {/* Header */}
                <div className="mb-6">
                    {isSportSelected && (
                        <button
                            onClick={() => router.get(route('matches.results'), {}, { preserveState: false })}
                            className="mb-3 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors"
                        >
                            <i className="fi fi-rr-arrow-left text-xs" />
                            All Sports
                        </button>
                    )}
                    <div className="flex items-center gap-3">
                        {isSportSelected && (
                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${CATEGORY_COLORS[selectedSport.category] || 'bg-gray-100 text-gray-500'}`}>
                                <i className={`${selectedSport.icon || 'fi fi-rr-trophy'} text-xl`} />
                            </div>
                        )}
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-gray-900">
                                {isSportSelected ? `${selectedSport.name} — Results` : 'Results & Standings'}
                            </h1>
                            <p className="mt-1 text-sm text-gray-500">
                                {edition ? `${edition.name} (${edition.year})` : 'No active edition'}
                                {isSportSelected && selectedSport.category_label && ` — ${selectedSport.category_label}`}
                                {!isSportSelected && ' — Select a sport to view results and standings.'}
                            </p>
                        </div>
                        {isSportSelected && (
                            <a
                                href={route('matches.export-results', { sport: selectedSport.slug, preview: 1 })}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors"
                            >
                                <i className="fi fi-rr-file-pdf text-base" />
                                Export PDF
                            </a>
                        )}
                    </div>
                </div>

                {!isSportSelected ? (
                    // ═══ SPORT SELECTION MODE ═════════════════════════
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
                    // ═══ SPORT RESULTS VIEW ══════════════════════════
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

                        {/* Knockout Bracket (two_group format only) */}
                        {matches.some(m => ['semi_final', 'third_place', 'final'].includes(m.round)) && (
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
                                                                    permissions={permissions}
                                                                    onOpenResult={setActiveResult}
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
                                    <h3 className="mt-4 text-sm font-semibold text-gray-900">No matches found</h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        No matches have been scheduled for this sport yet.
                                    </p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Result Input Modal */}
            {activeResult && (
                <ResultInputModal
                    match={activeResult}
                    onClose={() => setActiveResult(null)}
                    athletesByFaculty={athletesByFaculty || {}}
                />
            )}
        </AuthenticatedLayout>
    );
}
