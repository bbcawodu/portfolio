import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type PluginOption } from 'vite';

import { stampVersionManifest } from '@build-once-spa/deploy-cli';
import { buildOnceSpaVitePlugin } from '@build-once-spa/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');

function rewriteStaticAssetTagsToRuntimeLoader(html: string): string {
  const rewrittenJs = html.replace(
    /<script\b([^>]*?)\btype=["']module["']([^>]*?)\bsrc=["'](\.?\/?assets\/[^"']+\.js)["']([^>]*)><\/script>/gi,
    (_m, _a, _b, assetPath: string) => {
      const rel = assetPath.replace(/^\.?\//, '');
      return `<script>(function(){var s=document.createElement('script');s.type='module';s.src=window.__BUILD_ONCE_RESOLVE_ASSET__(${JSON.stringify(rel)});document.head.appendChild(s);})();</script>`;
    },
  );

  return rewrittenJs.replace(
    /<link\b([^>]*?)\brel=["']stylesheet["']([^>]*?)\bhref=["'](\.?\/?assets\/[^"']+\.css)["']([^>]*)>/gi,
    (_m, _a, _b, assetPath: string) => {
      const rel = assetPath.replace(/^\.?\//, '');
      return `<script>(function(){var l=document.createElement('link');l.rel='stylesheet';l.href=window.__BUILD_ONCE_RESOLVE_ASSET__(${JSON.stringify(rel)});document.head.appendChild(l);})();</script>`;
    },
  );
}

export default defineConfig({
  plugins: [
    buildOnceSpaVitePlugin() as PluginOption,
    {
      name: 'platform-agnostic-portfolio-bundle',
      transformIndexHtml(html: string) {
        return rewriteStaticAssetTagsToRuntimeLoader(html);
      },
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
