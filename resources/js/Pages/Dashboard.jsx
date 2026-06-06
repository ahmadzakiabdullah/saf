import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useMemo, useEffect, useRef } from 'react';
import {
    AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

// ─── Chart Container (defers render until mounted) ───────

function ChartContainer({ className, children }) {
    const ref = useRef(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const id = requestAnimationFrame(() => {
            if (el.clientWidth > 0 && el.clientHeight > 0) setReady(true);
        });
        return () => cancelAnimationFrame(id);
    }, []);

    return (
        <div ref={ref} className={className}>
            {ready && (
                <ResponsiveContainer width="100%" height="100%">
                    {children}
                </ResponsiveContainer>
            )}
        </div>
    );
}

// ─── Stat Card ───────────────────────────────────────────

function StatCard({ icon, iconBg, label, value, sub, trend }) {
    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
            <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${iconBg}`}>
                <i className={`${icon} text-xl text-white`} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-500 font-medium">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
                {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
            </div>
            {trend !== undefined && (
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    trend >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                }`}>
                    {trend >= 0 ? '+' : ''}{trend}
                </span>
            )}
        </div>
    );
}

// ─── Section Header ──────────────────────────────────────

function SectionHeader({ icon, title, subtitle, action }) {
    return (
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
                <i className={`${icon} text-primary-500`} />
                <div>
                    <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
                    {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
                </div>
            </div>
            {action}
        </div>
    );
}

// ─── Activity Chart Widget ───────────────────────────────

function ActivityChartWidget({ data }) {
    const [range, setRange] = useState(7); // 7 or 30 days

    const chartData = useMemo(() => {
        if (!data?.daily) return [];
        return range === 7 ? data.daily.slice(-7) : data.daily;
    }, [data, range]);

    const total = useMemo(() => chartData.reduce((sum, d) => sum + d.count, 0), [chartData]);

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                    <i className="fi fi-rr-chart-line-up text-primary-500" />
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900">Activity Chart</h3>
                        <p className="text-xs text-gray-400">{total} activities in {range} days</p>
                    </div>
                </div>
                <div className="flex bg-gray-100 rounded-lg p-0.5">
                    {[7, 30].map((d) => (
                        <button
                            key={d}
                            onClick={() => setRange(d)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                                range === d
                                    ? 'bg-white text-primary-600 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {d}H
                        </button>
                    ))}
                </div>
            </div>
            <ChartContainer className="h-64 w-full min-w-0">
                    <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--color-primary-500)" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="var(--color-primary-500)" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 11, fill: '#9ca3af' }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: '#9ca3af' }}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                        />
                        <Tooltip
                            contentStyle={{
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                fontSize: '12px',
                            }}
                            formatter={(v) => [v, 'Activities']}
                        />
                        <Area
                            type="monotone"
                            dataKey="count"
                            stroke="var(--color-primary-500)"
                            strokeWidth={2}
                            fill="url(#colorActivity)"
                        />
                    </AreaChart>
            </ChartContainer>
        </div>
    );
}

// ─── Activity By Action (Pie) ────────────────────────────

const PIE_COLORS = [
    'var(--color-primary-500)',
    '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#06b6d4', '#ec4899',
    '#84cc16', '#f97316',
];

const ACTION_LABELS = {
    login: 'Login',
    logout: 'Logout',
    created: 'Created',
    updated: 'Updated',
    deleted: 'Deleted',
    restored: 'Restored',
    'force-deleted': 'Permanently Deleted',
    'toggled-status': 'Status Changed',
    exported: 'Exported',
    imported: 'Imported',
};

function ActionBreakdown({ data }) {
    const mapped = (data || []).map((d) => ({
        ...d,
        label: ACTION_LABELS[d.action] || d.action,
    }));

    if (!mapped.length) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-chart-pie" title="Activity Breakdown" subtitle="Last 30 days" />
                <div className="flex flex-col items-center justify-center py-12 text-gray-300">
                    <i className="fi fi-rr-chart-pie text-3xl" />
                    <p className="text-sm text-gray-400 mt-2">No activity data yet.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-chart-pie" title="Activity Breakdown" subtitle="Last 30 days" />
            <ChartContainer className="h-56 w-full min-w-0">
                    <PieChart>
                        <Pie
                            data={mapped}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            dataKey="count"
                            nameKey="label"
                            paddingAngle={2}
                        >
                            {mapped.map((_, i) => (
                                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb',
                                fontSize: '12px',
                            }}
                        />
                        <Legend
                            iconType="circle"
                            iconSize={8}
                            wrapperStyle={{ fontSize: '11px' }}
                        />
                    </PieChart>
            </ChartContainer>
        </div>
    );
}

// ─── Recent Logins Widget ────────────────────────────────

