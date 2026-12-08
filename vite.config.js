import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
            '/video-files': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
            '/results': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
        },
    },
});
