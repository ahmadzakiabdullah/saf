import { useState, useEffect, useCallback } from 'react';
import { router } from '@inertiajs/react';

/**
 * PageTransition — Inertia page transition loading bar.
 *
 * Shows a slim progress bar at top of page during Inertia navigation.
 * Similar to NProgress but lightweight and theme-aware.
 */
export default function PageTransition() {
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        let interval = null;

        const startLoading = () => {
            setLoading(true);
            setProgress(0);

            // Simulate progress increments
            interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 90) {
                        clearInterval(interval);
                        return 90;
                    }
                    // Slow down as we approach 90
                    const increment = Math.max(1, (90 - prev) * 0.1);
                    return Math.min(prev + increment, 90);
                });
            }, 100);
        };

        const finishLoading = () => {
            if (interval) clearInterval(interval);
            setProgress(100);
            setTimeout(() => {
                setLoading(false);
                setProgress(0);
            }, 200);
        };

        router.on('start', startLoading);
        router.on('finish', finishLoading);

        return () => {
            router.on('start', () => {});
            router.on('finish', () => {});
            if (interval) clearInterval(interval);
        };
    }, []);

    if (!loading && progress === 0) return null;

    return (
        <div className="fixed top-0 inset-x-0 z-[99999] h-0.5">
            <div
                className="h-full bg-primary-500 transition-all duration-200 ease-out shadow-[0_0_6px_rgb(var(--color-primary-500))]"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}
