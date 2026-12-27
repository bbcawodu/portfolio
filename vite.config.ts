import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type PluginOption } from 'vite';

import { stampVersionManifest } from '@build-once-spa/deploy-cli';
import { buildOnceSpaVitePlugin } from '@build-once-spa/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');

function resolveVitePlugins(): PluginOption[] {
  const spaPlugin: unknown = buildOnceSpaVitePlugin();
  const isPlugin = (p: unknown): p is PluginOption => typeof p === 'object' && p !== null;
  return isPlugin(spaPlugin) ? [spaPlugin] : [];
}

export default defineConfig({
  plugins: [
    ...resolveVitePlugins(),
    {
      name: 'platform-agnostic-portfolio-bundle',
      async closeBundle() {
        await stampVersionManifest(DIST_DIR, {
          commitSha:
            process.env['BUILD_COMMIT_SHA'] ||
            process.env['CI_COMMIT_SHA'] ||
            process.env['GITHUB_SHA'] ||
            'local-dev-sha',
          ref:
            process.env['BUILD_REF'] ||
            process.env['CI_COMMIT_REF_NAME'] ||
            process.env['GITHUB_REF_NAME'] ||
            'main',
          appName: 'bradley-awodu-portfolio',
        });
      },
    },
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/portfolio.[hash].js',
        chunkFileNames: 'assets/[name].[hash].js',
        assetFileNames: 'assets/[name].[hash][extname]',
      },
    },
  },
});
