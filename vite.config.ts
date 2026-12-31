import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// The only place the deployed path is set. Override with SITE_BASE=/other/ at build time.
const base = process.env.SITE_BASE ?? '/thornvael/';

export default defineConfig({
  base,
  build: {
    target: 'safari16',
    rolldownOptions: {
      input: { main: 'index.html', editor: 'editor.html', wiki: 'wiki.html', iso: 'iso.html', isoZone: 'iso-zone.html' },
      output: {
        strictExecutionOrder: true,
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            {
              name: 'vendor-pixi',
              test: /node_modules[\\/](pixi\.js|@pixi)[\\/]/,
              maxSize: 900_000,
              priority: 20,
            },
            {
              name: 'vendor-preact',
              test: /node_modules[\\/]preact[\\/]/,
              priority: 20,
            },
            {
              name: 'ui-panels',
              test: /[\\/]src[\\/](townui|pausemenu|spellbookui|debugpanel|automap|gamepad|townicons|settings-panel|mobile-controls-help)\.ts$|[\\/]src[\\/]ui-extra[\\/]/,
              maxSize: 350_000,
              priority: 15,
            },
            {
              name: 'world-act2',
              test: /[\\/]src[\\/]worlds[\\/]act2-world/,
              priority: 10,
            },
            {
              name: 'world-act3',
              test: /[\\/]src[\\/]worlds[\\/]act3-world/,
              priority: 10,
            },
            {
              name: 'world-act4',
              test: /[\\/]src[\\/]worlds[\\/]act4-world/,
              priority: 10,
            },
            {
              name: 'missions-act1',
              test: /[\\/]src[\\/]missions[\\/].*(m0[5-9]-|m1[01]-|blood-at-the-ford|thornwick-market|whispers-in-the-fen|nightfall-at-ravenwatch|the-sunken-sanctum|kids-paradise-opening|weeping-ossuary|map1-border-fords)/,
              priority: 10,
            },
            {
              name: 'missions-skirmish',
              test: /[\\/]src[\\/]missions[\\/]/,
              priority: 5,
            },
          ],
        },
      },
    },
  },
  plugins: [
    VitePWA({
      registerType: 'prompt',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectManifest: {
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        globPatterns: [
          '**/*.{js,css,html,svg}',
          'chapter1-manifest.json',
          'data/*.json',
          'terrain/*.{png,json}',
          'icons/*.png',
          'uiskin/*',
          'townart/portraits/npc-warden-hale.jpg',
          'townart/portraits/merc-*.jpg',
        ],
        globIgnores: [
          // Audio is never precached: iOS refuses byte-range media from Cache Storage and
          // every track would bloat the install. Tracks stream from the network (sw.ts).
          'audio/**',
          'editor.html',
          'wiki.html',
          'iso.html',
          'iso-zone.html',
          'assets/editor*',
          'assets/wiki*',
          'assets/iso*',
          'assets/world-act2*',
          'assets/world-act3*',
          'assets/world-act4*',
          'assets/missions-skirmish*',
          'sprites/**',
          'itemicons/**',
          'townart/*',
          'townart/portrait-*.png',
          'townart/doll/**',
          'townart/mon/**',
          'townart/portraits/npc-!(warden-hale).jpg',
          'wiki/**',
        ],
      },
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Thornvael',
        short_name: 'Thornvael',
        description: 'A dark-fantasy real-time squad RPG for the browser.',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#14100c',
        theme_color: '#14100c',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'], setupFiles: ['tests/setup.ts'] },
});
