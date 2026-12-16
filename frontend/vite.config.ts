import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { appManifest } from '@activitypods/app-manifest/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', '');

  const manifest = JSON.parse(readFileSync(new URL('app-manifest.json', import.meta.url), 'utf8'));
  process.env.VITE_APP_NAME = manifest.name;

  return {
    envDir: '..',
    // The client ID is served by the agent, so it must use its URL
    plugins: [react(), appManifest({ origin: env.PUBLIC_URL || 'http://localhost:4000' })],
    resolve: {
      // Without this, a linked package resolves react/antd/etc. from its own node_modules, duplicating them in the bundle
      dedupe: [
        'react',
        'react-dom',
        'antd',
        '@ant-design/icons',
        '@refinedev/core',
        '@refinedev/react-router',
        'react-router'
      ]
    },
    server: {
      port: Number(env.VITE_PORT || 5173),
      strictPort: true
    }
  };
});
