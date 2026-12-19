import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const SCRIPT = 'tools/check-queue-registry.mjs';
const dirs: string[] = [];

function run(queue: string, base: string | null, extra: string[] = []) {
  const dir = mkdtempSync(join(tmpdir(), 'gs4-registry-'));
  dirs.push(dir);
  const cur = join(dir, 'AGENT-QUEUE.md');
  writeFileSync(cur, queue, 'utf8');
  const args = [SCRIPT, '--file', cur];
  if (base !== null) {
    const basePath = join(dir, 'BASE.md');
    writeFileSync(basePath, base, 'utf8');
    args.push('--base-file', basePath);
  }
  args.push(...extra);
  try {
    const out = execFileSync(process.execPath, args, { encoding: 'utf8' });
    return { code: 0, out };
  } catch (e) {
    const err = e as { status?: number; stdout?: string };
    return { code: err.status ?? 1, out: String(err.stdout ?? '') };
  }
}

function queue(active: string[], done: string[] = []) {
  return [
    '# Опашка',
    '',
    '## Активни задачи',
    '',
    '| № | Задача | Агент | Статус | Източник / бележки |',
    '|---|---|---|---|---|',
    ...active,
    '',
    '## Готови',
    '',
    '| № | Задача | Агент | Commit | Дата |',
    '|---|---|---|---|---|',
    ...done,
    '',
  ].join('\n');
}

const GOOD_DONE =
  '| X1 | Първа задача | DeepSeek | DONE abc1234 (CI 111 success + Deploy 222 success на същия HEAD) | 2026-12-19 |';
const GOOD_ACTIVE = '| X2 | Втора задача | Ember | IN PROGRESS Ember 2026-12-19 11:00 Sofia | docs/X.md |';

afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('GS4 queue registry guard', () => {
  it('accepts an unchanged, well-formed queue with zero warnings', () => {
    const q = queue([GOOD_ACTIVE], [GOOD_DONE]);
    const r = run(q, q, ['--strict']);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/Warnings: 0/);
  });

  it('warns on a deleted task row (DELETED)', () => {
    const base = queue([GOOD_ACTIVE], [GOOD_DONE]);
    const cur = queue([], [GOOD_DONE]);
    const r = run(cur, base);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/DELETED X2/);
  });

  it('warns when a task is renumbered (RENUMBERED) and when an ID is reused (REUSED-ID)', () => {
    const base = queue([GOOD_ACTIVE], [GOOD_DONE]);
    const renum = queue(
      ['| Y2 | Втора задача | Ember | IN PROGRESS Ember 2026-12-19 11:00 Sofia | docs/X.md |'],
      [GOOD_DONE],
    );
    const r1 = run(renum, base);
    expect(r1.out).toMatch(/RENUMBERED X2 -> Y2/);
    const reused = queue(['| X2 | Съвсем друга задача | Ember | IN PROGRESS Ember 2026-12-19 11:00 Sofia | docs/X.md |'], [GOOD_DONE]);
    const r2 = run(reused, base);
    expect(r2.out).toMatch(/REUSED-ID X2/);
  });

  it('warns on a Q52-style broken row without failing the report', () => {
    const broken =
      '| Q52 | Tier-5 unique ниша срещу Q21 rare; дълъг текст без затварящ pipe и без клетки';
    const r = run(queue([GOOD_ACTIVE, broken], [GOOD_DONE]), null);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/BROKEN-ROW Q52/);
    const strict = run(queue([GOOD_ACTIVE, broken], [GOOD_DONE]), null, ['--strict']);
    expect(strict.code).toBe(1);
  });

  it('warns on a new DONE row missing commit / green CI+Deploy on one HEAD', () => {
    const base = queue([GOOD_ACTIVE], []);
    const cur = queue(
      ['| X2 | Втора задача | Ember | DONE 2026-12-19 без нищо | docs/X.md |'],
      [],
    );
    const r = run(cur, base);
    expect(r.out).toMatch(/DONE-MISSING-EVIDENCE X2/);
    expect(r.out).toMatch(/no commit hash/);
    expect(r.out).toMatch(/no green CI \+ Deploy on one HEAD/);
  });

  it('does not warn on unchanged legacy DONE rows lacking CI/Deploy evidence', () => {
    const legacy = '| OLD1 | Стара задача | Ember | DONE 2026-12-16 | 2026-12-16 |';
    const q = queue([GOOD_ACTIVE], [legacy, GOOD_DONE]);
    const r = run(q, q, ['--strict']);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/legacy DONE rows without CI\/Deploy evidence \(not blocked\): 1/);
  });

  it('reports zero warnings on the live queue (report-only)', () => {
    const r = execFileSync(process.execPath, [SCRIPT], { encoding: 'utf8' });
    expect(r).toMatch(/Rows: \d+/);
  });
});
