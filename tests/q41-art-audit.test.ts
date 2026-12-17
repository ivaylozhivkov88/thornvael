import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Q41 art audit extension: the 608 hero voice clips under
 * public/audio/voices/hero/** are wired through index.json +
 * src/herovoice.ts (`audio/voices/hero/index.json`, then
 * `playDialogueVoice('hero/<id>')`). A naive path scan flags them as
 * unreferenced; this guard pins both directions so a hero clip can neither
 * exist off-index nor be indexed without a file.
 */

const ROOT = resolve(__dirname, '..');
const HERO_DIR = resolve(ROOT, 'public/audio/voices/hero');

function walkM4a(dir: string, base = ''): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walkM4a(resolve(dir, e.name), rel));
    else if (e.name.endsWith('.m4a')) out.push(rel.replace(/\.m4a$/, ''));
  }
  return out;
}

function collectStrings(v: unknown, out: Set<string>): void {
  if (typeof v === 'string') out.add(v.replace(/\.m4a$/, ''));
  else if (Array.isArray(v)) for (const x of v) collectStrings(x, out);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) collectStrings(x, out);
}

describe('Q41: hero voice clips are index-complete', () => {
  it('every hero voice file is listed in index.json and vice versa', () => {
    const index = JSON.parse(readFileSync(resolve(HERO_DIR, 'index.json'), 'utf8')) as unknown;
    const listed = new Set<string>();
    collectStrings(index, listed);
    const files = walkM4a(HERO_DIR);
    const failures: string[] = [];
    for (const f of files) {
      if (!listed.has(f) && !listed.has(`hero/${f}`)) failures.push(`${f}: file not in index.json`);
    }
    for (const id of listed) {
      const rel = id.startsWith('hero/') ? id.slice(5) : id;
      if (!existsSync(resolve(HERO_DIR, `${rel}.m4a`))) failures.push(`${id}: indexed but no file`);
    }
    expect(failures).toEqual([]);
    expect(files.length).toBeGreaterThan(500);
  });

  it('herovoice loader consumes the index (source pin)', () => {
    const src = readFileSync(resolve(ROOT, 'src/herovoice.ts'), 'utf8');
    expect(src).toContain('audio/voices/hero/index.json');
  });
});
