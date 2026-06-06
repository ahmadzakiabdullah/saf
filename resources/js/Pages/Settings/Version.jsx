import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

const CH = { stable: 'bg-green-100 text-green-700', beta: 'bg-amber-100 text-amber-700', alpha: 'bg-purple-100 text-purple-700', dev: 'bg-blue-100 text-blue-700' };
const TY = { major: 'bg-red-100 text-red-700', minor: 'bg-blue-100 text-blue-700', patch: 'bg-green-100 text-green-700' };

const Pill = ({ className = 'bg-gray-100 text-gray-600', children }) => (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${className}`}>{children}</span>
);

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

function StatCard({ icon, label, value, color }) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
                <i className={`${icon} text-base`} />
            </div>
            <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
            </div>
        </div>
    );
}

export default function Version({ version, system, git, tags, changelog, history }) {
    const [tab, setTab] = useState('overview');

    const TABS = [
        { key: 'overview', label: 'Overview' },
        { key: 'changelog', label: 'Changelog', count: changelog?.length },
        { key: 'releases', label: 'Releases', count: history?.length },
        { key: 'tags', label: 'Tags', count: tags?.length },
    ];

    const [open, setOpen] = useState(history?.[0]?.id ?? null);

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Version</h2>}
        >
            <Head title="Version" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">

                    {/* ─── Stats ──────────────────────────────────── */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <StatCard
                            icon="fi fi-rr-code-branch"
                            label="Current Version"
                            value={`v${version.semver}`}
                            color="bg-primary-100 text-primary-600"
                        />
                        <StatCard
                            icon="fi fi-rr-code-commit"
                            label="Branch"
                            value={git.branch || '—'}
                            color="bg-purple-100 text-purple-600"
                        />
                        <StatCard
                            icon="fi fi-rr-time-past"
                            label="Total Commits"
                            value={git.commitCount || '0'}
                            color="bg-emerald-100 text-emerald-600"
                        />
                        <StatCard
                            icon="fi fi-rr-bookmark"
                            label="Latest Tag"
                            value={git.tag || '—'}
                            color="bg-amber-100 text-amber-600"
                        />
                    </div>

                    {/* ─── Filters / Tabs ─────────────────────────── */}
                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
                                {TABS.map((t) => (
                                    <button
                                        key={t.key}
                                        onClick={() => setTab(t.key)}
                                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                                            tab === t.key
                                                ? 'bg-white text-gray-900 shadow-sm'
                                                : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                    >
                                        {t.label}
                                        {t.count != null && (
                                            <span className="ml-1.5 text-gray-400">({t.count})</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                            <div className="flex items-center gap-2">
                                <Pill className={CH[version.channel] || 'bg-gray-100 text-gray-600'}>
                                    {version.channel}
                                </Pill>
                                {version.build && (
                                    <span className="font-mono text-xs text-gray-400">build {version.build}</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ─── Content ────────────────────────────────── */}
                    <div className="rounded-xl border border-gray-100 bg-white">

                        {/* Overview */}
                        {tab === 'overview' && (
                            <>
                                <div className="border-b border-gray-100 bg-gray-50/50 px-4 py-3">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Stack & Environment</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Component</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Version / Value</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[
                                                { k: 'Laravel', v: system.laravel, pill: 'bg-primary-100 text-primary-600' },
                                                { k: 'PHP', v: system.php, pill: 'bg-blue-100 text-blue-600' },
                                                { k: 'Inertia', v: system.inertia },
                                                { k: 'Node.js', v: system.node, pill: 'bg-green-100 text-green-600' },
                                                { k: 'NPM', v: system.npm },
                                                { k: 'Server', v: system.server },
                                                { k: 'OS', v: system.os },
                                                { k: 'Git Commit', v: git.commit, mono: true },
                                                { k: 'Last Commit', v: fmtDate(git.date) },
                                            ].map((r) => (
                                                <tr key={r.k} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm font-medium text-gray-900">{r.k}</p>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {r.pill ? (
                                                            <Pill className={r.pill}>{r.v || '—'}</Pill>
                                                        ) : r.mono ? (
                                                            <code className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">{r.v || '—'}</code>
                                                        ) : (
                                                            <span className="text-sm text-gray-700">{r.v || '—'}</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}

                        {/* Changelog */}
                        {tab === 'changelog' && (
                            changelog?.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Hash</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Message</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Author</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {changelog.map((c, i) => (
                                                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-500">{c.hash}</code>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm text-gray-900 truncate max-w-md">{c.message}</p>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm text-gray-700">{c.author}</p>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm text-gray-500">{fmtDate(c.date)}</p>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <Empty icon="fi fi-rr-time-past" text="No commits found" sub="Commits will appear here when changes are made." />
                            )
                        )}

                        {/* Releases */}
                        {tab === 'releases' && (
                            history?.length > 0 ? (
                                <div>
                                    {history.map((h, i) => (
                                        <div key={h.id} className="border-b border-gray-50 last:border-0">
                                            <button
                                                onClick={() => setOpen(open === h.id ? null : h.id)}
                                                className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50/50 transition-colors ${open === h.id ? 'bg-gray-50/50' : ''}`}
                                            >
                                                <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? 'bg-primary-500' : 'bg-gray-300'}`} />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className="text-sm font-medium text-gray-900">v{h.version}</span>
                                                        <Pill className={TY[h.type]}>{h.type}</Pill>
                                                        <Pill className={CH[h.channel]}>{h.channel}</Pill>
                                                        {i === 0 && <Pill className="bg-primary-100 text-primary-700">current</Pill>}
                                                    </div>
                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                        {h.released_at} · {h.released_at_human}
                                                        {h.author && ` · ${h.author}`}
                                                    </p>
                                                </div>
                                                <i className={`fi text-xs text-gray-300 ${open === h.id ? 'fi-rr-angle-small-up' : 'fi-rr-angle-small-down'}`} />
                                            </button>
                                            {open === h.id && (
                                                <div className="border-t border-gray-100 bg-gray-50/30 px-4 py-3 pl-11">
                                                    {h.previous_version && (
                                                        <p className="mb-2 text-xs text-gray-500">
                                                            <code className="rounded bg-gray-200 px-1 py-0.5 text-[10px]">v{h.previous_version}</code>
                                                            {' → '}
                                                            <code className="rounded bg-primary-100 px-1 py-0.5 text-[10px] text-primary-700">v{h.version}</code>
                                                        </p>
                                                    )}
                                                    <p className={`text-sm leading-relaxed ${h.notes ? 'text-gray-700 whitespace-pre-line' : 'italic text-gray-400'}`}>
                                                        {h.notes || 'No release notes.'}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <Empty icon="fi fi-rr-rocket" text="No release history" sub="Releases will appear here when versions are bumped." />
                            )
                        )}

                        {/* Tags */}
                        {tab === 'tags' && (
                            tags?.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Tag</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Date</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Message</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {tags.map((t, i) => (
                                                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <Pill className="bg-green-100 text-green-700">{t.name}</Pill>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm text-gray-500">{t.date}</p>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm text-gray-600">{t.message || '—'}</p>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <Empty icon="fi fi-rr-bookmark" text="No tags found" sub="Tags will appear here when releases are tagged." />
                            )
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

function Empty({ icon, text, sub }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <i className={`${icon} text-4xl mb-3`} />
            <p className="text-sm font-medium">{text}</p>
            {sub && <p className="text-xs mt-1">{sub}</p>}
        </div>
    );
}
