#!/usr/bin/env python3
"""Derive hero 16-direction gear sheets for the Phase 3 hero layer stack.

Inputs (never modified): public/art/paket12/*.webp (already keyed RGBA),
public/art/paket13/*.webp + public/art/paket14/*.webp (RGB on #FF00FF).
Outputs:
  - public/sprites/hero16/paket/*.webp   derived keyed RGBA sheets + masked headwear sheets
  - src/sprites/hero-gear16-data.ts      geometry manifest consumed by src/sprites/hero-gear16.ts

Run: python tools/make-hero-gear16.py
"""
from __future__ import annotations

import importlib.util
import json
import os
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PAK12 = ROOT / "public/art/paket12"
PAK13 = ROOT / "public/art/paket13"
PAK14 = ROOT / "public/art/paket14"
OUT = ROOT / "public/sprites/hero16/paket"
TS_OUT = ROOT / "src/sprites/hero-gear16-data.ts"
GRID = 4
SECTORS = 16
CANON_400_FIG_HEIGHT = 359.0
HEAD_CUT_FRAC = 0.27

spec = importlib.util.spec_from_file_location("slice_paket12", ROOT / "tools/slice-paket12.py")
slice_mod = importlib.util.module_from_spec(spec)
assert spec and spec.loader
spec.loader.exec_module(slice_mod)
key_magenta_cell = slice_mod.key_magenta_cell


def load_manifest12() -> dict:
    return json.loads((PAK12 / "manifest.json").read_text(encoding="utf8"))


