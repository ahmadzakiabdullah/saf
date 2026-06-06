import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';

/**
 * SidebarMenu — menu item with optional sub-items (secondary sidebar).
 *
 * Props:
 *  - label: string
 *  - icon: string (Flaticon class) or JSX
 *  - href: string (if no children, acts as a direct link)
 *  - active: boolean
 *  - collapsed: boolean
 *  - items: array of { label, href, active }
 */
export default function SidebarMenu({ label, icon, href, active = false, collapsed = false, items = [], ...props }) {
    const hasChildren = items.length > 0;

    // Auto-open if any child is active
    const anyChildActive = items.some((item) => item.active);
    const [open, setOpen] = useState(anyChildActive);

    useEffect(() => {
        if (anyChildActive) setOpen(true);
    }, [anyChildActive]);

    // If no sub-items, render as a simple link
    if (!hasChildren) {
        return (
            <Link
                href={href}
                {...props}
                title={collapsed ? label : undefined}
                className={
                    'flex items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                    (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                    ' ' +
                    (active
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                }
            >
                {icon && (
                    typeof icon === 'string'
                        ? <i className={icon + ' text-base shrink-0'} />
                        : <span className="h-5 w-5 shrink-0">{icon}</span>
                )}
                {!collapsed && <span className="truncate">{label}</span>}
            </Link>
        );
    }

    // With sub-items — collapsible group
    const isGroupActive = active || anyChildActive;

    return (
        <div>
            <button
                type="button"
                onClick={() => {
                    if (collapsed) return; // Don't toggle when collapsed, tooltip handles it
                    setOpen(!open);
                }}
                title={collapsed ? label : undefined}
                className={
                    'flex w-full items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                    (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                    ' ' +
                    (isGroupActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900')
                }
            >
                {icon && (
                    typeof icon === 'string'
                        ? <i className={icon + ' text-base shrink-0'} />
                        : <span className="h-5 w-5 shrink-0">{icon}</span>
                )}
                {!collapsed && (
                    <>
                        <span className="flex-1 truncate text-left">{label}</span>
                        <i
                            className={
                                'fi fi-rr-angle-small-down text-xs transition-transform duration-200 ' +
                                (open ? 'rotate-180' : '')
                            }
                        />
                    </>
                )}
            </button>

            {/* Sub-menu items */}
            {!collapsed && (
                <div
                    className={
                        'overflow-hidden transition-all duration-200 ease-in-out ' +
                        (open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0')
                    }
                >
                    <div className="ml-4 mt-1 space-y-1 border-l border-gray-200 pl-3">
                        {items.map((item, index) => (
                            <Link
                                key={index}
                                href={item.href}
                                className={
                                    'flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors duration-150 ' +
                                    (item.active
                                        ? 'font-medium text-primary-700'
                                        : 'text-gray-500 hover:text-gray-900')
                                }
                            >
                                {item.icon && (
                                    typeof item.icon === 'string'
                                        ? <i className={item.icon + ' text-xs shrink-0'} />
                                        : <span className="h-4 w-4 shrink-0">{item.icon}</span>
                                )}
                                <span className="truncate">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Collapsed state: show sub-items in a floating tooltip/popover */}
            {collapsed && (
                <div className="group relative">
                    {/* Invisible hover trigger positioned over the button */}
                    <div className="absolute -top-10 left-0 z-50 hidden h-10 w-full group-hover:block" />
                    <div className="pointer-events-none absolute left-full top-0 z-50 -mt-10 ml-2 hidden min-w-48 rounded-lg bg-white py-2 shadow-lg ring-1 ring-gray-200 group-hover:pointer-events-auto group-hover:block">
                        <p className="px-3 py-1 text-xs font-semibold text-gray-400">{label}</p>
                        {items.map((item, index) => (
                            <Link
                                key={index}
                                href={item.href}
                                className={
                                    'flex items-center gap-2 px-3 py-1.5 text-sm transition-colors duration-150 ' +
                                    (item.active
                                        ? 'font-medium text-primary-700'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900')
                                }
                            >
                                {item.icon && (
                                    typeof item.icon === 'string'
                                        ? <i className={item.icon + ' text-xs shrink-0'} />
                                        : <span className="h-4 w-4 shrink-0">{item.icon}</span>
                                )}
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
