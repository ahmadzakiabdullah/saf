import { useState, useEffect, useCallback, createContext, useContext } from 'react';

/**
 * Toast Notification System
 *
 * Usage:
 *   const { toast } = useToast();
 *   toast.success('Saved!');
 *   toast.error('Failed to save');
 *   toast.warning('Check your input');
 *   toast.info('New update available');
 *
 * Or in layout, auto-consume Inertia flash messages.
 */

const ToastContext = createContext(null);

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
}

let toastIdCounter = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((type, message, duration = 4000) => {
        const id = ++toastIdCounter;
        setToasts((prev) => [...prev, { id, type, message, removing: false }]);

        if (duration > 0) {
            setTimeout(() => removeToast(id), duration);
        }

        return id;
    }, []);

    const removeToast = useCallback((id) => {
        // Start exit animation
        setToasts((prev) =>
            prev.map((t) => (t.id === id ? { ...t, removing: true } : t))
        );
        // Remove after animation
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 300);
    }, []);

    const toast = {
        success: (msg, dur) => addToast('success', msg, dur),
        error: (msg, dur) => addToast('error', msg, dur ?? 6000),
        warning: (msg, dur) => addToast('warning', msg, dur),
        info: (msg, dur) => addToast('info', msg, dur),
        remove: removeToast,
    };

    return (
        <ToastContext.Provider value={{ toast, addToast, removeToast }}>
            {children}

            {/* Toast Container */}
            <div className="fixed bottom-6 right-6 z-[9998] flex flex-col-reverse gap-2 pointer-events-none max-sm:bottom-20 max-sm:right-4 max-sm:left-4">
                {toasts.map((t) => (
                    <ToastItem key={t.id} toast={t} onClose={() => removeToast(t.id)} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

const TYPE_CONFIG = {
    success: {
        bg: 'bg-emerald-50 border-emerald-200',
        text: 'text-emerald-800',
        icon: 'fi fi-rr-check-circle text-emerald-500',
        bar: 'bg-emerald-500',
    },
    error: {
        bg: 'bg-red-50 border-red-200',
        text: 'text-red-800',
        icon: 'fi fi-rr-cross-circle text-red-500',
        bar: 'bg-red-500',
    },
    warning: {
        bg: 'bg-amber-50 border-amber-200',
        text: 'text-amber-800',
        icon: 'fi fi-rr-exclamation text-amber-500',
        bar: 'bg-amber-500',
    },
    info: {
        bg: 'bg-blue-50 border-blue-200',
        text: 'text-blue-800',
        icon: 'fi fi-rr-info text-blue-500',
        bar: 'bg-blue-500',
    },
};

function ToastItem({ toast, onClose }) {
    const config = TYPE_CONFIG[toast.type] || TYPE_CONFIG.info;

    return (
        <div
            className={
                'pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm min-w-[280px] max-w-sm transition-all duration-300 ' +
                config.bg + ' ' +
                (toast.removing ? 'animate-toast-out' : 'animate-toast-in')
            }
        >
            <i className={`${config.icon} text-base mt-0.5 shrink-0`} />
            <p className={`flex-1 text-sm font-medium ${config.text}`}>{toast.message}</p>
            <button
                onClick={onClose}
                className="shrink-0 rounded-md p-0.5 opacity-50 hover:opacity-100 transition-opacity"
            >
                <i className={`fi fi-rr-cross-small text-sm ${config.text}`} />
            </button>
        </div>
    );
}
