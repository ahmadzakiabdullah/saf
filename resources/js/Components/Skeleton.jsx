/**
 * Skeleton — Loading placeholder components.
 *
 * Usage:
 *   <Skeleton className="h-4 w-32" />                 — line
 *   <Skeleton circle className="h-10 w-10" />          — avatar
 *   <Skeleton.Card />                                   — card placeholder
 *   <Skeleton.Table rows={5} cols={4} />                — table placeholder
 *   <Skeleton.List count={3} />                         — list items
 */

export default function Skeleton({ className = '', circle = false }) {
    return (
        <div
            className={
                'animate-pulse bg-gray-200 ' +
                (circle ? 'rounded-full' : 'rounded-lg') +
                ' ' +
                className
            }
        />
    );
}

Skeleton.Card = function SkeletonCard({ className = '' }) {
    return (
        <div className={`overflow-hidden rounded-xl border border-gray-100 bg-white p-5 shadow-sm ${className}`}>
            <div className="flex items-center gap-3 mb-4">
                <Skeleton circle className="h-10 w-10" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                </div>
            </div>
            <div className="space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-4/6" />
            </div>
        </div>
    );
};

Skeleton.Table = function SkeletonTable({ rows = 5, cols = 4, className = '' }) {
    return (
        <div className={`overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm ${className}`}>
            {/* Header */}
            <div className="border-b border-gray-100 px-5 py-3 flex gap-4">
                {Array.from({ length: cols }).map((_, i) => (
                    <Skeleton key={`h-${i}`} className="h-3.5 flex-1" />
                ))}
            </div>
            {/* Rows */}
            {Array.from({ length: rows }).map((_, r) => (
                <div key={r} className="border-b border-gray-50 px-5 py-3 flex items-center gap-4">
                    {Array.from({ length: cols }).map((_, c) => (
                        <Skeleton
                            key={`${r}-${c}`}
                            className={`h-3 flex-1 ${c === 0 ? 'w-1/4' : ''}`}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
};

Skeleton.List = function SkeletonList({ count = 3, className = '' }) {
    return (
        <div className={`space-y-3 ${className}`}>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                    <Skeleton circle className="h-10 w-10 shrink-0" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-3.5 w-2/5" />
                        <Skeleton className="h-3 w-3/5" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                </div>
            ))}
        </div>
    );
};

Skeleton.Stats = function SkeletonStats({ count = 4, className = '' }) {
    return (
        <div className={`grid grid-cols-2 sm:grid-cols-${count} gap-4 ${className}`}>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <Skeleton circle className="h-9 w-9" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-5 w-12" />
                            <Skeleton className="h-2.5 w-16" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
