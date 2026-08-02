import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { SITE_CONFIG } from './site.config.ts';

function deploymentBase(): string {
  if (process.env.VITE_BASE_PATH) {
    const value = process.env.VITE_BASE_PATH;
    return value.endsWith('/') ? value : `${value}/`;
  }

  if (process.env.GITHUB_ACTIONS) {
    const repository = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? SITE_CONFIG.repositoryName;
    return `/${repository}/`;
  }

  return '/';
}

export default defineConfig({
  base: deploymentBase(),
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: true,
  },
});
