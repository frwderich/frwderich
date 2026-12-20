#!/usr/bin/env python3
"""Select the WIB (UTC+7) time-of-day scene and copy it to assets/current.gif.

Time windows (WIB / UTC+7):
  pagi  : 05:00 - 09:59
  siang : 10:00 - 14:59
  sore  : 15:00 - 17:59
  malam : 18:00 - 04:59
"""

from __future__ import annotations

import argparse
import hashlib
import shutil
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCENES_DIR = ROOT / "assets" / "scenes"
CURRENT_GIF = ROOT / "assets" / "current.gif"
WIB = timezone(timedelta(hours=7))


def scene_for_hour(hour: int) -> str:
    if 5 <= hour < 10:
        return "pagi"
    if 10 <= hour < 15:
        return "siang"
    if 15 <= hour < 18:
        return "sore"
    return "malam"


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser(description="Update assets/current.gif for WIB hour.")
    parser.add_argument(
        "--hour",
        type=int,
        default=None,
        help="Override WIB hour (0-23) for testing.",
    )
    parser.add_argument(
        "--scene",
        choices=("pagi", "siang", "sore", "malam"),
        default=None,
        help="Explicitly choose a scene name.",
    )
    args = parser.parse_args()

    now_wib = datetime.now(WIB)
    hour = now_wib.hour if args.hour is None else args.hour % 24
    scene = args.scene or scene_for_hour(hour)
    src = SCENES_DIR / f"{scene}.gif"
    if not src.exists():
        raise FileNotFoundError(f"Scene GIF not found: {src}")

    changed = True
    if CURRENT_GIF.exists() and sha256(CURRENT_GIF) == sha256(src):
        changed = False
    else:
        CURRENT_GIF.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, CURRENT_GIF)

    print(f"WIB={now_wib.strftime('%Y-%m-%d %H:%M')} hour={hour:02d} scene={scene} changed={changed}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