function RecentLoginsWidget({ logins }) {
    if (!logins?.length) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-sign-in-alt" title="Recent Logins" />
                <p className="text-sm text-gray-400 text-center py-8">No login data.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-sign-in-alt" title="Recent Logins" subtitle="Last 10 logins" />
            <div className="space-y-3 max-h-80 overflow-y-auto">
                {logins.map((login) => (
                    <div key={login.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center shrink-0 overflow-hidden">
                            {login.user?.avatar ? (
                                <img src={login.user.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                            ) : (
                                <span className="text-xs font-bold text-primary-600">
                                    {login.user?.name?.charAt(0) || '?'}
                                </span>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{login.user?.name || 'Unknown'}</p>
                            <p className="text-xs text-gray-400">
                                {login.user_agent} · {login.ip_address}
                            </p>
                        </div>
                        <span className="text-xs text-gray-400 shrink-0" title={login.time_exact}>{login.time}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── System Health Widget ────────────────────────────────

function HealthBar({ label, value, percent, color = 'primary' }) {
    const colorMap = {
        primary: 'bg-primary-500',
        green: 'bg-green-500',
        yellow: 'bg-yellow-500',
        red: 'bg-red-500',
    };
    const barColor = percent > 90 ? colorMap.red : percent > 70 ? colorMap.yellow : colorMap[color];

    return (
        <div>
            <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-500">{label}</span>
                <span className="font-medium text-gray-700">{value}</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${Math.min(percent, 100)}%` }} />
            </div>
        </div>
    );
}

function SystemHealthWidget({ health }) {
    if (!health) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-pulse" title="System Health" />
                <div className="flex flex-col items-center justify-center py-12 text-gray-300">
                    <i className="fi fi-rr-pulse text-3xl" />
                    <p className="text-sm text-gray-400 mt-2">Loading health data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-pulse" title="System Health" subtitle={`PHP ${health.php} · Laravel ${health.laravel}`} />

            <div className="space-y-4">
                <HealthBar
                    label="Disk"
                    value={`${health.disk.used} / ${health.disk.total}`}
                    percent={health.disk.percent}
                />

                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <i className="fi fi-rr-database text-primary-500 text-base" />
                        <p className="text-xs text-gray-500 mt-1">Database</p>
                        <p className="text-sm font-bold text-gray-900">{health.database.size}</p>
                        <p className="text-xs text-gray-400">{health.database.tables} tables</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <i className="fi fi-rr-folder-open text-primary-500 text-base" />
                        <p className="text-xs text-gray-500 mt-1">Storage</p>
                        <p className="text-sm font-bold text-gray-900">{health.storage.size}</p>
                        <p className="text-xs text-gray-400">{health.logs.total} log</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <i className="fi fi-rr-layers text-primary-500 text-base" />
                        <p className="text-xs text-gray-500 mt-1">Queue</p>
                        <p className="text-sm font-bold text-gray-900">{health.queue.pending}</p>
                        <p className="text-xs text-gray-400">
                            {health.queue.failed > 0 ? (
                                <span className="text-red-500">{health.queue.failed} failed</span>
                            ) : 'No failures'}
                        </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <i className="fi fi-rr-bolt text-primary-500 text-base" />
                        <p className="text-xs text-gray-500 mt-1">Cache</p>
                        <p className="text-sm font-bold text-gray-900 capitalize">{health.cache.driver}</p>
                        <p className="text-xs text-gray-400">Active</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Recent Activity Feed ────────────────────────────────

const ACTION_ICONS = {
    login: { icon: 'fi fi-rr-sign-in-alt', bg: 'bg-green-100 text-green-600' },
    logout: { icon: 'fi fi-rr-sign-out-alt', bg: 'bg-gray-100 text-gray-600' },
    created: { icon: 'fi fi-rr-plus', bg: 'bg-blue-100 text-blue-600' },
    updated: { icon: 'fi fi-rr-pencil', bg: 'bg-yellow-100 text-yellow-600' },
    deleted: { icon: 'fi fi-rr-trash', bg: 'bg-red-100 text-red-600' },
    restored: { icon: 'fi fi-rr-undo', bg: 'bg-purple-100 text-purple-600' },
};

function ActivityFeed({ activities }) {
    if (!activities?.length) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-time-past" title="Recent Activity" />
                <div className="flex flex-col items-center justify-center py-12 text-gray-300">
                    <i className="fi fi-rr-time-past text-3xl" />
                    <p className="text-sm text-gray-400 mt-2">No recent activity.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader
                icon="fi fi-rr-time-past"
                title="Recent Activity"
                action={
                    <Link
                        href={route('activity-logs.index')}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                    >
                        View All →
                    </Link>
                }
            />
            <div className="space-y-3">
                {activities.map((a) => {
                    const style = ACTION_ICONS[a.action] || ACTION_ICONS.updated;
                    return (
                        <div key={a.id} className="flex items-start gap-3">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${style.bg}`}>
                                <i className={`${style.icon} text-xs`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-700 truncate">{a.description}</p>
                                <p className="text-xs text-gray-400">{a.time}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Top Active Users Widget ─────────────────────────────

function TopUsersWidget({ users }) {
    if (!users?.length) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-trophy" title="Most Active Users" subtitle="Last 30 days" />
                <div className="flex flex-col items-center justify-center py-8 text-gray-300">
                    <i className="fi fi-rr-trophy text-3xl" />
                    <p className="text-sm text-gray-400 mt-2">No data yet.</p>
                </div>
            </div>
        );
    }
    const maxCount = users[0]?.count || 1;

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-trophy" title="Most Active Users" subtitle="Last 30 days" />
            <div className="space-y-3">
                {users.map((u, i) => (
                    <div key={u.id} className="flex items-center gap-3">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            i === 0 ? 'bg-yellow-100 text-yellow-700' :
                            i === 1 ? 'bg-gray-100 text-gray-600' :
                            i === 2 ? 'bg-orange-100 text-orange-600' :
                            'bg-gray-50 text-gray-400'
                        }`}>
                            {i + 1}
                        </span>
                        <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center shrink-0 overflow-hidden">
                            {u.avatar ? (
                                <img src={u.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                            ) : (
                                <span className="text-xs font-bold text-primary-600">{u.name?.charAt(0)}</span>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">{u.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-primary-400 rounded-full transition-all"
                                        style={{ width: `${(u.count / maxCount) * 100}%` }}
                                    />
                                </div>
                                <span className="text-xs text-gray-400 shrink-0">{u.count}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Quick Actions Widget ────────────────────────────────

function QuickActions({ permissions }) {
    const actions = [
        { label: 'Add User', icon: 'fi fi-rr-user-add', href: 'users.create', perm: 'users.create', color: 'bg-blue-50 text-blue-600 hover:bg-blue-100' },
        { label: 'User List', icon: 'fi fi-rr-users', href: 'users.index', perm: 'users.view', color: 'bg-primary-50 text-primary-600 hover:bg-primary-100' },
        { label: 'Roles', icon: 'fi fi-rr-shield-check', href: 'roles.index', perm: 'roles.view', color: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
        { label: 'Activity Logs', icon: 'fi fi-rr-time-past', href: 'activity-logs.index', perm: 'activity-logs.view', color: 'bg-green-50 text-green-600 hover:bg-green-100' },
        { label: 'Theme Settings', icon: 'fi fi-rr-palette', href: 'settings.theme', perm: 'settings.theme', color: 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100' },
        { label: 'System Version', icon: 'fi fi-rr-info', href: 'settings.version', perm: 'settings.version', color: 'bg-gray-50 text-gray-600 hover:bg-gray-100' },
    ];

    const visible = actions.filter((a) => !a.perm || permissions.includes(a.perm));

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-rocket" title="Quick Actions" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {visible.map((a) => (
                    <Link
                        key={a.href}
                        href={route(a.href)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl text-center transition-all ${a.color}`}
                    >
                        <i className={`${a.icon} text-lg`} />
                        <span className="text-xs font-medium">{a.label}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
}

// ─── Role Distribution ───────────────────────────────────

function RoleDistribution({ roles }) {
    if (!roles?.length) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-shield" title="Role Distribution" />
                <div className="flex flex-col items-center justify-center py-8 text-gray-300">
                    <i className="fi fi-rr-shield text-3xl" />
                    <p className="text-sm text-gray-400 mt-2">No roles yet.</p>
                </div>
            </div>
        );
    }
    const total = roles.reduce((s, r) => s + r.count, 0) || 1;

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-shield" title="Role Distribution" />
            <div className="space-y-3">
                {roles.map((r, i) => (
                    <div key={r.name}>
                        <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-gray-600 font-medium">{r.name}</span>
                            <span className="text-gray-400">{r.count} users</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all"
                                style={{
                                    width: `${(r.count / total) * 100}%`,
                                    backgroundColor: PIE_COLORS[i % PIE_COLORS.length],
                                }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Announcement Alert Cards ────────────────────────────

const PRIORITY_ALERT = {
    urgent: { border: 'border-l-red-500', bg: 'bg-red-50', icon: 'fi fi-rr-exclamation text-red-500', badge: 'bg-red-100 text-red-700' },
    high: { border: 'border-l-orange-500', bg: 'bg-orange-50', icon: 'fi fi-rr-exclamation text-orange-500', badge: 'bg-orange-100 text-orange-700' },
    normal: { border: 'border-l-blue-500', bg: 'bg-blue-50', icon: 'fi fi-rr-info text-blue-500', badge: 'bg-blue-100 text-blue-700' },
    low: { border: 'border-l-gray-400', bg: 'bg-gray-50', icon: 'fi fi-rr-info text-gray-400', badge: 'bg-gray-100 text-gray-600' },
};

const PRIORITY_LABEL = { urgent: 'Urgent', high: 'High', normal: 'Normal', low: 'Low' };

function AnnouncementAlerts({ announcements }) {
    if (!announcements?.length) return null;

    return (
        <div className="space-y-2">
            {announcements.map((a) => {
                const style = PRIORITY_ALERT[a.priority] || PRIORITY_ALERT.normal;
                return (
                    <Link
                        key={a.id}
                        href={route('announcements.show', a.id)}
                        className={`block rounded-xl border border-l-4 ${style.border} ${a.is_read ? 'bg-white' : style.bg} p-4 hover:shadow-md transition-all group`}
                    >
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 shrink-0">
                                <i className={`${style.icon} text-lg`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${style.badge}`}>
                                        {PRIORITY_LABEL[a.priority]}
                                    </span>
                                    {a.is_pinned && (
                                        <span className="text-[10px] font-medium text-yellow-600">
                                            <i className="fi fi-rr-thumbtack text-[9px]" /> Pinned
                                        </span>
                                    )}
                                    {!a.is_read && (
                                        <span className="h-2 w-2 rounded-full bg-primary-500 shrink-0" />
                                    )}
                                </div>
                                <h4 className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 transition-colors truncate">
                                    {a.title}
                                </h4>
                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{a.body}</p>
                                <p className="text-[11px] text-gray-400 mt-1">
                                    {a.author} · {a.published_ago}
                                </p>
                            </div>
                            <i className="fi fi-rr-angle-right text-xs text-gray-300 group-hover:text-primary-500 transition-colors mt-1 shrink-0" />
                        </div>
                    </Link>
                );
            })}
            <Link
                href={route('announcements.index')}
                className="block text-center text-xs font-medium text-primary-600 hover:text-primary-700 py-2"
            >
                View All Announcements →
            </Link>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// ─── Faculty Manager Dashboard ───────────────────────────
// ═══════════════════════════════════════════════════════════

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-600',
    submitted: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
};

// ─── Faculty Medal Summary Widget ────────────────────────

function FacultyMedalWidget({ medalData }) {
    if (!medalData || (medalData.gold === 0 && medalData.silver === 0 && medalData.bronze === 0 && !medalData.rank)) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-trophy" title="Medal Tally" subtitle="Your faculty medals" />
                <div className="flex flex-col items-center justify-center py-8 text-gray-300">
                    <i className="fi fi-rr-trophy text-3xl" />
                    <p className="text-sm text-gray-400 mt-2">No medals yet.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader
                icon="fi fi-rr-trophy"
                title="Medal Tally"
                subtitle={medalData.rank ? `Rank #${medalData.rank} of ${medalData.total_faculties}` : 'Your faculty medals'}
            />
            <div className="flex items-center justify-center gap-6 py-4">
                {[
                    { medal: 'gold', icon: '🥇', count: medalData.gold },
                    { medal: 'silver', icon: '🥈', count: medalData.silver },
                    { medal: 'bronze', icon: '🥉', count: medalData.bronze },
                ].map((m) => (
                    <div key={m.medal} className="flex flex-col items-center">
                        <span className="text-3xl">{m.icon}</span>
                        <span className="text-2xl font-bold text-gray-900 mt-1">{m.count}</span>
                        <span className="text-xs text-gray-400 capitalize">{m.medal}</span>
                    </div>
                ))}
            </div>
            <div className="flex items-center justify-center gap-4 pt-3 border-t border-gray-100">
                <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{medalData.total_medals}</p>
                    <p className="text-xs text-gray-400">Total Medals</p>
                </div>
                <div className="w-px h-8 bg-gray-100" />
                <div className="text-center">
                    <p className="text-lg font-bold text-primary-600">{medalData.total_points}</p>
                    <p className="text-xs text-gray-400">Points</p>
                </div>
                {medalData.rank && (
                    <>
                        <div className="w-px h-8 bg-gray-100" />
                        <div className="text-center">
                            <p className="text-lg font-bold text-yellow-600">#{medalData.rank}</p>
                            <p className="text-xs text-gray-400">Rank</p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

// ─── Faculty Match Summary Widget ────────────────────────

function FacultyMatchWidget({ matchData }) {
    if (!matchData || matchData.total === 0) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-calendar" title="Match Summary" subtitle="Your faculty matches" />
                <div className="flex flex-col items-center justify-center py-8 text-gray-300">
                    <i className="fi fi-rr-calendar text-3xl" />
                    <p className="text-sm text-gray-400 mt-2">No matches scheduled.</p>
                </div>
            </div>
        );
    }

    const resultColors = { win: 'bg-green-500', draw: 'bg-gray-400', loss: 'bg-red-500' };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-calendar" title="Match Summary" subtitle={`${matchData.completed}/${matchData.total} completed`} />

            {/* W/D/L stats */}
            <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-green-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-green-600">{matchData.wins}</p>
                    <p className="text-xs text-green-600/70">Wins</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-gray-600">{matchData.draws}</p>
                    <p className="text-xs text-gray-500">Draws</p>
                </div>
                <div className="bg-red-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-red-600">{matchData.losses}</p>
                    <p className="text-xs text-red-600/70">Losses</p>
                </div>
            </div>

            {/* Upcoming matches */}
            {matchData.upcomingMatches?.length > 0 && (
                <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Upcoming</p>
                    <div className="space-y-2">
                        {matchData.upcomingMatches.map((m) => (
                            <div key={m.id} className="flex items-center gap-2.5 p-2 rounded-lg bg-gray-50">
                                {m.sport_icon && <i className={`${m.sport_icon} text-primary-500 text-sm`} />}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">vs {m.opponent}</p>
                                    <p className="text-xs text-gray-400">{m.sport_name} · {m.match_date}{m.match_time ? `, ${m.match_time}` : ''}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recent results */}
            {matchData.recentResults?.length > 0 && (
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Recent Results</p>
                    <div className="space-y-2">
                        {matchData.recentResults.map((m) => (
                            <div key={m.id} className="flex items-center gap-2.5 p-2 rounded-lg bg-gray-50">
                                <div className={`w-2 h-8 rounded-full ${resultColors[m.result]}`} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {m.faculty_a} <span className="font-bold">{m.score_a}</span> — <span className="font-bold">{m.score_b}</span> {m.faculty_b}
                                    </p>
                                    <p className="text-xs text-gray-400">{m.sport_name} · {m.match_date}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function ManagerDashboard() {
    const { managerData, faculty, announcements, auth, medalData, matchData } = usePage().props;
    const user = auth?.user;
    const data = managerData || {};
    const edition = data.edition;
    const sportStats = data.sportStats || {};
    const regStats = data.registrationStats || {};
    const sports = data.sports || [];

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

    return (
        <div className="p-4 md:p-6 space-y-6 max-w-[1400px] mx-auto">
            {/* Greeting */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-4">
                    {faculty?.logo_url && (
                        <img src={faculty.logo_url} alt="" className="w-12 h-12 rounded-xl object-contain bg-white border border-gray-100 p-1" />
                    )}
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            {greeting}, {user?.name?.split(' ')[0]} 👋
                        </h1>
                        <p className="text-sm text-gray-400 mt-0.5">
                            Faculty Manager — {faculty?.name || 'Unknown Faculty'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {edition && (
                        <div className="text-xs bg-primary-50 text-primary-700 px-3 py-1.5 rounded-lg font-medium">
                            <i className="fi fi-rr-trophy mr-1.5" />
                            {edition.name} ({edition.year})
                        </div>
                    )}
                    {edition?.is_registration_open && (
                        <span className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-lg font-medium">
                            <i className="fi fi-rr-pencil mr-1" /> Registration Open
                        </span>
                    )}
                </div>
            </div>

            {/* No Edition Warning */}
            {!edition && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
                    <i className="fi fi-rr-exclamation text-yellow-500 text-lg" />
                    <div>
                        <p className="text-sm font-medium text-yellow-800">No Active Edition</p>
                        <p className="text-xs text-yellow-600">There is no active edition at the moment. Please contact the administrator.</p>
                    </div>
                </div>
            )}

            {/* Announcements */}
            {announcements?.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <SectionHeader
                        icon="fi fi-rr-megaphone"
                        title="Announcements"
                        subtitle={`${announcements.filter(a => !a.is_read).length} unread`}
                        action={
                            <Link href={route('announcements.index')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                                View All →
                            </Link>
                        }
                    />
                    <AnnouncementAlerts announcements={announcements} />
                </div>
            )}

            {/* Stat Cards */}
            {edition && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon="fi fi-rr-basketball"
                        iconBg="bg-primary-500"
                        label="Sports Selected"
                        value={sportStats.total ?? 0}
                        sub={`Draft: ${sportStats.draft ?? 0} · Submitted: ${sportStats.submitted ?? 0}`}
                    />
                    <StatCard
                        icon="fi fi-rr-check-circle"
                        iconBg="bg-green-500"
                        label="Approved"
                        value={sportStats.approved ?? 0}
                        sub={sportStats.rejected > 0 ? `Rejected: ${sportStats.rejected}` : 'All submissions on track'}
                    />
                    <StatCard
                        icon="fi fi-rr-running"
                        iconBg="bg-blue-500"
                        label="Athletes Registered"
                        value={regStats.totalAthletes ?? 0}
                        sub={`Officials: ${regStats.totalOfficials ?? 0}`}
                    />
                    <StatCard
                        icon="fi fi-rr-clipboard-check"
                        iconBg={regStats.pendingSports > 0 ? 'bg-yellow-500' : 'bg-emerald-500'}
                        label="Registration Progress"
                        value={`${regStats.completedSports ?? 0}/${(regStats.completedSports ?? 0) + (regStats.pendingSports ?? 0)}`}
                        sub={regStats.pendingSports > 0 ? `${regStats.pendingSports} sport(s) incomplete` : 'All registrations complete!'}
                    />
                </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-rocket" title="Quick Actions" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <Link
                        href={route('participations.index')}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all bg-primary-50 text-primary-600 hover:bg-primary-100"
                    >
                        <i className="fi fi-rr-basketball text-xl" />
                        <span className="text-xs font-medium">Sport Selection</span>
                    </Link>
                    <Link
                        href={route('announcements.index')}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all bg-purple-50 text-purple-600 hover:bg-purple-100"
                    >
                        <i className="fi fi-rr-megaphone text-xl" />
                        <span className="text-xs font-medium">Announcements</span>
                    </Link>
                    <Link
                        href={route('profile.edit')}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all bg-blue-50 text-blue-600 hover:bg-blue-100"
                    >
                        <i className="fi fi-rr-user text-xl" />
                        <span className="text-xs font-medium">My Profile</span>
                    </Link>
                    <Link
                        href={route('notifications.index')}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all bg-green-50 text-green-600 hover:bg-green-100"
                    >
                        <i className="fi fi-rr-bell text-xl" />
                        <span className="text-xs font-medium">Notifications</span>
                    </Link>
                </div>
            </div>

            {/* Registration Progress per Sport */}
            {sports.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <SectionHeader
                        icon="fi fi-rr-list-check"
                        title="Registration Progress"
                        subtitle={`${regStats.completedSports ?? 0} of ${sports.length} sports complete`}
                        action={
                            <Link href={route('participations.index')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                                Manage →
                            </Link>
                        }
                    />
                    <div className="space-y-3">
                        {sports.map((s) => {
                            const totalQuota = (s.male_quota || 0) + (s.female_quota || 0) + (s.officials_quota || 0);
                            const totalFilled = s.male_registered + s.female_registered + s.officials_registered;
                            const percent = totalQuota > 0 ? Math.round((totalFilled / totalQuota) * 100) : 0;

                            return (
                                <div key={s.id} className="p-3 rounded-lg border border-gray-50 hover:border-gray-200 transition-colors">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            {s.sport_icon && <i className={`${s.sport_icon} text-primary-500`} />}
                                            <span className="text-sm font-semibold text-gray-900">{s.sport_name}</span>
                                            <span className="text-xs text-gray-400 capitalize">{s.sport_category}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {s.is_complete ? (
                                                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                                    <i className="fi fi-rr-check text-[10px] mr-0.5" /> Complete
                                                </span>
                                            ) : (
                                                <span className="text-xs font-medium text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">
                                                    In Progress
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Progress bar */}
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                                        <div
                                            className={`h-full rounded-full transition-all ${s.is_complete ? 'bg-green-500' : 'bg-primary-500'}`}
                                            style={{ width: `${Math.min(percent, 100)}%` }}
                                        />
                                    </div>

                                    {/* Quota details */}
                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                        {s.male_quota > 0 && (
                                            <span>
                                                <i className="fi fi-rr-man-head text-blue-400 mr-0.5" />
                                                Male: <strong className="text-gray-700">{s.male_registered}/{s.male_quota}</strong>
                                            </span>
                                        )}
                                        {s.female_quota > 0 && (
                                            <span>
                                                <i className="fi fi-rr-woman-head text-pink-400 mr-0.5" />
                                                Female: <strong className="text-gray-700">{s.female_registered}/{s.female_quota}</strong>
                                            </span>
                                        )}
                                        {s.officials_quota > 0 && (
                                            <span>
                                                <i className="fi fi-rr-id-badge text-gray-400 mr-0.5" />
                                                Officials: <strong className="text-gray-700">{s.officials_registered}/{s.officials_quota}</strong>
                                            </span>
                                        )}
                                        {s.venue && (
                                            <span className="ml-auto">
                                                <i className="fi fi-rr-marker text-gray-400 mr-0.5" />
                                                {s.venue}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Medal Tally & Match Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <FacultyMedalWidget medalData={medalData} />
                <FacultyMatchWidget matchData={matchData} />
            </div>

            {/* Edition Info + Registration Deadline */}
            {edition && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <SectionHeader icon="fi fi-rr-trophy" title="Current Edition" />
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-gray-50 rounded-lg p-3 text-center">
                                <i className="fi fi-rr-calendar text-primary-500 text-base" />
                                <p className="text-xs text-gray-500 mt-1">Edition</p>
                                <p className="text-sm font-bold text-gray-900">{edition.name}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-3 text-center">
                                <i className="fi fi-rr-calendar-clock text-primary-500 text-base" />
                                <p className="text-xs text-gray-500 mt-1">Year</p>
                                <p className="text-sm font-bold text-gray-900">{edition.year}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-3 text-center">
                                <i className={`fi fi-rr-pencil ${edition.is_registration_open ? 'text-green-500' : 'text-red-500'} text-base`} />
                                <p className="text-xs text-gray-500 mt-1">Registration</p>
                                <p className={`text-sm font-bold ${edition.is_registration_open ? 'text-green-600' : 'text-red-600'}`}>
                                    {edition.is_registration_open ? 'Open' : 'Closed'}
                                </p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-3 text-center">
                                <i className="fi fi-rr-hourglass-end text-yellow-500 text-base" />
                                <p className="text-xs text-gray-500 mt-1">Deadline</p>
                                <p className="text-sm font-bold text-gray-900">{edition.registration_end || 'TBA'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Sport Status Breakdown */}
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <SectionHeader icon="fi fi-rr-chart-pie" title="Sport Selection Status" />
                        <div className="space-y-3">
                            {[
                                { label: 'Draft', count: sportStats.draft, color: 'bg-gray-400' },
                                { label: 'Submitted', count: sportStats.submitted, color: 'bg-yellow-400' },
                                { label: 'Approved', count: sportStats.approved, color: 'bg-green-500' },
                                { label: 'Rejected', count: sportStats.rejected, color: 'bg-red-500' },
                            ].map((item) => (
                                <div key={item.label}>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                        <span className="text-gray-600 font-medium">{item.label}</span>
                                        <span className="text-gray-400">{item.count ?? 0}</span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${item.color}`}
                                            style={{
                                                width: sportStats.total > 0 ? `${((item.count ?? 0) / sportStats.total) * 100}%` : '0%',
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// ─── Faculty Dean Dashboard ──────────────────────────────
// ═══════════════════════════════════════════════════════════

function DeanDashboard() {
    const { deanData, faculty, announcements, auth, medalData, matchData } = usePage().props;
    const user = auth?.user;
    const data = deanData || {};
    const edition = data.edition;
    const approvalStats = data.approvalStats || {};
    const pendingApprovals = data.pendingApprovals || [];
    const recentDecisions = data.recentDecisions || [];
    const facultyOverview = data.facultyOverview || [];

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

    return (
        <div className="p-4 md:p-6 space-y-6 max-w-[1400px] mx-auto">
            {/* Greeting */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-4">
                    {faculty?.logo_url && (
                        <img src={faculty.logo_url} alt="" className="w-12 h-12 rounded-xl object-contain bg-white border border-gray-100 p-1" />
                    )}
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            {greeting}, {user?.name?.split(' ')[0]} 👋
                        </h1>
                        <p className="text-sm text-gray-400 mt-0.5">
                            Faculty Dean — {faculty?.name || 'Unknown Faculty'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {edition && (
                        <div className="text-xs bg-primary-50 text-primary-700 px-3 py-1.5 rounded-lg font-medium">
                            <i className="fi fi-rr-trophy mr-1.5" />
                            {edition.name} ({edition.year})
                        </div>
                    )}
                    {pendingApprovals.length > 0 && (
                        <span className="text-xs bg-red-50 text-red-700 px-3 py-1.5 rounded-lg font-medium">
                            <i className="fi fi-rr-bell-ring mr-1" /> {pendingApprovals.length} Pending
                        </span>
                    )}
                </div>
            </div>

            {/* No Edition Warning */}
            {!edition && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
                    <i className="fi fi-rr-exclamation text-yellow-500 text-lg" />
                    <div>
                        <p className="text-sm font-medium text-yellow-800">No Active Edition</p>
                        <p className="text-xs text-yellow-600">There is no active edition at the moment. Please contact the administrator.</p>
                    </div>
                </div>
            )}

            {/* Announcements */}
            {announcements?.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <SectionHeader
                        icon="fi fi-rr-megaphone"
                        title="Announcements"
                        subtitle={`${announcements.filter(a => !a.is_read).length} unread`}
                        action={
                            <Link href={route('announcements.index')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                                View All →
                            </Link>
                        }
                    />
                    <AnnouncementAlerts announcements={announcements} />
                </div>
            )}

            {/* Stat Cards */}
            {edition && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon="fi fi-rr-time-forward"
                        iconBg={pendingApprovals.length > 0 ? 'bg-red-500' : 'bg-gray-400'}
                        label="Pending Approval"
                        value={approvalStats.pending ?? 0}
                        sub={pendingApprovals.length > 0 ? 'Action required' : 'No pending items'}
                    />
                    <StatCard
                        icon="fi fi-rr-check-circle"
                        iconBg="bg-green-500"
                        label="Approved"
                        value={approvalStats.approved ?? 0}
                        sub={`of ${approvalStats.total ?? 0} total`}
                    />
                    <StatCard
                        icon="fi fi-rr-cross-circle"
                        iconBg="bg-red-400"
                        label="Rejected"
                        value={approvalStats.rejected ?? 0}
                        sub="Sports rejected"
                    />
                    <StatCard
                        icon="fi fi-rr-basketball"
                        iconBg="bg-primary-500"
                        label="Total Submissions"
                        value={approvalStats.total ?? 0}
                        sub="Sports submitted by manager"
                    />
                </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-rocket" title="Quick Actions" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <Link
                        href={route('approvals.index')}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all bg-primary-50 text-primary-600 hover:bg-primary-100 relative"
                    >
                        <i className="fi fi-rr-check-double text-xl" />
                        <span className="text-xs font-medium">Approvals</span>
                        {pendingApprovals.length > 0 && (
                            <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                                {pendingApprovals.length}
                            </span>
                        )}
                    </Link>
                    <Link
                        href={route('announcements.index')}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all bg-purple-50 text-purple-600 hover:bg-purple-100"
                    >
                        <i className="fi fi-rr-megaphone text-xl" />
                        <span className="text-xs font-medium">Announcements</span>
                    </Link>
                    <Link
                        href={route('profile.edit')}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all bg-blue-50 text-blue-600 hover:bg-blue-100"
                    >
                        <i className="fi fi-rr-user text-xl" />
                        <span className="text-xs font-medium">My Profile</span>
                    </Link>
                    <Link
                        href={route('notifications.index')}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all bg-green-50 text-green-600 hover:bg-green-100"
                    >
                        <i className="fi fi-rr-bell text-xl" />
                        <span className="text-xs font-medium">Notifications</span>
                    </Link>
                </div>
            </div>

            {/* Pending Approvals List */}
            {pendingApprovals.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <SectionHeader
                        icon="fi fi-rr-time-forward"
                        title="Pending Approvals"
                        subtitle={`${pendingApprovals.length} sport(s) awaiting your decision`}
                        action={
                            <Link href={route('approvals.index')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                                Review All →
                            </Link>
                        }
                    />
                    <div className="space-y-2">
                        {pendingApprovals.map((p) => (
                            <Link
                                key={p.id}
                                href={route('approvals.index')}
                                className="flex items-center gap-3 p-3 rounded-lg border border-yellow-100 bg-yellow-50/50 hover:bg-yellow-50 transition-colors group"
                            >
                                <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center shrink-0">
                                    {p.sport_icon ? (
                                        <i className={`${p.sport_icon} text-yellow-600`} />
                                    ) : (
                                        <i className="fi fi-rr-basketball text-yellow-600" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                                        {p.sport_name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        <span className="capitalize">{p.sport_category}</span> · Submitted by {p.submitted_by} · {p.submitted_at}
                                    </p>
                                </div>
                                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium">
                                    Pending
                                </span>
                                <i className="fi fi-rr-angle-right text-xs text-gray-300 group-hover:text-primary-500 transition-colors" />
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Faculty Registration Overview */}
                {facultyOverview.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <SectionHeader
                            icon="fi fi-rr-chart-histogram"
                            title="Registration Overview"
                            subtitle="Approved sports registration progress"
                        />
                        <div className="space-y-3">
                            {facultyOverview.map((s) => (
                                <div key={s.id} className="p-3 rounded-lg border border-gray-50">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <div className="flex items-center gap-2">
                                            {s.sport_icon && <i className={`${s.sport_icon} text-primary-500 text-sm`} />}
                                            <span className="text-sm font-medium text-gray-900">{s.sport_name}</span>
                                        </div>
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                            s.is_complete ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'
                                        }`}>
                                            {s.is_complete ? 'Complete' : `${s.progress_percent}%`}
                                        </span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-1.5">
                                        <div
                                            className={`h-full rounded-full transition-all ${s.is_complete ? 'bg-green-500' : 'bg-primary-500'}`}
                                            style={{ width: `${Math.min(s.progress_percent, 100)}%` }}
                                        />
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-gray-500">
                                        <span>Athletes: <strong className="text-gray-700">{s.athletes}</strong></span>
                                        <span>Officials: <strong className="text-gray-700">{s.officials}</strong></span>
                                        <span className="ml-auto">{s.total_filled}/{s.total_quota} filled</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Recent Decisions */}
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <SectionHeader
                        icon="fi fi-rr-time-past"
                        title="Recent Decisions"
                        subtitle="Your approval history"
                    />
                    {recentDecisions.length > 0 ? (
                        <div className="space-y-2">
                            {recentDecisions.map((d) => (
                                <div key={d.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors border border-gray-50">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                        d.status === 'approved' ? 'bg-green-100' : 'bg-red-100'
                                    }`}>
                                        <i className={`fi ${d.status === 'approved' ? 'fi-rr-check text-green-600' : 'fi-rr-cross text-red-600'} text-sm`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            {d.sport_icon && <i className={`${d.sport_icon} text-xs text-gray-400`} />}
                                            <span className="text-sm font-medium text-gray-700">{d.sport_name}</span>
                                        </div>
                                        {d.remarks && (
                                            <p className="text-xs text-gray-400 truncate">{d.remarks}</p>
                                        )}
                                    </div>
                                    <div className="text-right shrink-0">
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                            d.status === 'approved' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                        }`}>
                                            {d.status === 'approved' ? 'Approved' : 'Rejected'}
                                        </span>
                                        <p className="text-[11px] text-gray-400 mt-0.5" title={d.decided_at_exact}>{d.decided_at}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-gray-300">
                            <i className="fi fi-rr-time-past text-3xl" />
                            <p className="text-sm text-gray-400 mt-2">No decisions made yet.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Medal Tally & Match Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <FacultyMedalWidget medalData={medalData} />
                <FacultyMatchWidget matchData={matchData} />
            </div>

            {/* Edition Info */}
            {edition && (
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <SectionHeader icon="fi fi-rr-trophy" title="Current Edition" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-gray-50 rounded-lg p-3 text-center">
                            <i className="fi fi-rr-calendar text-primary-500 text-base" />
                            <p className="text-xs text-gray-500 mt-1">Edition</p>
                            <p className="text-sm font-bold text-gray-900">{edition.name}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 text-center">
                            <i className="fi fi-rr-calendar-clock text-primary-500 text-base" />
                            <p className="text-xs text-gray-500 mt-1">Year</p>
                            <p className="text-sm font-bold text-gray-900">{edition.year}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 text-center">
                            <i className={`fi fi-rr-pencil ${edition.is_registration_open ? 'text-green-500' : 'text-red-500'} text-base`} />
                            <p className="text-xs text-gray-500 mt-1">Registration</p>
                            <p className={`text-sm font-bold ${edition.is_registration_open ? 'text-green-600' : 'text-red-600'}`}>
                                {edition.is_registration_open ? 'Open' : 'Closed'}
                            </p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 text-center">
                            <i className="fi fi-rr-hourglass-end text-yellow-500 text-base" />
                            <p className="text-xs text-gray-500 mt-1">Deadline</p>
                            <p className="text-sm font-bold text-gray-900">{edition.registration_end || 'TBA'}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// ─── User Dashboard Components ───────────────────────────
// ═══════════════════════════════════════════════════════════

function UserStatCard({ icon, iconBg, label, value, sub, badge }) {
    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
            <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${iconBg}`}>
                <i className={`${icon} text-xl text-white`} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-500 font-medium">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
                {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
            </div>
            {badge && (
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${badge.className}`}>
                    {badge.text}
                </span>
            )}
        </div>
    );
}

function MyAccountCard({ user, myStats }) {
    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
            <SectionHeader icon="fi fi-rr-id-badge" title="My Account" subtitle="Account overview" />
            <div className="flex items-center gap-4 mb-5">
                <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center shrink-0 overflow-hidden">
                    {user?.avatar_url ? (
                        <img src={user.avatar_url} alt="" className="w-16 h-16 rounded-full object-cover" />
                    ) : (
                        <span className="text-2xl font-bold text-primary-600">
                            {user?.name?.charAt(0)?.toUpperCase()}
                        </span>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-gray-900 truncate">{user?.name}</h3>
                    <p className="text-sm text-gray-500 truncate">{user?.email}</p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        {myStats?.roles?.map((role) => (
                            <span key={role} className="text-xs font-medium bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">
                                {role}
                            </span>
                        ))}
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            myStats?.account_status === 'active'
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-red-700'
                        }`}>
                            {myStats?.account_status === 'active' ? '● Active' : '● Suspended'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <i className="fi fi-rr-calendar-clock text-primary-500 text-base" />
                    <p className="text-xs text-gray-500 mt-1">Member Since</p>
                    <p className="text-sm font-bold text-gray-900">{myStats?.member_since}</p>
                    <p className="text-xs text-gray-400">{myStats?.member_days} days</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <i className={`fi ${myStats?.two_factor_enabled ? 'fi-rr-shield-check text-green-500' : 'fi-rr-shield-exclamation text-yellow-500'} text-base`} />
                    <p className="text-xs text-gray-500 mt-1">Two-Factor Auth</p>
                    <p className={`text-sm font-bold ${myStats?.two_factor_enabled ? 'text-green-600' : 'text-yellow-600'}`}>
                        {myStats?.two_factor_enabled ? 'Enabled' : 'Not Enabled'}
                    </p>
                    {!myStats?.two_factor_enabled && (
                        <Link href={route('two-factor.index')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                            Enable →
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}

function MyLoginHistory({ logins }) {
    if (!logins?.length) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-sign-in-alt" title="My Login History" />
                <p className="text-sm text-gray-400 text-center py-8">No login records.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader
                icon="fi fi-rr-sign-in-alt"
                title="My Login History"
                subtitle="Last 10 logins"
                action={
                    <Link href={route('sessions.index')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                        Sessions →
                    </Link>
                }
            />
            <div className="space-y-2 max-h-80 overflow-y-auto">
                {logins.map((login) => (
                    <div key={login.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors border border-gray-50">
                        <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                            <i className="fi fi-rr-sign-in-alt text-sm text-green-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700">{login.user_agent}</p>
                            <p className="text-xs text-gray-400">IP: {login.ip_address}</p>
                        </div>
                        <span className="text-xs text-gray-400 shrink-0" title={login.time_exact}>{login.time}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function MyActivityFeed({ activities }) {
    if (!activities?.length) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <SectionHeader icon="fi fi-rr-time-past" title="My Recent Activity" />
                <p className="text-sm text-gray-400 text-center py-8">No activity yet.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-time-past" title="My Recent Activity" subtitle="Your latest actions" />
            <div className="space-y-3 max-h-96 overflow-y-auto">
                {activities.map((a) => {
                    const style = ACTION_ICONS[a.action] || ACTION_ICONS.updated;
                    return (
                        <div key={a.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${style.bg}`}>
                                <i className={`${style.icon} text-xs`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-700">{a.description}</p>
                                <p className="text-xs text-gray-400" title={a.time_exact}>{a.time}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function UserQuickActions() {
    const actions = [
        { label: 'My Profile', icon: 'fi fi-rr-user', href: 'profile.edit', color: 'bg-primary-50 text-primary-600 hover:bg-primary-100' },
        { label: 'Notifications', icon: 'fi fi-rr-bell', href: 'notifications.index', color: 'bg-blue-50 text-blue-600 hover:bg-blue-100' },
        { label: 'Announcements', icon: 'fi fi-rr-megaphone', href: 'announcements.index', color: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
        { label: 'Two-Factor Auth', icon: 'fi fi-rr-shield-check', href: 'two-factor.index', color: 'bg-green-50 text-green-600 hover:bg-green-100' },
        { label: 'Active Sessions', icon: 'fi fi-rr-computer', href: 'sessions.index', color: 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100' },
        { label: 'Change Password', icon: 'fi fi-rr-lock', href: 'profile.edit', color: 'bg-gray-50 text-gray-600 hover:bg-gray-100' },
    ];

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
            <SectionHeader icon="fi fi-rr-rocket" title="Quick Actions" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {actions.map((a) => (
                    <Link
                        key={a.label}
                        href={route(a.href)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all ${a.color}`}
                    >
                        <i className={`${a.icon} text-xl`} />
                        <span className="text-xs font-medium">{a.label}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// ─── User Dashboard Layout ───────────────────────────────
// ═══════════════════════════════════════════════════════════

function UserDashboard() {
    const { myStats, myActivityChart, myRecentActivity, myLoginHistory, announcements, auth } = usePage().props;
    const user = auth?.user;

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

    return (
        <div className="p-4 md:p-6 space-y-6 max-w-[1400px] mx-auto">
            {/* ─── Greeting Header ──────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">
                        {greeting}, {user?.name?.split(' ')[0]} 👋
                    </h1>
                    <p className="text-sm text-gray-400 mt-0.5">
                        Welcome to your personal dashboard.
                    </p>
                </div>
                <div className="text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg">
                    <i className="fi fi-rr-calendar mr-1.5" />
                    {new Date().toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                    })}
                </div>
            </div>

            {/* ─── Announcement Alerts ─────────────────── */}
            {announcements?.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <SectionHeader
                        icon="fi fi-rr-megaphone"
                        title="Announcements"
                        subtitle={`${announcements.filter(a => !a.is_read).length} unread`}
                        action={
                            <Link
                                href={route('announcements.index')}
                                className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                            >
                                View All →
                            </Link>
                        }
                    />
                    <AnnouncementAlerts announcements={announcements} />
                </div>
            )}

            {/* ─── My Stat Cards ──────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <UserStatCard
                    icon="fi fi-rr-chart-histogram"
                    iconBg="bg-primary-500"
                    label="My Activities"
                    value={myStats?.total_activities ?? 0}
                    sub={`Today: ${myStats?.activities_today ?? 0} · This week: ${myStats?.activities_this_week ?? 0}`}
                />
                <UserStatCard
                    icon="fi fi-rr-sign-in-alt"
                    iconBg="bg-green-500"
                    label="Total Logins"
                    value={myStats?.total_logins ?? 0}
                    sub={myStats?.last_login ? `Last: ${myStats.last_login}` : 'No login records'}
                />
                <UserStatCard
                    icon="fi fi-rr-megaphone"
                    iconBg="bg-purple-500"
                    label="Unread Announcements"
                    value={myStats?.unread_announcements ?? 0}
                    sub="Click to view announcements"
                    badge={myStats?.unread_announcements > 0 ? { text: 'New', className: 'bg-red-50 text-red-600' } : null}
                />
                <UserStatCard
                    icon="fi fi-rr-shield-check"
                    iconBg={myStats?.two_factor_enabled ? 'bg-emerald-500' : 'bg-yellow-500'}
                    label="Security Status"
                    value={myStats?.two_factor_enabled ? 'Secured' : 'At Risk'}
                    sub={myStats?.two_factor_enabled ? '2FA is enabled' : '2FA is not enabled'}
                    badge={myStats?.two_factor_enabled
                        ? { text: '✓ Safe', className: 'bg-green-50 text-green-600' }
                        : { text: '! Setup', className: 'bg-yellow-50 text-yellow-600' }}
                />
            </div>

            {/* ─── Quick Actions + My Account ─────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                    <UserQuickActions />
                </div>
                <MyAccountCard user={user} myStats={myStats} />
            </div>

            {/* ─── Charts Row ─────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 min-w-0">
                    <ActivityChartWidget data={myActivityChart} />
                </div>
                <div className="min-w-0">
                    <ActionBreakdown data={myActivityChart?.byAction} />
                </div>
            </div>

            {/* ─── Activity + Login History ─────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <MyActivityFeed activities={myRecentActivity} />
                <MyLoginHistory logins={myLoginHistory} />
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// ─── Main Dashboard Component ────────────────────────────
// ═══════════════════════════════════════════════════════════

export default function Dashboard() {
    const { stats, activityChart, recentLogins, systemHealth, recentActivities, topUsers, announcements, auth, isAdmin, dashboardRole, editionOverview, safStats, facultyProgress, sportOverview, medalTally, matchOverview } = usePage().props;
    const permissions = auth?.permissions || [];
    const user = auth?.user;

    // Faculty Manager dashboard
    if (dashboardRole === 'faculty-manager') {
        return (
            <AuthenticatedLayout>
                <Head title="Dashboard" />
                <ManagerDashboard />
            </AuthenticatedLayout>
        );
    }

    // Faculty Dean dashboard
    if (dashboardRole === 'faculty-dean') {
        return (
            <AuthenticatedLayout>
                <Head title="Dashboard" />
                <DeanDashboard />
            </AuthenticatedLayout>
        );
    }

    // If not admin, render user dashboard
    if (!isAdmin) {
        return (
            <AuthenticatedLayout>
                <Head title="Dashboard" />
                <UserDashboard />
            </AuthenticatedLayout>
        );
    }

    // Greeting based on time
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

    const statusBreakdown = safStats?.statusBreakdown || {};
    const totalParticipations = safStats?.totalParticipations || 0;

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="p-4 md:p-6 space-y-6 max-w-[1400px] mx-auto">
                {/* ─── Greeting Header ──────────────────────── */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            {greeting}, {user?.name?.split(' ')[0]} 👋
                        </h1>
                        <p className="text-sm text-gray-400 mt-0.5">
                            System Administrator — Overall SAF Overview
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {editionOverview && (
                            <div className="text-xs bg-primary-50 text-primary-700 px-3 py-1.5 rounded-lg font-medium">
                                <i className="fi fi-rr-trophy mr-1.5" />
                                {editionOverview.name} ({editionOverview.year})
                            </div>
                        )}
                        <div className="text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg">
                            <i className="fi fi-rr-calendar mr-1.5" />
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </div>
                    </div>
                </div>

                {/* ─── Edition Banner ───────────────────────── */}
                {editionOverview && (
                    <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-5 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-12 translate-x-12" />
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-8 -translate-x-8" />
                        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex items-center gap-4">
                                {editionOverview.logo_url && (
                                    <img src={editionOverview.logo_url} alt="" className="w-14 h-14 rounded-xl object-contain bg-white/10 p-1.5" />
                                )}
                                <div>
                                    <h2 className="text-lg font-bold">{editionOverview.name}</h2>
                                    {editionOverview.theme && (
                                        <p className="text-sm text-white/70 mt-0.5 italic">"{editionOverview.theme}"</p>
                                    )}
                                    <div className="flex items-center gap-3 mt-2 text-xs text-white/80">
                                        {editionOverview.start_date && (
                                            <span><i className="fi fi-rr-calendar mr-1" />{editionOverview.start_date} — {editionOverview.end_date || 'TBA'}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <div className={`text-xs px-3 py-1.5 rounded-lg font-semibold ${
                                    editionOverview.is_registration_open
                                        ? 'bg-green-400/20 text-green-100 border border-green-400/30'
                                        : 'bg-red-400/20 text-red-100 border border-red-400/30'
                                }`}>
                                    <i className={`fi ${editionOverview.is_registration_open ? 'fi-rr-pencil' : 'fi-rr-lock'} mr-1`} />
                                    {editionOverview.is_registration_open ? 'Registration Open' : 'Registration Closed'}
                                </div>
                                {editionOverview.days_until_reg_end !== null && editionOverview.is_registration_open && (
                                    <div className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-yellow-400/20 text-yellow-100 border border-yellow-400/30">
                                        <i className="fi fi-rr-hourglass-end mr-1" />
                                        {editionOverview.days_until_reg_end > 0
                                            ? `${editionOverview.days_until_reg_end} days remaining`
                                            : editionOverview.days_until_reg_end === 0
                                                ? 'Last day!'
                                                : 'Ended'}
                                    </div>
                                )}
                                {editionOverview.days_until_event !== null && editionOverview.days_until_event > 0 && (
                                    <div className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-white/10 text-white/90 border border-white/20">
                                        <i className="fi fi-rr-flag mr-1" />
                                        {editionOverview.days_until_event} days until competition
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {!editionOverview && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
                        <i className="fi fi-rr-exclamation text-yellow-500 text-lg" />
                        <div>
                            <p className="text-sm font-medium text-yellow-800">No Active Edition</p>
                            <p className="text-xs text-yellow-600">Please activate an edition from settings to start using the SAF system.</p>
                        </div>
                    </div>
                )}

                {/* ─── Announcement Alerts ─────────────────── */}
                {announcements?.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <SectionHeader
                            icon="fi fi-rr-megaphone"
                            title="Announcements"
                            subtitle={`${announcements.filter(a => !a.is_read).length} unread`}
                            action={
                                <Link
                                    href={route('announcements.index')}
                                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                                >
                                    View All →
                                </Link>
                            }
                        />
                        <AnnouncementAlerts announcements={announcements} />
                    </div>
                )}

                {/* ─── SAF Key Stats ───────────────────────── */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <StatCard
                        icon="fi fi-rr-basketball"
                        iconBg="bg-primary-500"
                        label="Active Sports"
                        value={safStats?.totalSports ?? 0}
                    />
                    <StatCard
                        icon="fi fi-rr-building"
                        iconBg="bg-blue-500"
                        label="Faculties"
                        value={safStats?.totalFaculties ?? 0}
                    />
                    <StatCard
                        icon="fi fi-rr-document"
                        iconBg="bg-purple-500"
                        label="Participations"
                        value={totalParticipations}
                        sub={`${statusBreakdown.approved ?? 0} approved`}
                    />
                    <StatCard
                        icon="fi fi-rr-running"
                        iconBg="bg-green-500"
                        label="Athletes"
                        value={safStats?.totalAthletes ?? 0}
                    />
                    <StatCard
                        icon="fi fi-rr-id-badge"
                        iconBg="bg-yellow-500"
                        label="Managers"
                        value={safStats?.totalOfficials ?? 0}
                    />
                    <StatCard
                        icon="fi fi-rr-clipboard-check"
                        iconBg={safStats?.incompleteRegistrations > 0 ? 'bg-orange-500' : 'bg-emerald-500'}
                        label="Complete"
                        value={`${safStats?.completedRegistrations ?? 0}/${(safStats?.completedRegistrations ?? 0) + (safStats?.incompleteRegistrations ?? 0)}`}
                    />
                </div>

                {/* ─── Participation Pipeline ──────────────── */}
                {totalParticipations > 0 && (
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <SectionHeader
                            icon="fi fi-rr-arrows-repeat"
                            title="Participation Status"
                            subtitle={`${totalParticipations} total participations`}
                        />
                        <div className="flex items-center gap-1 h-5 rounded-full overflow-hidden bg-gray-100">
                            {[
                                { key: 'draft', color: 'bg-gray-400', label: 'Draft' },
                                { key: 'submitted', color: 'bg-yellow-400', label: 'Submitted' },
                                { key: 'approved', color: 'bg-green-500', label: 'Approved' },
                                { key: 'rejected', color: 'bg-red-500', label: 'Rejected' },
                            ].map((s) => {
                                const count = statusBreakdown[s.key] ?? 0;
                                const pct = totalParticipations > 0 ? (count / totalParticipations) * 100 : 0;
                                if (pct === 0) return null;
                                return (
                                    <div
                                        key={s.key}
                                        className={`${s.color} h-full transition-all relative group`}
                                        style={{ width: `${pct}%` }}
                                        title={`${s.label}: ${count}`}
                                    />
                                );
                            })}
                        </div>
                        <div className="flex items-center gap-4 mt-3 flex-wrap">
                            {[
                                { key: 'draft', color: 'bg-gray-400', label: 'Draft' },
                                { key: 'submitted', color: 'bg-yellow-400', label: 'Submitted' },
                                { key: 'approved', color: 'bg-green-500', label: 'Approved' },
                                { key: 'rejected', color: 'bg-red-500', label: 'Rejected' },
                            ].map((s) => (
                                <div key={s.key} className="flex items-center gap-1.5 text-xs text-gray-600">
                                    <div className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                                    <span>{s.label}</span>
                                    <span className="font-bold text-gray-900">{statusBreakdown[s.key] ?? 0}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ─── Faculty Progress Table ──────────────── */}
                {facultyProgress?.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <SectionHeader
                            icon="fi fi-rr-building"
                            title="Faculty Progress"
                            subtitle="Participation & registration status of each faculty"
                        />
                        <div className="overflow-x-auto -mx-5 px-5">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="text-left py-2.5 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Faculty</th>
                                        <th className="text-center px-2 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Draft</th>
                                        <th className="text-center px-2 py-2.5 text-xs font-semibold text-yellow-600 uppercase tracking-wider">Submitted</th>
                                        <th className="text-center px-2 py-2.5 text-xs font-semibold text-green-600 uppercase tracking-wider">Approved</th>
                                        <th className="text-center px-2 py-2.5 text-xs font-semibold text-red-600 uppercase tracking-wider">Rejected</th>
                                        <th className="text-center px-2 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Athletes</th>
                                        <th className="text-center px-2 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Managers</th>
                                        <th className="text-right pl-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[140px]">Registration</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {facultyProgress.map((f) => (
                                        <tr key={f.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="py-2.5 pr-4">
                                                <div className="flex items-center gap-2.5">
                                                    {f.logo_url ? (
                                                        <img src={f.logo_url} alt="" className="w-7 h-7 rounded-lg object-contain bg-gray-50 p-0.5" />
                                                    ) : (
                                                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white" style={{ backgroundColor: f.color || '#6366f1' }}>
                                                            {f.short_name?.charAt(0)}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-medium text-gray-900 text-sm">{f.short_name}</p>
                                                        <p className="text-xs text-gray-400 hidden sm:block">{f.name}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-center px-2 py-2.5">
                                                <span className={`text-xs font-medium ${f.draft > 0 ? 'text-gray-600' : 'text-gray-300'}`}>{f.draft}</span>
                                            </td>
                                            <td className="text-center px-2 py-2.5">
                                                <span className={`text-xs font-medium ${f.submitted > 0 ? 'text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded-full' : 'text-gray-300'}`}>
                                                    {f.submitted}
                                                </span>
                                            </td>
                                            <td className="text-center px-2 py-2.5">
                                                <span className={`text-xs font-medium ${f.approved > 0 ? 'text-green-600' : 'text-gray-300'}`}>{f.approved}</span>
                                            </td>
                                            <td className="text-center px-2 py-2.5">
                                                <span className={`text-xs font-medium ${f.rejected > 0 ? 'text-red-600' : 'text-gray-300'}`}>{f.rejected}</span>
                                            </td>
                                            <td className="text-center px-2 py-2.5 font-medium text-gray-700 text-xs">{f.athletes}</td>
                                            <td className="text-center px-2 py-2.5 font-medium text-gray-700 text-xs">{f.officials}</td>
                                            <td className="text-right pl-4 py-2.5">
                                                <div className="flex items-center gap-2 justify-end">
                                                    <div className="flex-1 max-w-[80px] h-2 bg-gray-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full transition-all ${
                                                                f.completion_percent >= 100 ? 'bg-green-500' :
                                                                f.completion_percent >= 50 ? 'bg-primary-500' :
                                                                f.completion_percent > 0 ? 'bg-yellow-400' : 'bg-gray-200'
                                                            }`}
                                                            style={{ width: `${Math.min(f.completion_percent, 100)}%` }}
                                                        />
                                                    </div>
                                                    <span className={`text-xs font-semibold min-w-[52px] text-right ${
                                                        f.completion_percent >= 100 ? 'text-green-600' :
                                                        f.completion_percent > 0 ? 'text-gray-700' : 'text-gray-300'
                                                    }`}>
                                                        {f.approved > 0 ? `${f.completed}/${f.approved}` : '—'}
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ─── Sport Overview ──────────────────────── */}
                {sportOverview?.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <SectionHeader
                            icon="fi fi-rr-basketball"
                            title="Sports Summary"
                            subtitle="Faculty participation & registration per sport"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {sportOverview.map((s) => (
                                <div key={s.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-2.5 mb-3">
                                        <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center shrink-0">
                                            {s.icon ? <i className={`${s.icon} text-primary-600`} /> : <i className="fi fi-rr-basketball text-primary-600" />}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-gray-900 truncate">{s.name}</p>
                                            <p className="text-xs text-gray-400 capitalize">{s.category}{s.venue ? ` · ${s.venue}` : ''}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 text-center mb-3">
                                        <div className="bg-blue-50 rounded-lg py-1.5 px-1">
                                            <p className="text-xs text-blue-400">Faculties</p>
                                            <p className="text-sm font-bold text-blue-700">{s.faculties_approved}</p>
                                        </div>
                                        <div className="bg-green-50 rounded-lg py-1.5 px-1">
                                            <p className="text-xs text-green-400">Athletes</p>
                                            <p className="text-sm font-bold text-green-700">{s.athletes}</p>
                                        </div>
                                        <div className="bg-purple-50 rounded-lg py-1.5 px-1">
                                            <p className="text-xs text-purple-400">Managers</p>
                                            <p className="text-sm font-bold text-purple-700">{s.officials}</p>
                                        </div>
                                    </div>
                                    {s.total_quota > 0 && (
                                        <div>
                                            <div className="flex items-center justify-between text-xs mb-1">
                                                <span className="text-gray-400">Capacity</span>
                                                <span className="font-medium text-gray-600">{s.total_registered}/{s.total_quota}</span>
                                            </div>
                                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all ${
                                                        s.fill_percent >= 100 ? 'bg-green-500' :
                                                        s.fill_percent >= 50 ? 'bg-primary-500' : 'bg-yellow-400'
                                                    }`}
                                                    style={{ width: `${Math.min(s.fill_percent, 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                    {s.faculties_pending > 0 && (
                                        <p className="text-xs text-yellow-600 mt-2">
                                            <i className="fi fi-rr-time-forward text-[10px] mr-0.5" />
                                            {s.faculties_pending} awaiting approval
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ─── Medal Tally & Match Overview ────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Medal Tally Leaderboard */}
                    {medalTally?.length > 0 && (
                        <div className="bg-white rounded-xl border border-gray-100 p-5">
                            <SectionHeader
                                icon="fi fi-rr-trophy"
                                title="Medal Tally"
                                subtitle="Current standings"
                                action={
                                    <Link href={route('medals.index')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                                        View Full →
                                    </Link>
                                }
                            />
                            <div className="overflow-x-auto -mx-5 px-5">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-100">
                                            <th className="text-left py-2 pr-2 text-xs font-semibold text-gray-500">#</th>
                                            <th className="text-left py-2 text-xs font-semibold text-gray-500">Faculty</th>
                                            <th className="text-center px-2 py-2 text-xs">🥇</th>
                                            <th className="text-center px-2 py-2 text-xs">🥈</th>
                                            <th className="text-center px-2 py-2 text-xs">🥉</th>
                                            <th className="text-center px-2 py-2 text-xs font-semibold text-gray-500">Pts</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {medalTally.slice(0, 7).map((t, idx) => (
                                            <tr key={t.faculty_id} className={`${idx < 3 ? 'bg-yellow-50/30' : ''}`}>
                                                <td className="py-2 pr-2 text-xs font-bold text-gray-400">{idx + 1}</td>
                                                <td className="py-2">
                                                    <div className="flex items-center gap-2">
                                                        {t.faculty_logo_url ? (
                                                            <img src={t.faculty_logo_url} alt="" className="w-6 h-6 rounded object-contain" />
                                                        ) : (
                                                            <div className="w-6 h-6 rounded flex items-center justify-center text-[9px] font-bold text-white" style={{ backgroundColor: t.faculty_color || '#6366f1' }}>
                                                                {t.faculty_short_name?.charAt(0)}
                                                            </div>
                                                        )}
                                                        <span className="text-sm font-medium text-gray-900">{t.faculty_short_name}</span>
                                                    </div>
                                                </td>
                                                <td className="text-center px-2 py-2 font-bold text-yellow-600 text-sm">{t.gold || '-'}</td>
                                                <td className="text-center px-2 py-2 font-bold text-gray-400 text-sm">{t.silver || '-'}</td>
                                                <td className="text-center px-2 py-2 font-bold text-orange-400 text-sm">{t.bronze || '-'}</td>
                                                <td className="text-center px-2 py-2 font-bold text-primary-600 text-sm">{t.total_points}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Match Overview */}
                    {matchOverview?.total > 0 && (
                        <div className="bg-white rounded-xl border border-gray-100 p-5">
                            <SectionHeader
                                icon="fi fi-rr-whistle"
                                title="Match Overview"
                                subtitle={`${matchOverview.total} total matches`}
                                action={
                                    <Link href={route('matches.index')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                                        View All →
                                    </Link>
                                }
                            />
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-green-50 rounded-lg p-4 text-center">
                                    <p className="text-3xl font-bold text-green-600">{matchOverview.completed}</p>
                                    <p className="text-xs text-green-600/70 mt-1">Completed</p>
                                </div>
                                <div className="bg-blue-50 rounded-lg p-4 text-center">
                                    <p className="text-3xl font-bold text-blue-600">{matchOverview.scheduled}</p>
                                    <p className="text-xs text-blue-600/70 mt-1">Scheduled</p>
                                </div>
                            </div>
                            {matchOverview.live > 0 && (
                                <div className="bg-red-50 rounded-lg p-3 text-center mb-4">
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                                        <p className="text-sm font-bold text-red-600">{matchOverview.live} LIVE NOW</p>
                                    </div>
                                </div>
                            )}
                            {/* Progress bar */}
                            <div>
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                    <span className="text-gray-500">Completion Progress</span>
                                    <span className="font-bold text-gray-700">
                                        {matchOverview.total > 0 ? Math.round((matchOverview.completed / matchOverview.total) * 100) : 0}%
                                    </span>
                                </div>
                                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-green-500 rounded-full transition-all"
                                        style={{ width: `${matchOverview.total > 0 ? (matchOverview.completed / matchOverview.total) * 100 : 0}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ─── User Stat Cards ─────────────────────── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon="fi fi-rr-users"
                        iconBg="bg-primary-500"
                        label="Total Users"
                        value={stats?.total ?? 0}
                        sub={`${stats?.active ?? 0} active, ${stats?.suspended ?? 0} suspended`}
                    />
                    <StatCard
                        icon="fi fi-rr-user-add"
                        iconBg="bg-green-500"
                        label="New Users"
                        value={stats?.newToday ?? 0}
                        sub={`This week: ${stats?.newThisWeek ?? 0} · This month: ${stats?.newThisMonth ?? 0}`}
                        trend={stats?.newToday ?? 0}
                    />
                    <StatCard
                        icon="fi fi-rr-shield-check"
                        iconBg="bg-purple-500"
                        label="Roles"
                        value={stats?.roles?.length ?? 0}
                        sub={stats?.roles?.map(r => r.name).join(', ')}
                    />
                    <StatCard
                        icon="fi fi-rr-trash"
                        iconBg="bg-red-400"
                        label="Deleted"
                        value={stats?.trashed ?? 0}
                        sub="Can be restored"
                    />
                </div>

                {/* ─── Charts Row ─────────────────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2 min-w-0">
                        <ActivityChartWidget data={activityChart} />
                    </div>
                    <div className="min-w-0">
                        <ActionBreakdown data={activityChart?.byAction} />
                    </div>
                </div>

                {/* ─── Middle Row: Logins + Activity Feed ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <RecentLoginsWidget logins={recentLogins} />
                    <ActivityFeed activities={recentActivities} />
                </div>

                {/* ─── Bottom Row: Health + Users + Quick ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <SystemHealthWidget health={systemHealth} />
                    <div className="space-y-4">
                        <TopUsersWidget users={topUsers} />
                        <RoleDistribution roles={stats?.roles} />
                    </div>
                    <QuickActions permissions={permissions} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
