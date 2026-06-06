import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import ThemeProvider from './Components/ThemeProvider';
import { ToastProvider } from './Components/Toast';
import PageTransition from './Components/PageTransition';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ).then((module) => {
            const page = module.default;
            // Wrap every page with ThemeProvider as a persistent layout
            if (!page.layout) {
                page.layout = (page) => <ThemeProvider><ToastProvider><PageTransition />{page}</ToastProvider></ThemeProvider>;
            } else {
                const originalLayout = page.layout;
                page.layout = (page) => (
                    <ThemeProvider>
                        <ToastProvider>
                            <PageTransition />
                            {typeof originalLayout === 'function' ? originalLayout(page) : page}
                        </ToastProvider>
                    </ThemeProvider>
                );
            }
            return module;
        }),
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(<App {...props} />);
    },
    progress: false,
});