def measure_rgba(arr: np.ndarray, cw: int, ch: int, alpha_thresh: int = 32) -> dict:
    """Per-sheet geometry: cell size, pivot (cell centre x, lowest opaque row across cells)."""
    bottoms = []
    tops = []
    for i in range(SECTORS):
        r, c = divmod(i, GRID)
        cell = arr[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]
        ys, xs = np.where(cell[:, :, 3] >= 64)
        if len(ys):
            bottoms.append(int(ys.max()) + 1)
            tops.append(int(ys.min()))
    # Pivot ground line = median feet bottom across the 16 directions (a single shared
    # pivot per sheet, never per-frame rescale; a stray corner pixel must not lift it).
    pivot_y = int(round(float(np.median(bottoms)))) if bottoms else int(round(ch * 0.97))
    return {
        "cell": [cw, ch],
        "pivot": [cw // 2, pivot_y],
        "top": min(tops) if tops else 0,
        "bottom": max(bottoms) if bottoms else int(round(ch * 0.97)),
    }


def save_webp(img: Image.Image, path: Path, lossless: bool = True) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    if lossless:
        img.save(path, format="WEBP", lossless=True, method=4)
    else:
        img.save(path, format="WEBP", quality=96, alpha_quality=100, method=4)
    return path.stat().st_size


def key_rgb_sheet(src: Path, dst_name: str) -> dict:
    """Key a magenta RGB 4x4 sheet cell by cell and save RGBA webp."""
    im = Image.open(src).convert("RGB")
    w, h = im.size
    assert w == h and w % GRID == 0, f"{src.name}: expected square 4x4 sheet"
    cw = ch = w // GRID
    arr = np.asarray(im)
    out = np.zeros((h, w, 4), dtype=np.uint8)
    for i in range(SECTORS):
        r, c = divmod(i, GRID)
        cell = np.dstack([arr[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw], np.full((ch, cw), 255, dtype=np.uint8)])
        out[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw] = key_magenta_cell(cell)
    geo = measure_rgba(out, cw, ch)
    size = save_webp(Image.fromarray(out, "RGBA"), OUT / dst_name, lossless=True)
    if size > 2_800_000:
        size = save_webp(Image.fromarray(out, "RGBA"), OUT / dst_name, lossless=False)
    print(f"keyed {src.name} -> {dst_name} {w}x{h} pivot={geo['pivot']} scale=1 ({size // 1024} KB)")
    return {"file": f"sprites/hero16/paket/{dst_name}", "cell": geo["cell"], "pivot": geo["pivot"], "scale": 1}


def passthrough(pak12_rel: str, manifest: dict, unit: str, clip: str, sex: str) -> dict:
    cm = manifest["units"][unit]["clipMeta"][clip[sex] if isinstance(clip, dict) else clip]
    return {
        "file": f"art/paket12/{cm['file']}",
        "cell": list(cm["cellSize"]),
        "pivot": list(cm["pivot"]),
        "scale": 1,
    }


def headwear_piece(manifest: dict, unit_no: int, sex: str) -> dict:
    unit = f"paket12-{unit_no}"
    clip = "male" if sex == "male" else "female"
    cm = manifest["units"][unit]["clipMeta"][clip]
    src = PAK12 / cm["file"]
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    cw = ch = w // GRID
    assert [cw, ch] == cm["cellSize"]
    arr = np.asarray(im).copy()
    px, py = cm["pivot"]
    out = np.zeros_like(arr)
    all_tops, all_bottoms = [], []
    for i in range(SECTORS):
        r, c = divmod(i, GRID)
        cell = arr[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]
        ys, xs = np.where(cell[:, :, 3] >= 32)
        if len(ys) == 0:
            continue
        top, bottom = int(ys.min()), int(ys.max()) + 1
        all_tops.append(top)
        all_bottoms.append(bottom)
        cut = int(round(top + HEAD_CUT_FRAC * (bottom - top)))
        masked = cell.copy()
        masked[cut:, :, :] = 0
        out[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw] = masked
    top = min(all_tops)
    bottom = max(all_bottoms)
    # Normalise every headwear sheet to the canonical 400-cell figure height around the feet pivot.
    scale = round(CANON_400_FIG_HEIGHT / max(1.0, float(bottom - top)), 4)
    name = f"head-{unit_no}-{sex}.webp"
    size = save_webp(Image.fromarray(out, "RGBA"), OUT / name, lossless=True)
    print(f"headwear {unit} {sex}: top={top} bottom={bottom} scale={scale} ({size // 1024} KB)")
    return {"file": f"sprites/hero16/paket/{name}", "cell": [cw, ch], "pivot": [px, py], "scale": scale}


def main() -> None:
    manifest = load_manifest12()
    sheets: dict[str, dict[str, dict[str, dict]]] = {}

    def put(set_id: str, clip: str, sex: str, data: dict) -> None:
        sheets.setdefault(set_id, {}).setdefault(clip, {})[sex] = data

    # --- 141-150 / 132-140 base sets already keyed in paket12 -------------------------------
    def pak12_set(set_id: str, unit_no: int, clip: str, src_clip: dict[str, str] | None = None, dst_clip: str | None = None) -> None:
        unit = f"paket12-{unit_no}"
        for sex in ("male", "female"):
            key = (src_clip or {"male": clip, "female": clip})[sex]
            put(set_id, dst_clip or clip, sex, passthrough("", manifest, unit, key, sex))

    pak12_set("sword-shield", 141, "carry", {"male": "male", "female": "female"})
    pak12_set("axe-shield", 142, "carry", {"male": "male", "female": "female"})
    pak12_set("mace-shield", 143, "carry", {"male": "male", "female": "female"})
    pak12_set("bow", 145, "carry", {"male": "male", "female": "female"})
    pak12_set("staff", 146, "carry", {"male": "male", "female": "female"})
    pak12_set("wand", 147, "carry", {"male": "male", "female": "female"})
    pak12_set("dagger", 148, "carry", {"male": "male", "female": "female"})
    pak12_set("claymore", 149, "carry", {"male": "male", "female": "female"})
    pak12_set("crossbow", 150, "carry", {"male": "male", "female": "female"})

    # Shields 132-135: block + shield-bash clips (variant-prefixed on 132-134).
    shield_specs = [
        ("sh-wooden-buckler", 132, "wooden-buckler"),
        ("sh-iron", 132, "iron-shield"),
        ("sh-tower", 133, "tower-shield"),
        ("sh-knight", 133, "knight-shield"),
        ("sh-mithril-buckler", 134, "mithril-gale-buckler"),
        ("sh-steel-kite", 134, "steel-kite-shield"),
        ("sh-aegis", 135, None),
    ]
    for set_id, unit_no, prefix in shield_specs:
        unit = f"paket12-{unit_no}"
        for sex in ("male", "female"):
            for clip in ("block", "shield-bash"):
                name = f"{prefix}-{sex}-{clip}" if prefix else f"{sex}-{clip}"
                put(set_id, clip, sex, passthrough("", manifest, unit, name, sex))

    # Focus 136-140: cast pose sheets (never used as block/shield-bash).
    focus_specs = [
        ("fc-novice-glass", 136),
        ("fc-chiseled-quartz", 137),
        ("fc-astral-sphere", 138),
        ("fc-radiant-mirror", 139),
        ("fc-eye-cosmos", 140),
    ]
    for set_id, unit_no in focus_specs:
        unit = f"paket12-{unit_no}"
        for sex in ("male", "female"):
            put(set_id, "cast", sex, passthrough("", manifest, unit, f"{sex}-block", sex))

    # --- paket13/14 keyed clips: spear (13-019), claymore (13-032 + 14-009), crossbow (13-033) ---
    for sex in ("male", "female"):
        put("spear", "carry", sex, key_rgb_sheet(PAK13 / f"paket13-019-{sex}.webp", f"spear-{sex}.webp"))

    claymore_clips = {
        "attack": {"male": [PAK13 / "paket13-032-male-attack.webp"], "female": [PAK14 / "paket14-009-female-attack.webp"]},
        "hit": {"male": [PAK13 / "paket13-032-male-hit.webp"], "female": [PAK14 / "paket14-009-female-hit.webp"]},
        "death": {"male": [PAK13 / "paket13-032-male-death.webp"], "female": [PAK13 / "paket13-032-female-death.webp"]},
        "special": {"male": [PAK13 / "paket13-032-male-special.webp"], "female": [PAK13 / "paket13-032-female-special.webp"]},
    }
    for clip, by_sex in claymore_clips.items():
        for sex, [src] in by_sex.items():
            put("claymore", clip, sex, key_rgb_sheet(src, f"claymore-{clip}-{sex}.webp"))

    for clip in ("attack", "hit", "death", "special"):
        for sex in ("male", "female"):
            src = PAK13 / f"paket13-033-{sex}-{clip}.webp"
            put("crossbow", clip, sex, key_rgb_sheet(src, f"crossbow-{clip}-{sex}.webp"))

    # --- headwear 120-131: masked head-region piece sheets --------------------------------
    for n in range(120, 132):
        for sex in ("male", "female"):
            put(f"head-{n}", "piece", sex, headwear_piece(manifest, n, sex))

    # --- write TS data module ---------------------------------------------------------------
    lines = [
        "/**",
        " * AUTO-GENERATED by tools/make-hero-gear16.py — do not edit by hand.",
        " * 16-direction hero gear sheets (paket12/13/14 hero units 120-150). Each entry is one",
        " * 4x4 sheet (16 directions, S..SSW row-major) with cell size and feet pivot; `file` is",
        " * relative to public/. `scale` normalises shorter headwear sheets to the canonical figure.",
        " */",
        "export interface Gear16SheetData {",
        "  file: string;",
        "  cell: readonly [number, number];",
        "  pivot: readonly [number, number];",
        "  scale: number;",
        "}",
        "",
        "export const GEAR16_SHEETS: Readonly<Record<string, Readonly<Record<string, Readonly<Record<'male' | 'female', Gear16SheetData>>>>>> = ",
        json.dumps(sheets, indent=1),
        ";",
        "",
    ]
    TS_OUT.write_text("\n".join(lines), encoding="utf8")
    total_files = len(list(OUT.glob("*.webp")))
    print(f"wrote {TS_OUT.relative_to(ROOT)} ({len(sheets)} sets); {total_files} derived webp files in {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    os.chdir(ROOT)
    main()
