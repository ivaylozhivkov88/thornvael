#!/usr/bin/env python3
"""Encode the owner's music themes into seamless-loop AAC tracks for the game.

Source MP3s live in `art-src/music/` (gitignored owner material). Each source fades in
from and out to silence, so it cannot loop as-is: the silent head/tail is trimmed and the
last 0.5 s is wrap-crossfaded into the first 0.5 s, which makes the file loop seamlessly.

Usage:
    python tools/music-import.py                 # encode every mapped track
    python tools/music-import.py Stakes_by_the_Gate.mp3   # encode one source

Requires ffmpeg on PATH (and numpy).
"""
import math
import os
import subprocess
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "art-src", "music")
OUT = os.path.join(ROOT, "public", "audio")
SR = 44100

# Source file -> shipped track id (`public/audio/<id>.m4a`).
MAPPING = {
    # field / explore themes
    "The_Toll_at_the_Border.mp3": "music_explore_act1_fords",
    "Beneath_the_Black_Water.mp3": "music_explore_act1_fen",
    "Beneath_Black_Stone.mp3": "music_explore_act1_kilns",
    "Iron_in_the_Drizzle.mp3": "music_explore_act2_canyon",
    "Riverbed_Under_Cold_Rain.mp3": "music_explore_act2_marsh",
    "Passage_of_the_Silent.mp3": "music_explore_act2_vaults",
    "Timber_and_Tide.mp3": "music_explore_act3_coast",
    "The_Iron_Bell_Tolls.mp3": "music_explore_act3_citadel",
    "Last_Light_at_the_Gate.mp3": "music_explore_act3_spit",
    "The_Weight_of_Names.mp3": "music_explore_act4_heartland",
    "Midnight_at_the_Map_Table.mp3": "music_explore_act4_rampart",
    "Cinder_and_Iron_Oath.mp3": "music_explore_act4_caldera",
    # combat themes
    "Stakes_by_the_Gate.mp3": "music_battle_act1",
    "Between_the_Stakes.mp3": "music_battle_act2",
    "Salt_And_Marrow.mp3": "music_battle_act3",
    "The_Weight_of_Iron.mp3": "music_battle_act4",
    # title screen
    "Ready_for_the_Day.mp3": "music_main_menu",
    # harbour town
    "Before_the_Fleet_Returns.mp3": "music_town_oakhaven",
}


def load(path: str) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "quiet", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)


def rms_db(x: np.ndarray) -> float:
    return 20 * math.log10(math.sqrt(float(np.mean(x.astype(np.float64) ** 2))) + 1e-9)


def content_bounds(y: np.ndarray) -> tuple[int, int]:
    """First/last 50 ms block that rises above the fade-in/out floor."""
    win = int(SR * 0.05)
    frames = len(y) // win
    blocks = y[: frames * win].reshape(frames, win, 2)
    db = 20 * np.log10(np.sqrt((blocks.astype(np.float64) ** 2).mean(axis=(1, 2))) + 1e-9)
    threshold = max(-58.0, float(db.max()) - 40.0)
    loud = np.where(db > threshold)[0]
    if len(loud) == 0:
        return 0, len(y)
    return int(loud[0] * win), int((loud[-1] + 1) * win)


def seamless(y: np.ndarray, xfade: float = 0.5) -> np.ndarray:
    start, end = content_bounds(y)
    body = y[start:end]
    xf = int(SR * xfade)
    if len(body) <= xf * 4:
        return body
    t = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
    out = body[:-xf].copy()
    # equal-power crossfade: the tail fades out while the head fades in
    out[:xf] = body[-xf:] * np.cos(t * np.pi / 2) + body[:xf] * np.sin(t * np.pi / 2)
    return out


def encode(y: np.ndarray, dest: str) -> None:
    proc = subprocess.run(
        [
            "ffmpeg", "-y", "-v", "quiet", "-f", "f32le", "-ar", str(SR), "-ac", "2",
            "-i", "-", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", dest,
        ],
        input=y.astype(np.float32).tobytes(),
        capture_output=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.decode(errors="replace")[-500:])


def main() -> None:
    names = sys.argv[1:] or list(MAPPING)
    for name in names:
        if name not in MAPPING:
            raise SystemExit(f"{name}: no target track in MAPPING")
        src = os.path.join(SRC, name)
        if not os.path.exists(src):
            raise SystemExit(f"{name}: missing source (expected at {src})")
        dest = os.path.join(OUT, MAPPING[name] + ".m4a")
        loop = seamless(load(src))
        encode(loop, dest)
        print(
            f"{name:36} -> {MAPPING[name]:30} {len(loop) / SR:5.1f}s  "
            f"{rms_db(loop):5.1f}dB  {os.path.getsize(dest) // 1024:4d}KB"
        )


if __name__ == "__main__":
    main()
