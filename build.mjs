import { cp, rm } from 'node:fs/promises';
import { build } from 'esbuild';

// Only the static portfolio and the existing analytics client are deployed.
await rm('dist', { recursive: true, force: true });
await cp('site', 'dist', { recursive: true });
await build({
  entryPoints: ['analytics.js'],
  outfile: 'dist/analytics.js',
  bundle: true,
  minify: true,
  platform: 'browser'
});
