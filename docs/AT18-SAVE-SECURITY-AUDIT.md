# AT18 — Save Security Audit

**Target:** `src/save.ts` (329 lines)  
**Scope:** Checksum integrity, tampering resistance, corrupted saves, `JSON.parse` error handling, migration validation, prototype pollution / field bounds.  
**Mode:** Read-only audit of source code.

---

## Executive Summary

`src/save.ts` has solid structural awareness for a client-side single-player PWA save format: it wraps envelopes with a deterministic canonical checksum (`saveChecksum`), validates campaign snapshots at the boundary (`campaignSnapshot`), detaches cloned campaign records via `structuredClone`, catches `JSON.parse` and typed-array decode errors cleanly, and refuses duplicate item instances.

However, from a **security and tampering** standpoint, the main limitations are:
1. **Non-cryptographic, optional checksum** — FNV-1a is trivially forgeable, and omitting the `checksum` field bypasses verification entirely for any save version (`1..8`).
2. **Incomplete `JSON.parse` / reviver hardening** — `decodeSave` allows malformed `$t`/`b` objects, unaligned typed-array byte lengths, non-string `b` values (caught generically as error), and does not guard against `__proto__` / `constructor` / `prototype` keys.
3. **Unvalidated core mission state** — `migrateSave` checks `s.state.doc` and `s.state.snap` for truthiness only; it does not validate `seed`, `ui`, `ai`, `aix`, `reputation`, `steppedQuests`, or `snap` array lengths beyond `st.snap.x.length !== g.sim.count` in `resumeSave`.
4. **No file-size / recursion / allocation limit** — `decodeSave` and `stableText` operate on arbitrary input sizes without bounds, enabling local DoS (memory exhaustion / stack overflow) from a crafted save file.

Overall risk rating for a **client-side single-player game**: **LOW–MEDIUM** (appropriate for corruption detection, weak against intentional tampering, moderate exposure to crafted-file crashes).

---

## Findings

### 1. Checksum is Non-Cryptographic and Bypassable by Omission
- **Location:** `src/save.ts:54-60`, `src/save.ts:83-94`, `src/save.ts:254-258`
- **Risk:** **MEDIUM** (tampering) / **LOW** (accidental corruption)
- **Details:**
  - `saveChecksum` uses two 32-bit FNV-1a lanes concatenated as 16 hex chars (`src/save.ts:84-94`). As the comment at `src/save.ts:57` accurately notes, it is not cryptographic and anyone can recompute it after editing JSON.
  - At `src/save.ts:256`, verification only runs when `s.checksum !== undefined`. An attacker—or a truncated/stripped save—can delete the `checksum` property from a v8 save and `migrateSave` will accept it and re-stamp a valid checksum at `src/save.ts:316`.
- **Recommendation:**
  - Require `checksum` for saves with `saveVersion >= 5` (or whichever version first wrote checksums) instead of treating `undefined` as unconditionally valid.
  - If tamper deterrence is desired (beyond corruption detection), note that client-side secrets cannot prevent determined local tampering; only server-side verification can. For stronger collision/corruption detection, SHA-256 via `crypto.subtle` is available in browsers (note: async).

---

### 2. Typed-Array Reviver Lacks Type & Alignment Validation
- **Location:** `src/save.ts:182-191`, `src/save.ts:150-163`
- **Risk:** **MEDIUM**
- **Details:**
  - In `decodeSave` (`src/save.ts:183`), any object containing own/inherited keys `'$t' in v && 'b' in v` triggers typed-array reconstruction.
  - `TYPED[$t as TypedName]` (`src/save.ts:185`) uses a plain object lookup without `Object.hasOwn(TYPED, $t)`. Passing `$t: "constructor"`, `"toString"`, or `"__proto__"` resolves to a truthy function/object from `Object.prototype` and passes the `if (!T)` check (failing later inside `new T(...)` with a less clear error, though still caught by `try/catch`).
  - `b` is not checked to be a string before `fromB64(b)` (`src/save.ts:187`), and `bytes.byteLength / T.BYTES_PER_ELEMENT` (`src/save.ts:188`) is not checked to be an integer (unaligned byte lengths throw `RangeError` or silently truncate depending on engine).
  - `atob` / `Uint8Array` allocation has no max-length cap.
- **Recommendation:**
  - Use `Object.hasOwn(TYPED, $t)` before indexing `TYPED`.
  - Check `typeof b === 'string'` and `bytes.byteLength % T.BYTES_PER_ELEMENT === 0`.
  - Consider rejecting saves above a reasonable max size (e.g., 10–25 MB) before `JSON.parse` and `fromB64`.

---

### 3. Prototype Pollution Surface in `JSON.parse` / `stableText`
- **Location:** `src/save.ts:74-78`, `src/save.ts:182-191`, `src/save.ts:248-318`
- **Risk:** **LOW–MEDIUM**
- **Details:**
  - `JSON.parse` creates own properties named `__proto__` rather than mutating `Object.prototype`, so direct global prototype pollution does not occur from `JSON.parse` alone.
  - However, `decodeSave` does not strip `__proto__`, `constructor`, or `prototype` keys from parsed objects, and `migrateSave` performs no deep key sanitization before passing `s.state.doc`, `s.state.snap`, `s.state.ui`, `s.state.ai`, `s.state.aix`, and `s.state.steppedQuests` downstream.
  - `stableText` (`src/save.ts:74`) uses `Object.keys`, which is safe from inherited keys, but has no recursion depth guard (deeply nested JSON can cause a `RangeError: Maximum call stack size exceeded`).
