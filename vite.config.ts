import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type PluginOption } from 'vite';

import { stampVersionManifest } from '@build-once-spa/deploy-cli';
import { buildOnceSpaVitePlugin } from '@build-once-spa/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');

export default defineConfig({
  plugins: [
    buildOnceSpaVitePlugin() as PluginOption,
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
