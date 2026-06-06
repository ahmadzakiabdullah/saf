import { Link } from '@inertiajs/react';

export default function SidebarLink({ active = false, icon, collapsed = false, className = '', children, ...props }) {
    return (
        <Link
            {...props}
            title={collapsed ? children : undefined}
            className={
                'flex items-center rounded-lg text-sm font-medium transition-all duration-150 ' +
                (collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2') +
                ' ' +
                (active
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900') +
                ' ' +
                className
            }
        >
            {icon && (
                typeof icon === 'string'
                    ? <i className={icon + ' text-base shrink-0'} />
                    : <span className="h-5 w-5 shrink-0">{icon}</span>
            )}
            {!collapsed && <span className="truncate">{children}</span>}
        </Link>
    );
}
