import { Link } from '@inertiajs/react';

/**
 * SecondarySidebar — Duralux-style secondary panel beside primary sidebar.
 *
 * Desktop (lg+): positioned right of primary sidebar, pushes main content.
 * Mobile (<lg): overlay from left with backdrop + close button.
 *
 * Props:
 *  - open: boolean
 *  - onClose: function
 *  - title: string
 *  - primaryWidth: number (px) — current primary sidebar width for desktop positioning
 *  - items: array of { label, href, icon?, active? }
 */
export default function SecondarySidebar({ open, onClose, title, primaryWidth = 256, items = [] }) {
    return (
        <>
            {/* Mobile backdrop */}
            <div
                className={
                    'fixed inset-0 z-40 bg-gray-900/50 transition-opacity duration-300 lg:hidden ' +
                    (open ? 'opacity-100' : 'opacity-0 pointer-events-none')
                }
                onClick={onClose}
            />

            {/* Mobile panel — overlay from left */}
            <aside
                className={
                    'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white shadow-xl transition-transform duration-300 ease-in-out lg:hidden ' +
                    (open ? 'translate-x-0' : '-translate-x-full')
                }
            >
                {/* Mobile header */}
                <div className="flex h-16 items-center justify-between border-b border-gray-200 px-5">
                    <h3 className="text-base font-semibold text-gray-800">{title}</h3>
                    <button
                        onClick={onClose}
                        className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Mobile items */}
                <nav className="flex-1 overflow-y-auto px-3 py-4">
                    <div className="space-y-0.5">
                        {items.map((item, index) => (
                            <Link
                                key={index}
                                href={item.href}
                                className={
                                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ' +
                                    (item.active
                                        ? 'bg-primary-600 text-white shadow-sm'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                                }
                            >
                                {item.icon && (
                                    typeof item.icon === 'string'
                                        ? <i className={item.icon + ' text-base shrink-0'} />
                                        : <span className="h-5 w-5 shrink-0">{item.icon}</span>
                                )}
                                <span className="truncate">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </aside>

            {/* Desktop panel — positioned beside primary sidebar */}
            <aside
                className={
                    'fixed inset-y-0 z-40 hidden w-56 flex-col border-r border-gray-200 bg-gray-50/80 backdrop-blur-sm transition-all duration-300 ease-in-out lg:flex ' +
                    (open
                        ? 'translate-x-0 opacity-100'
                        : '-translate-x-full opacity-0 pointer-events-none')
                }
                style={{ left: primaryWidth + 'px' }}
            >
                {/* Desktop header */}
                <div className="flex h-16 items-center border-b border-gray-200 px-5">
                    <h3 className="text-base font-semibold text-gray-800">{title}</h3>
                </div>

                {/* Desktop items */}
                <nav className="flex-1 overflow-y-auto px-3 py-4">
                    <div className="space-y-0.5">
                        {items.map((item, index) => (
                            <Link
                                key={index}
                                href={item.href}
                                className={
                                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors duration-150 ' +
                                    (item.active
                                        ? 'bg-primary-600 text-white shadow-sm'
                                        : 'text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm')
                                }
                            >
                                {item.icon && (
                                    typeof item.icon === 'string'
                                        ? <i className={item.icon + ' text-sm shrink-0'} />
                                        : <span className="h-4 w-4 shrink-0">{item.icon}</span>
                                )}
                                <span className="truncate">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </aside>
        </>
    );
}
