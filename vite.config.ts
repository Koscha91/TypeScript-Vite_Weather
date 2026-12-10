import {defineConfig} from 'vite';

// https://vite.dev/config/
export default defineConfig({
    // Pfad für GitHub Pages: https://koscha91.github.io/TypeScript-Vite_Weather/
    base: '/TypeScript-Vite_Weather/',
    devtools: {
        // Remove this `apply` property to enable devtools for build as well
        apply: 'serve',
    },
    css: {
        preprocessorOptions: {
            scss: {
                silenceDeprecations: [
                    'import',
                    'if-function',
                    'color-functions',
                    'global-builtin',
                ],
            },
        },
    },
});
