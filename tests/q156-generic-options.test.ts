import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Q156: dialogue options must be actions (verb + consequence), not bare
 * generic labels. Scans world/mission map JSONs for option-like string
 * fields whose whole value is a generic label. Briefing pager chrome
 * (Next/Continue/Begin the mission in strings.ts) is UI navigation,
 * not a dialogue option, and is out of scope here.
 */
const GENERIC = new Set([
  'continue', 'next', 'yes', 'no', 'leave', 'goodbye', 'farewell',
  'ok', 'okay', 'thanks', 'thank you', 'back', 'return', 'never mind',
]);
const OPTION_KEYS = new Set(['text', 'label', 'choice', 'response', 'option', 'title']);

function jsonFiles(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = resolve(dir, e.name);
    if (e.isDirectory()) out.push(...jsonFiles(p));
    else if (e.name.endsWith('.json')) out.push(p);
  }
  return out;
}

function collect(node: unknown, path: string, hits: string[]): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach((v, i) => collect(v, `${path}[${i}]`, hits));
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    if (OPTION_KEYS.has(k) && typeof v === 'string') {
      const t = v.trim().toLowerCase();
      if (GENERIC.has(t)) hits.push(`${path}.${k} = ${JSON.stringify(v)}`);
    }
    collect(v, `${path}.${k}`, hits);
  }
}

describe('Q156: no bare generic dialogue options in world/mission maps', () => {
  it('every dialogue option is a specific action line', () => {
    const files = [
      ...jsonFiles(resolve(__dirname, '../src/worlds')),
      ...jsonFiles(resolve(__dirname, '../src/missions')),
    ];
    expect(files.length).toBeGreaterThan(0);
    const hits: string[] = [];
    for (const f of files) {
      try {
        collect(JSON.parse(readFileSync(f, 'utf8')), f.split(/[\\/]/).pop() ?? f, hits);
      } catch {
        // non-JSON or unreadable entries are not dialogue data
      }
    }
    expect(hits).toEqual([]);
  });
});
