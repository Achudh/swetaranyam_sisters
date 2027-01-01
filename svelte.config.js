import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({
      runtime: 'nodejs22.x', // explicitly set Node 22 (adapter-vercel 4.x only auto-detects 18/20)
      split: true,
      regions: ['bom1'],
      envPrefixes: ['PUBLIC_']
    }),
    prerender: {
      handleHttpError: 'warn',
      entries: ['*']
    }
  }
};

export default config;