- **Recommendation:**
  - Reject or strip `__proto__`, `constructor`, and `prototype` keys inside the `JSON.parse` reviver.
  - Add a simple max-depth guard in `stableText` if untrusted files may be passed.

---

### 4. Minimal Structural & Bounds Validation on Core `SaveState`
- **Location:** `src/save.ts:249-253`, `src/save.ts:261`, `src/save.ts:280`, `src/save.ts:321-329`
- **Risk:** **MEDIUM**
- **Details:**
  - `migrateSave` validates:
    - `s.format === SAVE_FORMAT` (`src/save.ts:250`)
    - `Number.isInteger(s.saveVersion)` in `[1, SAVE_VERSION]` (`src/save.ts:251-252`)
    - `s.state?.doc` and `s.state.snap` are truthy (`src/save.ts:253`)
    - No duplicate item instances in `snap.instances`, `carry.items`, or `campaign.carry.items` (`src/save.ts:299`, `src/save.ts:307`)
  - It does **not** validate:
    - `s.state.seed` is a finite integer
    - `s.state.reputation` is a finite number / within bounds (only defaulted when migrating `< 7`, `src/save.ts:280`)
    - `s.state.doc.units` is an array before `.map` in v1 migration (`src/save.ts:261`)
    - `s.state.ui`, `s.state.ai`, `s.state.aix`, `s.state.steppedQuests` shapes
    - `s.state.snap.x` exists and is a typed array before `resumeSave` reads `st.snap.x.length` (`src/save.ts:324`)
    - `s.createdAt`, `s.name`, `s.label` types/lengths
- **Recommendation:**
  - Add explicit checks in `migrateSave` for `typeof s.state.seed === 'number' && Number.isFinite(s.state.seed)`, `Array.isArray(s.state.doc.units)` (for v1 migration), and `s.state.reputation === undefined || Number.isFinite(s.state.reputation)`.
  - Guard `st.snap.x` and `st.ai` in `resumeSave` before accessing `.length` / passing to `restore`.

---

### 5. Unchecked `migrateInstancesV8` / `migrateHeroV8` Element Shapes
- **Location:** `src/save.ts:209-221`, `src/save.ts:229-245`
- **Risk:** **LOW**
- **Details:**
  - If a pre-v8 save contains a non-array `list` or `null`/malformed entries inside `list` (e.g., `inst.baseId` or `s.item`), `for (const inst of list)` or `inst.baseId` can throw an unhandled `TypeError` instead of a readable save error.
  - `migrateHeroV8` checks `Array.isArray(h.eq)` and `Array.isArray(h.inv)`, but assumes elements of `h.inv` are non-null objects with numeric `item`.
- **Recommendation:**
  - Guard `Array.isArray(list)` in `migrateInstancesV8` and skip/throw on non-object entries in both helpers.

---

### 6. Strong Campaign Boundary Validation (Positive Finding)
- **Location:** `src/save.ts:102-146`, `src/save.ts:300-313`
- **Risk:** **LOW (Good Practice)**
- **Details:**
  - `campaignSnapshot` strictly validates `progress.difficulty` (`0..3`), `ngPlusTier` (`0..2`), `unlocked`/`completed` string arrays, hero class (`0..3`), `female` boolean, `mercs` HP pct (`1..100`), fixed-length stat/skill/use/eq/hits arrays, and inventory counts (`> 0`).
  - `structuredClone(r)` (`src/save.ts:130`) detaches nested references from the caller's object.
  - `campaignForSave` (`src/save.ts:137-146`) verifies all campaign node IDs exist in the loaded `Campaign`, preventing cross-campaign injection.
  - Damaged campaign snapshots are isolated (`campaignDamaged = true`, `src/save.ts:309-312`) rather than crashing mission loading.

---

## Summary Table

| # | Area | Lines | Risk | Notes |
|---|------|-------|------|-------|
| 1 | Non-cryptographic, optional checksum | `54-60`, `83-94`, `254-258` | MEDIUM | Omitting `checksum` bypasses check on v8 saves |
| 2 | Typed-array reviver hardening | `150-163`, `182-191` | MEDIUM | Missing `Object.hasOwn`, `typeof b`, alignment & size cap |
| 3 | Prototype keys & recursion depth | `74-78`, `182-191` | LOW–MEDIUM | No `__proto__` filter or `stableText` depth guard |
| 4 | Core `SaveState` bounds | `249-253`, `261`, `280`, `321-329` | MEDIUM | `seed`, `reputation`, `ui`, `ai`, `aix`, `snap.x` unvalidated |
| 5 | v8 migration element guards | `209-221`, `229-245` | LOW | Assumes array items are non-null objects |
| 6 | Campaign snapshot validation | `102-146`, `300-313` | LOW (Good) | Thorough validation, `structuredClone`, cross-campaign check |
