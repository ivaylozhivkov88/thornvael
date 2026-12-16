import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const sw = readFileSync(resolve(__dirname, '..', 'src', 'sw.ts'), 'utf8');
const gate = readFileSync(resolve(__dirname, '..', 'src', 'updategate.ts'), 'utf8');

describe('service worker contract (Q10 phase 10.2)', () => {
  it('takes over immediately and tells open pages about the swap', () => {
    expect(sw).toMatch(/install', \(\) => \{\s*void self\.skipWaiting\(\)/);
    expect(sw).toContain("e.data.type === 'SKIP_WAITING'");
    expect(sw).toContain("type: 'THORNVAEL_UPDATED'");
    expect(sw).toContain('await self.clients.claim()');
    expect(gate).toContain('THORNVAEL_UPDATED');
  });

  it('uses network-first navigation with a precached shell fallback for offline play', () => {
    expect(sw).toContain("createHandlerBoundToURL('index.html')");
    expect(sw).toContain("fetch(context.request, { cache: 'no-cache' })");
    expect(sw).toContain('return shellPage(context)');
    // The editor and wiki are separate pages and must not be answered with the game shell.
    expect(sw).toContain('denylist: [/editor\\.html$/, /wiki\\.html$/]');
  });

  it('caches media and sprites lazily with offline 503 responses on cache misses', () => {
    expect(sw).toContain("cacheName: 'thornvael-media-v1'");
    expect(sw).toContain("cacheName: 'thornvael-sprites-v1'");
    expect(sw).toMatch(/\.\(\?:jpg\|jpeg\|webp\)\$/i);
    expect(sw).toContain('/townart/');
    expect(sw).toContain('/itemicons/');
    expect(sw).toContain('/sprites/');
    const offline = sw.match(/handlerDidError[^}]*status: 503/g) ?? [];
    expect(offline.length).toBeGreaterThanOrEqual(2);
    expect(sw).toContain('cleanupOutdatedCaches()');
  });
});
