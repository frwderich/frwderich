#!/usr/bin/env python3
"""Generate the four seamless pixel-art medieval animated GIF scenes for frwderich.

Native resolution : 320 x 96
Export resolution : 1280 x 384 (nearest-neighbor x4)
Animation         : 12 frames @ 160 ms (~6.25 fps, 1.92 s seamless loop)
Constraints       : Strict pixel art, no AA, no blur, Bayer 4x4 ordered dithering,
                    darker-hue 1px outlines (never pure #000000), muted calm mood,
                    max 32 colors per scene (with warm orange tabby colors preserved).

Usage:
  python scripts/generate_scenes.py
  python scripts/generate_scenes.py --preview   # also writes PNG contact sheets
"""

from __future__ import annotations

import argparse
import math
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

from PIL import Image

W, H = 320, 96
SCALE = 4
FRAMES = 12
FRAME_MS = 160  # ~6.25 fps

ROOT = Path(__file__).resolve().parent.parent
SCENES_DIR = ROOT / "assets" / "scenes"
PREVIEW_DIR = ROOT / "assets" / "scenes" / "previews"

BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
]


def hex_to_rgb(h: str) -> Tuple[int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def rgb_map(d: Dict[str, str]) -> Dict[str, Tuple[int, int, int]]:
    return {k: hex_to_rgb(v) for k, v in d.items()}


class Canvas:
    """Strict nearest-neighbor pixel buffer."""

    def __init__(self, width: int = W, height: int = H, fill: Tuple[int, int, int] = (32, 36, 48)):
        self.w = width
        self.h = height
        self.px = [fill] * (width * height)

    def put(self, x: int, y: int, c: Tuple[int, int, int]) -> None:
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[y * self.w + x] = c

    def get(self, x: int, y: int) -> Tuple[int, int, int]:
        return self.px[y * self.w + x]

    def rect(self, x0: int, y0: int, x1: int, y1: int, c: Tuple[int, int, int]) -> None:
        for y in range(max(0, y0), min(self.h, y1 + 1)):
            row = y * self.w
            for x in range(max(0, x0), min(self.w, x1 + 1)):
                self.px[row + x] = c

    def hline(self, x0: int, x1: int, y: int, c: Tuple[int, int, int]) -> None:
        if 0 <= y < self.h:
            row = y * self.w
            for x in range(max(0, x0), min(self.w, x1 + 1)):
                self.px[row + x] = c

    def vline(self, x: int, y0: int, y1: int, c: Tuple[int, int, int]) -> None:
        if 0 <= x < self.w:
            for y in range(max(0, y0), min(self.h, y1 + 1)):
                self.px[y * self.w + x] = c

    def circle(self, cx: int, cy: int, r: int, c: Tuple[int, int, int]) -> None:
        r2 = r * r
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy <= r2:
                    self.put(cx + dx, cy + dy, c)

    def crescent(self, cx: int, cy: int, r: int, ox: int, oy: int, r_cut: int, c: Tuple[int, int, int]) -> None:
        """Draw a clean crescent moon without overwriting background sky pixels."""
        r2 = r * r
        rc2 = r_cut * r_cut
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy <= r2:
                    cdx = dx - ox
                    cdy = dy - oy
                    if cdx * cdx + cdy * cdy > rc2:
                        self.put(cx + dx, cy + dy, c)

    def ellipse_shadow(self, cx: int, cy: int, rx: int, ry: int, c: Tuple[int, int, int]) -> None:
        if rx <= 0 or ry <= 0:
            return
        for dy in range(-ry, ry + 1):
            for dx in range(-rx, rx + 1):
                if (dx / rx) ** 2 + (dy / ry) ** 2 <= 1.0:
                    self.put(cx + dx, cy + dy, c)

    def draw_sprite(
        self,
        grid: Sequence[str],
        palette: Dict[str, Tuple[int, int, int]],
        x: int,
        y: int,
        flip_x: bool = False,
    ) -> None:
        for row_i, row in enumerate(grid):
            rw = len(row)
            for col_i, ch in enumerate(row):
                if ch in (".", " "):
                    continue
                col = palette.get(ch)
                if col is None:
                    continue
                px = x + (rw - 1 - col_i if flip_x else col_i)
                self.put(px, y + row_i, col)

    def to_image(self, scale: int = SCALE) -> Image.Image:
        img = Image.new("RGB", (self.w, self.h))
        img.putdata(self.px)
        if scale > 1:
            img = img.resize((self.w * scale, self.h * scale), Image.Resampling.NEAREST)
        return img


def dithered_sky(
    cv: Canvas,
    bands: Sequence[Tuple[int, int, str]],
    dither_rows: int = 7,
) -> None:
    parsed = [(y0, y1, hex_to_rgb(col)) for y0, y1, col in bands]
    for idx, (y0, y1, c0) in enumerate(parsed):
        for y in range(y0, y1 + 1):
            for x in range(cv.w):
                cv.put(x, y, c0)
        if idx < len(parsed) - 1:
            c1 = parsed[idx + 1][2]
            start = max(y0, y1 - dither_rows + 1)
            span = max(1, y1 - start + 1)
            for y in range(start, y1 + 1):
                t = (y - start + 0.5) / span
                row_b = BAYER4[y & 3]
                for x in range(cv.w):
                    if t * 16.0 > row_b[x & 3]:
                        cv.put(x, y, c1)


def ridge_heights(
    width: int,
    base_y: int,
    components: Sequence[Tuple[float, float, float]],
) -> List[int]:
    out = []
    for x in range(width):
        val = float(base_y)
        for amp, freq, phase in components:
            val += amp * math.sin(x * freq + phase)
        out.append(int(round(val)))
    return out


def fill_ridge(
    cv: Canvas,
    heights: Sequence[int],
    fill_col: Tuple[int, int, int],
    rim_col: Optional[Tuple[int, int, int]] = None,
    bottom_y: int = H - 1,
) -> None:
    for x, hy in enumerate(heights):
        if rim_col is not None and 0 <= hy <= bottom_y:
            cv.put(x, hy, rim_col)
            start_y = hy + 1
        else:
            start_y = hy
        for y in range(max(0, start_y), min(cv.h, bottom_y + 1)):
            cv.put(x, y, fill_col)


def draw_cumulus(
    cv: Canvas,
    x: int,
    y: int,
    puffs: Sequence[Tuple[int, int, int]],
    base_w: int,
    main_c: Tuple[int, int, int],
    hi_c: Tuple[int, int, int],
    sh_c: Tuple[int, int, int],
    base_y_off: int,
) -> None:
    """Asymmetrical multi-puff pixel cumulus cloud with flat shadowed bottom."""
    # Draw puffs clipped cleanly at flat bottom y + base_y_off
    bottom = base_y_off
    occupied = set()
    for dx, dy, r in puffs:
        r2 = r * r
        for py in range(-r, r + 1):
            ry = dy + py
            if ry > bottom:
                continue
            for px in range(-r * 2, r * 2 + 1):
                if (px * 0.6) ** 2 + py * py <= r2:
                    occupied.add((dx + px, ry))
    # Flat connecting base
    for bx in range(base_w):
        occupied.add((bx, bottom))
        occupied.add((bx, bottom - 1))

    for (ox, oy) in occupied:
        px = (x + ox) % cv.w
        py = y + oy
        if oy == bottom:
            col = sh_c
        elif (ox, oy - 1) not in occupied:
            col = hi_c
        else:
            col = main_c
        cv.put(px, py, col)


def draw_pine(
    cv: Canvas,
    cx: int,
    base_y: int,
    height: int,
    body_c: Tuple[int, int, int],
    hi_c: Tuple[int, int, int],
    trunk_c: Tuple[int, int, int],
    light_side: str = "left",
) -> None:
    trunk_h = max(2, height // 5)
    cv.vline(cx, base_y - trunk_h, base_y, trunk_c)
    cv.vline(cx + 1, base_y - trunk_h, base_y, trunk_c)
    top_y = base_y - height
    tiers = 4 if height >= 26 else 3
    body_h = height - trunk_h
    for t in range(tiers):
        ty0 = top_y + int(body_h * (t / tiers) * 0.72)
        ty1 = top_y + int(body_h * ((t + 1) / tiers) * 1.05)
        max_half = max(2, int((height * 0.24) * (0.45 + 0.62 * (t + 1) / tiers)))
        th = max(2, ty1 - ty0)
        for dy in range(th + 1):
            frac = dy / th
            half = int(round(max_half * frac))
            py = ty0 + dy
            for dx in range(-half, half + 1):
                if abs(dx) == half and dy % 2 == 1 and dy < th:
                    continue
                col = body_c
                if light_side == "left" and dx < -half // 2 + 1 and dy > 0:
                    col = hi_c
                elif light_side == "right" and dx > half // 2 - 1 and dy > 0:
                    col = hi_c
                cv.put(cx + dx, py, col)


def draw_grass_tuft(
    cv: Canvas,
    x: int,
    y: int,
    col: Tuple[int, int, int],
    hi: Tuple[int, int, int],
    sway: int = 0,
    tall: bool = False,
) -> None:
    cv.put(x, y, col)
    cv.put(x + sway, y - 1, col)
    if tall:
        cv.put(x + sway, y - 2, hi)
        cv.put(x - 1, y - 1, col)
        cv.put(x + 2, y, col)
        cv.put(x + 2 + sway, y - 1, hi)
    else:
        cv.put(x + 1, y, hi)


def quantize_frames_with_priority(
    frames: List[Image.Image],
    priority_colors: Sequence[Tuple[int, int, int]] = (),
    colors: int = 32,
) -> List[Image.Image]:
    """Quantize frames to <= 32 shared colors while guaranteeing key colors
    (like the warm orange tabby cat) are NEVER washed out by sky bands.
    """
    unique_priority: List[Tuple[int, int, int]] = []
    for c in priority_colors:
        if c not in unique_priority:
            unique_priority.append(c)

    reserve = min(len(unique_priority), 8)
    remaining = max(4, colors - reserve)

    # Extract scene palette from sampled frames (native size for crispness & speed)
    samples = [frames[0].resize((W, H), Image.Resampling.NEAREST),
               frames[len(frames) // 2].resize((W, H), Image.Resampling.NEAREST),
               frames[-1].resize((W, H), Image.Resampling.NEAREST)]
    strip = Image.new("RGB", (W * len(samples), H))
    for i, im in enumerate(samples):
        strip.paste(im, (i * W, 0))

    scene_q = strip.quantize(colors=remaining, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    raw_pal = scene_q.getpalette()[: remaining * 3]
    pal_entries: List[Tuple[int, int, int]] = [
        (raw_pal[i], raw_pal[i + 1], raw_pal[i + 2]) for i in range(0, len(raw_pal), 3)
    ]
    # Merge priority colors without duplicating
    final_pal: List[Tuple[int, int, int]] = list(unique_priority[:reserve])
    for col in pal_entries:
        if len(final_pal) >= colors:
            break
        if col not in final_pal:
            final_pal.append(col)
    while len(final_pal) < 256:
        final_pal.append(final_pal[0])

    flat: List[int] = []
    for r, g, b in final_pal:
        flat.extend([r, g, b])
    pal_img = Image.new("P", (1, 1))
    pal_img.putpalette(flat)

    out = []
    for im in frames:
        out.append(im.quantize(palette=pal_img, dither=Image.Dither.NONE))
    return out


# ==============================================================================
# CHARACTER SPRITES — EDITABLE CHARACTER-GRID MAPS
# ==============================================================================
KNIGHT_WALK_BASE_UPPER = [
    "........oooooooo..........",
    ".......oSSsssssso.........",
    "......oSSssssssddo........",
    "......oSSssgsssddo........",
    "......oSsvvvvvvddo........",
    "......oSSssgsssddo........",
    "......oSsssssssddo........",
    ".......oossggssoo.........",
    "....ooooonBBBBnnooo.......",
    "...oSSsnbBBBBwwBnsSo......",
    "...oSSsnbbBBwBBbnsdo......",
    "...odsnbbBBwwwBBbndo......",
    "....oonccBBbwbBBnno.......",
    "....oncccbbBbBbbnnoo......",
    "...onccccbBBBBBbnppppp....",
    "...oncccchlllllhppSwwSp...",
    "...oncccnbbbbbbbnpSbBSp...",
    "...oncccnbbBBbbbnpBwwBp...",
    "...oncccnbbbbbbbnpbBBbp...",
    "...ooonnnbbBBbbbnpbbbBp...",
    ".....o..nbbbwbbbn.pbbBp...",
    ".....o..nbb...bbn..pBp....",
    ".....o..nww...wwn...p.....",
]

KNIGHT_LEGS_WALK = [
    [
        ".........oddd.oddo........",
        ".........osdo.oddo........",
        "........osdo...osdo.......",
        "........osdo...oddo.......",
        ".......olho.....olho......",
        ".......ohho.....ohho......",
        "......ohhhho...ohhhho.....",
    ],
    [
        "..........odooddo.........",
        "..........osooddo.........",
        "..........osooddo.........",
        "..........odooddo.........",
        "..........olhohho.........",
        "..........ohhohho.........",
        ".........ohhhohhho........",
    ],
    [
        "........oddo..osdo........",
        "........oddo..osdo........",
        ".......oddo...osdo........",
        ".......oddo...oddo........",
        "......olho....olho........",
        "......ohho....ohho........",
        ".....ohhhho..ohhhho.......",
    ],
    [
        "..........odooddo.........",
        "..........osooddo.........",
        "..........osooddo.........",
        "..........odooddo.........",
        "..........olhohho.........",
        "..........ohhohho.........",
        ".........ohhhohhho........",
    ],
]

KNIGHT_SIT_RIVER = [
    ".........oooooooo...........",
    "........oSSsssssso..........",
    ".......oSSssssssddo.........",
    ".......oSSssgsssddo.........",
    ".......oSsvvvvvvddo.........",
    ".......oSSssgsssddo.........",
    ".......oSsssssssddo.........",
    "........oossggssoo..........",
    ".....ooooonBBBBnno..........",
    "....oSSsnbbBBwwBnso.........",
    "....oSSsnbbBwwwBnso.........",
    "....odsnccBBbwbBnso.........",
    "...oncccbbBBBBBBnso.........",
    "...oncccbbBBBBBBnhho........",
    "..onccccbbBBBBBBnlhho.......",
    "..onccccchlllllhnnnlo.......",
    "..onccccnbbbbbbBbbbbnno.....",
    "..oncccnbbbbBBBbbbbbbBno....",
    "..oncccnbbBBBBBBbSSSSSno....",
    "..ooonnnbhhlllhBnooSSoo.....",
    "........ohooooohdo.osdo.....",
    "........o.......od..osdo....",
    "................oh...olho...",
    "...............ohho..ohhhho.",
]

# Knight standing on hilltop facing LEFT toward sunset (shield cleanly attached)
KNIGHT_STAND_SORE = [
    "..........oooooooo........",
    ".........osssssSSSo.......",
    "........oddssssssSSo......",
    "........oddsssgssSSo......",
    "........oddvvvvvvSSo......",
    "........oddsssgssSSo......",
    "........oddssssssSSo......",
    ".........oossggssoo.......",
    ".......ooonnBBBBnnoooo....",
    "......oSsnBBwwBBBnsSSo....",
    ".....oSdsnbbBwwwBnsSSo....",
    ".....odsnbbBBwwwBndsdo....",
    "....pppppnnbBbwbBBnnoo....",
    "...pSwwSponnbBBBBBBccno...",
    "...pSbBSponnbBBBBBBcccno..",
    "...pBwwBp.nnhlllllhcccno..",
    "...pbBBbp.nnbbbbbbbcccno..",
    "...pbbbBp.nnbbBBbbbcccno..",
    "...pbbBbp.nnbbbbbbbcccno..",
    "....pBBp..nnbbBBbbbnnno...",
    "....pbbp..nnbbbwbwbnn.....",
    ".....pp...nnb..bb...n.....",
    "..........nww..ww...n.....",
    "..........oddo..osdo......",
    "..........oddo..osdo......",
    "..........oddo..osdo......",
    "..........oddo..oddo......",
    "..........ohlo..ohlo......",
    "..........ohho..ohho......",
    ".........ohhhhoohhhho.....",
]

# Knight slumped/dozing against fallen log (MALAM) — head clearly dropped downward
KNIGHT_DOZE_MALAM = [
    "..........oooooooo........",
    ".........odssssSSSo.......",
    "........oddssssssSSo......",
    "........oddsssgssSSo......",
    "........oddsssgssSSo......",
    "........odvvvvvvvSSo......",
    "........odddssgssSSo......",
    ".........ooossgsSSo.......",
    "......ooooonBBBBnnoo......",
    ".....odsnbbBBBBwwBnsSo....",
    "....odsnccbbBBwwwBnsSo....",
    "....odsnccbbBBbwbBndso....",
    "...onccccbbbBBBBBbnno.....",
    "...oncccchllllllhhno......",
    "...oncccnbbbbbbBbbno......",
    "...oncccnbbbBBBBbbnnoo....",
    "...ooonnbbBBBBBBbbbbBno...",
    ".......nbbBBBBBBbbbbbbno..",
    "......nwwbbBBBbbddbbddno..",
    ".....oSSnbbBBbbdsdoosdo...",
    ".....oddohhhooodshoohho...",
    ".....o..ohhhhohhhhohhho...",
]

KITE_SHIELD = [
    ".ppppppp.",
    "pSBbbBBSp",
    "pbBwwBBbp",
    "pbbwgbBbp",
    "pBwwwwwBp",
    "pbbwgbBbp",
    "pbBwwBBbp",
    "pbbBBBbbp",
    ".pBBBBbp.",
    ".pbBBbbp.",
    "..pBBbp..",
    "..pbbbp..",
    "...pBp...",
    "....p....",
]

# Orange Tabby Cat (16 x 11)
CAT_TROT_A = [
    "....k..k........",
    "...kpk.kp.......",
    "...kOoooOk..k...",
    "...kOoeoOk.kOk..",
    "...koccoOk.kOk..",
    "..kkotootOkkOk..",
    ".kOOotototook...",
    ".kOoooOooooOk...",
    "..kocoooocok....",
    "..ko.ko.ko.ko...",
    "..kc.kc.kc.kc...",
]

CAT_TROT_B = [
    "....k..k........",
    "...kpk.kp...k...",
    "...kOoooOk.kOk..",
    "...kOoeoOk.kOk..",
    "...koccoOkkOk...",
    "..kkotootook....",
    ".kOOotototok....",
    ".kOoooOooooOk...",
    "..kocoooocok....",
    ".ko..ko..ko.ko..",
    ".kc..kc..kc.kc..",
]

CAT_SIT_A = [
    "...k..k.........",
    "..kpk.kp........",
    "..kOoooOk.......",
    "..kOoeoOk.......",
    "..koccoOk.......",
    "..kootoOk.......",
    "..kOOttoOk..kk..",
    ".kOOototookkOk..",
    ".kOoooOooooOk...",
    ".kOocoooocOk....",
    ".kcck..kcck.....",
]

CAT_SIT_BLINK = [
    "...k..k.........",
    "..kpk.kp........",
    "..kOoooOk.......",
    "..kOeeeOk.......",
    "..koccoOk.......",
    "..kootoOk.......",
    "..kOOttoOk...k..",
    ".kOOototook.kOk.",
    ".kOoooOooooOk...",
    ".kOocoooocOk....",
    ".kcck..kcck.....",
]

CAT_SIT_TAIL = [
    "...k..k.........",
    "..kpk.kp........",
    "..kOoooOk.......",
    "..kOoeoOk.......",
    "..koccoOk.......",
    "..kootoOk...k...",
    "..kOOttoOk.kOk..",
    ".kOOototookkOk..",
    ".kOoooOooooOk...",
    ".kOocoooocOk....",
    ".kcck..kcck.....",
]

# Cozy sleeping orange tabby croissant (ears tucked left, closed calm eye, wrapped tail)
CAT_CURLED_A = [
    "..k..k..kkkk..",
    ".kpk.kpkoOOok.",
    ".kOoooOotOOtok",
    "kOoeetoOOoOtOk",
    "kOoooOOttoooOk",
    ".kOOotOOtOOOk.",
    "..kOOoooootk..",
    "...kkkkkkkk...",
]

CAT_CURLED_B = [
    "..k..k..kkkk..",
    ".kpk.kpkoOOok.",
    ".kOoooOotOOtok",
    "kOoeetoOOoOtOk",
    "kOoooOOttoooOk",
    ".kOOotOOtOOOk.",
    "..kOooooootk..",
    "...kkkkkkkk...",
]


def draw_sword(
    cv: Canvas,
    x: int,
    y: int,
    angle: str,
    pal: Dict[str, Tuple[int, int, int]],
) -> None:
    out = pal["o"]
    blade = pal["s"]
    hi = pal["S"]
    guard = pal["g"]
    hilt = pal["l"]

    if angle == "carry_down_right":
        for i in range(13):
            px, py = x + i, y + (i // 2)
            cv.put(px, py - 1, out)
            cv.put(px, py, hi if i % 2 == 0 else blade)
            cv.put(px, py + 1, out)
        cv.vline(x - 1, y - 2, y + 2, guard)
        cv.put(x - 2, y, hilt)
        cv.put(x - 3, y, hilt)
        cv.put(x - 4, y, guard)
    elif angle == "across_knees":
        for i in range(18):
            px, py = x + i, y - (i // 6)
            cv.put(px, py - 1, out)
            cv.put(px, py, hi if i > 3 else blade)
            cv.put(px, py + 1, out)
        cv.vline(x + 2, y - 2, y + 2, guard)
        cv.put(x + 1, y, hilt)
        cv.put(x, y, hilt)
        cv.put(x - 1, y, guard)
    elif angle == "planted_down_left":
        for i in range(15):
            px, py = x - (i // 3), y + i
            cv.put(px - 1, py, out)
            cv.put(px, py, hi)
            cv.put(px + 1, py, blade if i < 12 else out)
            cv.put(px + 2, py, out)
        cv.hline(x - 2, x + 2, y, guard)
        cv.vline(x, y - 3, y - 1, hilt)
        cv.put(x, y - 4, guard)
    elif angle == "planted_upright":
        for i in range(18):
            py = y + i
            cv.put(x - 1, py, out)
            cv.put(x, py, hi if i % 3 != 0 else blade)
            cv.put(x + 1, py, out)
        cv.hline(x - 2, x + 2, y, guard)
        cv.put(x - 3, y, out)
        cv.put(x + 3, y, out)
        cv.vline(x, y - 4, y - 1, hilt)
        cv.put(x, y - 5, guard)


# ==============================================================================
# SCENE 1: PAGI — Misty Sunrise Meadow (05:00 - 10:00 WIB)
# ==============================================================================
def build_pagi() -> List[Image.Image]:
    knight_pal = rgb_map({
        "o": "#302b3d",
        "s": "#9aa4b5",
        "S": "#e3c8bd",
        "d": "#636c82",
        "v": "#231f2e",
        "g": "#c7a474",
        "n": "#28324a",
        "b": "#586f93",
        "B": "#7c94b5",
        "c": "#47556f",
        "w": "#d6d0d6",
        "h": "#3e2e30",
        "l": "#7a5b52",
        "p": "#343b52",
    })
    cat_pal = rgb_map({
        "k": "#5a2b19",
        "o": "#df7b38",
        "O": "#f5ad62",
        "t": "#ad4b22",
        "c": "#f0dfc9",
        "e": "#351e18",
        "p": "#d98982",
    })

    far_hills = ridge_heights(W, 56, [(5.5, 0.017, 0.4), (3.0, 0.043, 1.9), (1.5, 0.09, 0.8)])
    mid_hills = ridge_heights(W, 66, [(4.0, 0.022, 2.2), (2.2, 0.055, 0.5)])
    fg_hills = ridge_heights(W, 74, [(2.0, 0.015, 1.1), (1.0, 0.038, 2.8)])

    frames = []
    for f in range(FRAMES):
        cv = Canvas(W, H)
        dithered_sky(cv, [
            (0, 14, "#595575"),
            (15, 29, "#896e8c"),
            (30, 44, "#be8f9a"),
            (45, 58, "#e3b29f"),
            (59, 68, "#f0cfa9"),
        ], dither_rows=7)

        cv.circle(254, 57, 13, hex_to_rgb("#f7e3c3"))
        cv.circle(254, 57, 10, hex_to_rgb("#fcefd5"))

        shift1 = (f * 2) % W
        shift2 = f % W
        draw_cumulus(cv, 38 + shift1, 14, [(10, 0, 5), (20, -2, 6), (29, 0, 4)], 36, hex_to_rgb("#d4a4ad"), hex_to_rgb("#ebd0c5"), hex_to_rgb("#9e7991"), 2)
        draw_cumulus(cv, 182 + shift2, 20, [(8, 0, 4), (18, -2, 5), (26, 1, 3)], 31, hex_to_rgb("#daaeb2"), hex_to_rgb("#f0d8c8"), hex_to_rgb("#a88396"), 2)
        draw_cumulus(cv, 268 + shift1, 11, [(6, 0, 3), (14, -1, 4), (21, 0, 3)], 24, hex_to_rgb("#c798a6"), hex_to_rgb("#e6c4bd"), hex_to_rgb("#94718a"), 2)

        fill_ridge(cv, far_hills, hex_to_rgb("#8d7b99"), rim_col=hex_to_rgb("#c7a2a8"))

        # Soft wispy drifting morning mist bands (clean horizontal wisps)
        mist_off = int(round(math.sin(2 * math.pi * f / FRAMES) * 6))
        mist_wisps = [
            (8 + mist_off, 58, 38),
            (54 - mist_off, 60, 26),
            (172 + mist_off, 59, 44),
            (218 - mist_off, 61, 34),
            (260 + mist_off, 58, 32),
            (110 + mist_off, 68, 28),
            (210 - mist_off, 69, 36),
        ]
        for wx, wy, ww in mist_wisps:
            cv.hline(wx, wx + ww, wy, hex_to_rgb("#dfd0cc"))
            if ww >= 28:
                cv.hline(wx + 6, wx + ww - 8, wy + 1, hex_to_rgb("#c8c0c4"))

        fill_ridge(cv, mid_hills, hex_to_rgb("#5f6b70"), rim_col=hex_to_rgb("#929394"))
        for px, ph in [(24, 20), (34, 15), (288, 22), (301, 16), (274, 12)]:
            draw_pine(cv, px, mid_hills[px] + 2, ph, hex_to_rgb("#49555e"), hex_to_rgb("#73797f"), hex_to_rgb("#3e404d"), light_side="right")

        # Subtle lower mist ribbon near grass horizon
        for wx, ww in [(18 - mist_off, 24), (162 + mist_off, 22), (278 - mist_off, 26)]:
            cv.hline(wx, wx + ww, 69, hex_to_rgb("#c8c0c4"))

        fill_ridge(cv, fg_hills, hex_to_rgb("#4c6158"), rim_col=hex_to_rgb("#7f8c7a"))
        for x in range(W):
            gy = fg_hills[x]
            if x > 180 and x % 2 == 0:
                cv.put(x, gy, hex_to_rgb("#a0a285"))
            path_y = 81 + int(round(math.sin(x * 0.025) * 1.4))
            cv.put(x, path_y, hex_to_rgb("#7a6e69"))
            cv.put(x, path_y + 1, hex_to_rgb("#8b7c73"))
            cv.put(x, path_y + 2, hex_to_rgb("#706663"))
            if x % 17 == 0:
                cv.put(x, path_y + 1, hex_to_rgb("#9e8f82"))
            # Soft grass blades overlapping trail edge naturally
            if x % 11 == 0:
                cv.put(x, path_y, hex_to_rgb("#4c6158"))
            if x % 13 == 0:
                cv.put(x, path_y + 2, hex_to_rgb("#435750"))

        for x in range(W):
            for y in range(88, H):
                cv.put(x, y, hex_to_rgb("#3c4e49") if BAYER4[y & 3][x & 3] < 9 else hex_to_rgb("#435750"))

        sway = 1 if 3 <= f <= 8 else 0
        for gx, gy, tall in [(14, 79, True), (46, 86, False), (68, 76, True), (156, 87, False), (192, 77, True), (222, 86, False), (254, 78, True), (296, 87, True)]:
            draw_grass_tuft(cv, gx, gy, hex_to_rgb("#374742"), hex_to_rgb("#6f806f"), sway=sway, tall=tall)
        for fx, fy in [(68, 74), (194, 75), (262, 87), (32, 89)]:
            cv.put(fx, fy, hex_to_rgb("#e5d5c8"))

        # Distant small weathered signpost
        cv.vline(272, 66, 75, hex_to_rgb("#453d44"))
        cv.vline(273, 66, 75, hex_to_rgb("#635758"))
        cv.hline(268, 276, 68, hex_to_rgb("#4f464b"))
        cv.hline(269, 276, 67, hex_to_rgb("#736462"))

        walk_idx = (f // 3) % 4
        bob = -1 if walk_idx in (1, 3) else 0
        kx, ky = 122, 52 + bob
        cv.ellipse_shadow(kx + 11, 82, 11, 2, hex_to_rgb("#544d52"))
        cv.ellipse_shadow(95, 82, 7, 1, hex_to_rgb("#544d52"))

        draw_sword(cv, kx + 11, ky + 16, "carry_down_right", knight_pal)
        cv.draw_sprite(KNIGHT_WALK_BASE_UPPER, knight_pal, kx, ky)
        cv.draw_sprite(KNIGHT_LEGS_WALK[walk_idx], knight_pal, kx, ky + len(KNIGHT_WALK_BASE_UPPER))

        cat_grid = CAT_TROT_A if (f // 2) % 2 == 0 else CAT_TROT_B
        cat_y = 71 + (1 if (f // 2) % 4 == 2 else 0)
        cv.draw_sprite(cat_grid, cat_pal, 86, cat_y)

        bx = (60 + f * 3) % W
        by = 28 + (1 if f % 6 < 3 else 0)
        cv.put(bx, by, hex_to_rgb("#6b5973"))
        cv.put(bx - 1, by - 1, hex_to_rgb("#6b5973"))
        cv.put(bx + 1, by - 1, hex_to_rgb("#6b5973"))

        frames.append(cv.to_image(SCALE))

    return quantize_frames_with_priority(
        frames,
        priority_colors=[cat_pal["o"], cat_pal["O"], cat_pal["t"], cat_pal["k"], knight_pal["b"], knight_pal["B"]],
        colors=32,
    )


# ==============================================================================
# SCENE 2: SIANG — Bright Quiet River (10:00 - 15:00 WIB)
# ==============================================================================
def build_siang() -> List[Image.Image]:
    knight_pal = rgb_map({
        "o": "#2c3447",
        "s": "#a5b2c2",
        "S": "#d9e3ed",
        "d": "#6e7c94",
        "v": "#202736",
        "g": "#bfa66f",
        "n": "#293954",
        "b": "#5876a0",
        "B": "#83a1c7",
        "c": "#4b607d",
        "w": "#dce2e8",
        "h": "#3b3230",
        "l": "#7a6354",
        "p": "#313c54",
    })
    cat_pal = rgb_map({
        "k": "#5a2b19",
        "o": "#df7b38",
        "O": "#f5ad62",
        "t": "#ad4b22",
        "c": "#f2e5d3",
        "e": "#351e18",
        "p": "#d98982",
    })

    far_hills = ridge_heights(W, 47, [(4.2, 0.014, 1.0), (2.2, 0.039, 2.4)])
    mid_bank = ridge_heights(W, 56, [(1.6, 0.02, 0.6), (0.8, 0.055, 1.7)])

    frames = []
    for f in range(FRAMES):
        cv = Canvas(W, H)
        dithered_sky(cv, [
            (0, 14, "#7ea3bf"),
            (15, 30, "#9abbd1"),
            (31, 44, "#b8d0dc"),
            (45, 58, "#d4e0e3"),
        ], dither_rows=7)

        shift = (f * 2) % W
        draw_cumulus(cv, 26 + shift, 13, [(12, 0, 5), (24, -3, 7), (35, -1, 5)], 44, hex_to_rgb("#dde5e8"), hex_to_rgb("#f0f4f4"), hex_to_rgb("#b2c4cf"), 2)
        draw_cumulus(cv, 156 + (f % W), 20, [(11, 0, 5), (23, -4, 7), (37, -1, 6), (46, 1, 4)], 52, hex_to_rgb("#d9e3e6"), hex_to_rgb("#f0f4f4"), hex_to_rgb("#aec2ce"), 2)
        draw_cumulus(cv, 268 + shift, 11, [(9, 0, 4), (19, -2, 5), (27, 0, 3)], 31, hex_to_rgb("#dde5e8"), hex_to_rgb("#f0f4f4"), hex_to_rgb("#b2c4cf"), 2)

        fill_ridge(cv, far_hills, hex_to_rgb("#88a0a8"), rim_col=hex_to_rgb("#a8bcc2"))
        fill_ridge(cv, mid_bank, hex_to_rgb("#5e7b6b"), rim_col=hex_to_rgb("#7e9985"))
        for px, ph in [(16, 15), (27, 11), (208, 17), (221, 13), (294, 19), (308, 13)]:
            draw_pine(cv, px, mid_bank[px] + 1, ph, hex_to_rgb("#4e6a5f"), hex_to_rgb("#718d7e"), hex_to_rgb("#42494a"))

        # Wide quiet river
        for y in range(58, 83):
            col = hex_to_rgb("#7a9fb0") if y < 64 else (hex_to_rgb("#688fa4") if y < 72 else hex_to_rgb("#557c94"))
            cv.hline(0, W - 1, y, col)
            if y in (63, 71):
                nxt = hex_to_rgb("#688fa4") if y == 63 else hex_to_rgb("#557c94")
                for x in range(W):
                    if BAYER4[y & 3][x & 3] < 8:
                        cv.put(x, y, nxt)

        # Gentle animated water shimmer lines (drawn BEFORE foreground bank & reeds)
        shimmer_specs = [
            (44, 61, 10), (74, 65, 14), (180, 62, 12), (218, 68, 16),
            (268, 64, 11), (192, 74, 14), (242, 76, 12), (292, 72, 9),
            (54, 67, 8), (110, 61, 9), (204, 66, 8), (255, 70, 11),
        ]
        for i, (sx, sy, sw) in enumerate(shimmer_specs):
            off = int(round(math.sin(2 * math.pi * (f + i * 2) / FRAMES) * 3))
            c = hex_to_rgb("#b7d2db") if (f + i) % 3 != 0 else hex_to_rgb("#8cb0c2")
            cv.hline(sx + off, sx + off + sw, sy, c)

        # Far shore reeds
        for rx in (12, 15, 224, 228, 232, 286, 290):
            cv.vline(rx, 55, 58, hex_to_rgb("#4e6a59"))

        # Near grassy riverbank
        for x in range(W):
            if x < 165:
                by = 70 + int(round(math.sin(x * 0.025) * 2))
            elif x < 215:
                t = (x - 165) / 50.0
                by = int(round(70 + t * 14))
            else:
                by = 84 + int(round(math.sin(x * 0.04) * 1.5))
            cv.put(x, by - 1, hex_to_rgb("#8fa883"))
            cv.put(x, by, hex_to_rgb("#688565"))
            cv.put(x, by + 1, hex_to_rgb("#567058"))
            for y in range(by + 2, H):
                cv.put(x, y, hex_to_rgb("#3e5548") if (y > by + 6 and BAYER4[y & 3][x & 3] < 8) else hex_to_rgb("#4b6654"))
            if x in (176, 188, 206, 234, 260):
                cv.hline(x, x + 2, by, hex_to_rgb("#7d7870"))
                cv.put(x + 1, by - 1, hex_to_rgb("#a09a8f"))

        # Foreground swaying reeds
        sway = 1 if 4 <= f <= 9 else 0
        for rx, ry, h in [(168, 72, 10), (171, 74, 12), (25, 73, 9), (28, 72, 11), (275, 85, 9), (279, 86, 11)]:
            cv.vline(rx, ry - h // 2, ry, hex_to_rgb("#3b5244"))
            cv.vline(rx + sway, ry - h, ry - h // 2, hex_to_rgb("#5c7d63"))
            cv.put(rx + sway, ry - h, hex_to_rgb("#6b5642"))

        # Mossy boulder + ground contact shadows
        cv.ellipse_shadow(115, 75, 13, 5, hex_to_rgb("#5c6368"))
        cv.ellipse_shadow(114, 73, 11, 3, hex_to_rgb("#7d858a"))
        cv.hline(107, 121, 71, hex_to_rgb("#96a1a6"))
        cv.ellipse_shadow(112, 79, 17, 2, hex_to_rgb("#374a40"))
        cv.ellipse_shadow(145, 79, 6, 1, hex_to_rgb("#374a40"))

        # Kite shield leaning snugly against boulder right beside knight
        cv.draw_sprite(KITE_SHIELD, knight_pal, 98, 65)

        breath = 1 if 6 <= f <= 11 else 0
        cv.draw_sprite(KNIGHT_SIT_RIVER, knight_pal, 104, 52 + breath)
        draw_sword(cv, 112, 70 + breath, "across_knees", knight_pal)

        if f == 7:
            cat_grid = CAT_SIT_BLINK
        elif 3 <= f <= 5:
            cat_grid = CAT_SIT_TAIL
        else:
            cat_grid = CAT_SIT_A
        cv.draw_sprite(cat_grid, cat_pal, 138, 68)

        draw_grass_tuft(cv, 54, 86, hex_to_rgb("#364a3f"), hex_to_rgb("#6f8f71"), sway=sway, tall=True)
        draw_grass_tuft(cv, 84, 89, hex_to_rgb("#364a3f"), hex_to_rgb("#6f8f71"), sway=sway, tall=False)
        draw_grass_tuft(cv, 240, 91, hex_to_rgb("#364a3f"), hex_to_rgb("#6f8f71"), sway=sway, tall=True)

        mx = 180 + int(round(math.sin(2 * math.pi * f / FRAMES) * 8))
        my = 66 + (f % 4) // 2
        cv.put(mx, my, hex_to_rgb("#e5ece8"))

        frames.append(cv.to_image(SCALE))

    return quantize_frames_with_priority(
        frames,
        priority_colors=[cat_pal["o"], cat_pal["O"], cat_pal["t"], cat_pal["k"], knight_pal["b"], knight_pal["B"]],
        colors=32,
    )


# ==============================================================================
# SCENE 3: SORE — Golden-Hour Hilltop Meadow (15:00 - 18:00 WIB)
# ==============================================================================
def build_sore() -> List[Image.Image]:
    knight_pal = rgb_map({
        "o": "#302633",
        "s": "#8d8999",
        "S": "#e8ba82",
        "d": "#595569",
        "v": "#241b26",
        "g": "#cfa163",
        "n": "#292d45",
        "b": "#4b5d80",
        "B": "#7585a3",
        "c": "#3b435c",
        "w": "#e3ceb8",
        "h": "#3d2a26",
        "l": "#7a5342",
        "p": "#363042",
    })
    cat_pal = rgb_map({
        "k": "#5a2716",
        "o": "#e8782e",
        "O": "#ffba63",
        "t": "#ad4518",
        "c": "#f2dec4",
        "e": "#2e1a14",
        "p": "#d98982",
    })

    far_ridge = ridge_heights(W, 56, [(5.0, 0.015, 0.3), (2.4, 0.042, 1.4)])
    mid_ridge = ridge_heights(W, 65, [(3.5, 0.019, 2.5), (1.8, 0.052, 0.8)])
    hill_top = []
    for x in range(W):
        t = (x - 196) / 108.0
        bump = math.exp(-(t * t) * 1.3) * 13.0
        hill_top.append(int(round(75 - bump + math.sin(x * 0.03) * 1.2)))

    frames = []
    for f in range(FRAMES):
        cv = Canvas(W, H)
        dithered_sky(cv, [
            (0, 14, "#4b415e"),
            (15, 28, "#7d5466"),
            (29, 43, "#b36f5d"),
            (44, 56, "#d99b66"),
            (57, 66, "#ecc785"),
        ], dither_rows=7)

        cv.circle(64, 52, 14, hex_to_rgb("#f0d399"))
        cv.circle(64, 52, 10, hex_to_rgb("#fae5b8"))

        shift = f % W
        draw_cumulus(cv, 12 + shift, 17, [(12, 0, 4), (24, -2, 5), (36, 0, 3)], 44, hex_to_rgb("#c47d68"), hex_to_rgb("#e8b07b"), hex_to_rgb("#7a4c5b"), 2)
        draw_cumulus(cv, 148 + (f * 2) % W, 23, [(13, 0, 4), (26, -3, 6), (40, -1, 4)], 50, hex_to_rgb("#bd7864"), hex_to_rgb("#e0a675"), hex_to_rgb("#754857"), 2)
        draw_cumulus(cv, 246 + shift, 15, [(8, 0, 3), (18, -2, 4), (27, 0, 3)], 32, hex_to_rgb("#9e6466"), hex_to_rgb("#d49674"), hex_to_rgb("#664053"), 2)

        fill_ridge(cv, far_ridge, hex_to_rgb("#634c54"), rim_col=hex_to_rgb("#a87b65"))
        fill_ridge(cv, mid_ridge, hex_to_rgb("#4f4842"), rim_col=hex_to_rgb("#8f7857"))
        fill_ridge(cv, hill_top, hex_to_rgb("#424034"), rim_col=hex_to_rgb("#a3834f"))

        for x in range(W):
            hy = hill_top[x]
            if 90 < x < 290:
                cv.put(x, hy + 1, hex_to_rgb("#75633f"))
            for y in range(hy + 5, H):
                if y > hy + 12 and BAYER4[y & 3][x & 3] < 9:
                    cv.put(x, y, hex_to_rgb("#2e2e28"))
                elif BAYER4[y & 3][x & 3] < 6:
                    cv.put(x, y, hex_to_rgb("#38372e"))

        # Long dramatic rightward shadows anchored at feet
        kx, ky = 186, hill_top[196] - 29
        foot_y = hill_top[198] + 2
        for dx in range(0, 56):
            sy = foot_y + int(dx * 0.14)
            cv.put(196 + dx, sy, hex_to_rgb("#2b2824"))
            cv.put(196 + dx, sy + 1, hex_to_rgb("#2b2824"))
            if dx < 30:
                cv.put(196 + dx, sy - 1, hex_to_rgb("#2b2824"))
        for dx in range(0, 26):
            sy = hill_top[220] + 2 + int(dx * 0.14)
            cv.put(222 + dx, sy, hex_to_rgb("#2b2824"))

        # Lonely weathered fence post
        fpx = 282
        fpy = hill_top[fpx]
        cv.vline(fpx, fpy - 10, fpy + 1, hex_to_rgb("#362b27"))
        cv.vline(fpx - 1, fpy - 10, fpy + 1, hex_to_rgb("#6e533e"))
        cv.hline(fpx - 5, fpx + 2, fpy - 7, hex_to_rgb("#42332c"))
        for dx in range(0, 20):
            cv.put(fpx + dx, fpy + 1 + dx // 7, hex_to_rgb("#2b2824"))

        sway = 1 if 3 <= f <= 8 else 0
        for gx in (28, 72, 108, 144, 166, 240, 262, 298):
            gy = hill_top[gx] + 2
            draw_grass_tuft(cv, gx, gy, hex_to_rgb("#2b2a22"), hex_to_rgb("#9c7f4d"), sway=sway, tall=(gx % 4 == 0))
            if gx in (144, 240, 262):
                draw_grass_tuft(cv, gx + 4, gy + 6, hex_to_rgb("#2b2a22"), hex_to_rgb("#735f3c"), sway=sway, tall=True)

        breath = 1 if 6 <= f <= 11 else 0
        cv.draw_sprite(KNIGHT_STAND_SORE, knight_pal, kx, ky + breath)
        draw_sword(cv, kx + 12, ky + 16 + breath, "planted_down_left", knight_pal)

        if f == 8:
            cat_grid = CAT_SIT_BLINK
        elif 2 <= f <= 4:
            cat_grid = CAT_SIT_TAIL
        else:
            cat_grid = CAT_SIT_A
        cv.draw_sprite(cat_grid, cat_pal, 214, hill_top[220] - 9, flip_x=True)

        for bi, (bx0, by0) in enumerate([(106, 28), (118, 25), (128, 30)]):
            bx = (bx0 + f) % W
            flap = -1 if (f + bi * 2) % 6 < 3 else 0
            cv.put(bx, by0, hex_to_rgb("#543d4c"))
            cv.put(bx - 1, by0 + flap, hex_to_rgb("#543d4c"))
            cv.put(bx + 1, by0 + flap, hex_to_rgb("#543d4c"))

        frames.append(cv.to_image(SCALE))

    return quantize_frames_with_priority(
        frames,
        priority_colors=[cat_pal["o"], cat_pal["O"], cat_pal["t"], cat_pal["k"], knight_pal["b"], knight_pal["B"]],
        colors=32,
    )


# ==============================================================================
# SCENE 4: MALAM — Dark Starry Forest Campfire (18:00 - 05:00 WIB)
# ==============================================================================
def build_malam() -> List[Image.Image]:
    knight_pal = rgb_map({
        "o": "#1c2233",
        "s": "#6e798f",
        "S": "#e0a96e",
        "d": "#444d63",
        "v": "#181c29",
        "g": "#b58b52",
        "n": "#1f273d",
        "b": "#3b4c6e",
        "B": "#5d7196",
        "c": "#2c3650",
        "w": "#bdad9e",
        "h": "#2b2021",
        "l": "#6b4738",
        "p": "#282e45",
    })
    cat_pal = rgb_map({
        "k": "#4d2316",
        "o": "#df7835",
        "O": "#f7b363",
        "t": "#9c401c",
        "c": "#efd8bd",
        "e": "#2e1a14",
        "p": "#cf867a",
    })

    stars = [
        (18, 9, True), (42, 22, False), (78, 12, False), (98, 26, True),
        (118, 8, False), (138, 19, False), (156, 11, True), (178, 24, False),
        (198, 9, False), (216, 18, True), (238, 12, False), (264, 21, False),
        (288, 10, False), (304, 24, False), (132, 34, False), (172, 38, False),
        (206, 33, False), (86, 36, False), (246, 34, False),
    ]
    fireflies = [
        (76, 62, 0.0), (96, 54, 1.4), (224, 58, 2.7), (246, 64, 4.1), (208, 48, 5.2),
    ]

    # Organic licking multi-tongue campfire sprites (9 x 12)
    flame_pal = rgb_map({
        "r": "#c95226",
        "o": "#e67c35",
        "y": "#f5bd5b",
        "w": "#fceab2",
    })
    FLAMES = [
        [
            "....r....",
            "...ro....",
            "...ro.r..",
            "..roo.ro.",
            "..rooro..",
            ".rooyoor.",
            ".royyyoo.",
            "rroywyoor",
            "rooywyoor",
            "rooywyoor",
            ".rooyoor.",
            "..rrrrr..",
        ],
        [
            "...r.....",
            "...ro....",
            "..roo..r.",
            "..roor.o.",
            "..royoro.",
            ".rooyyor.",
            ".royyyoo.",
            "rroywyoor",
            "rooywyoor",
            "rroywyoor",
            ".rooyoor.",
            "..rrrrr..",
        ],
        [
            ".....r...",
            "....ro...",
            "..r.ro...",
            "..oroo...",
            "..rooyro.",
            ".rooyyor.",
            ".rooyyyo.",
            "rroywyoor",
            "rooywyoor",
            "rooywyoor",
            ".rooyoor.",
            "..rrrrr..",
        ],
        [
            "....r....",
            "...roo...",
            "...roo...",
            "..rroor..",
            ".rooyoor.",
            ".rooyyor.",
            ".royyyoo.",
            "rroywyoor",
            "rooywyoor",
            "rroywyoor",
            ".rooyoor.",
            "..rrrrr..",
        ],
    ]

    frames = []
    for f in range(FRAMES):
        cv = Canvas(W, H)
        dithered_sky(cv, [
            (0, 18, "#1b2238"),
            (19, 38, "#242e48"),
            (39, 56, "#313e5c"),
            (57, 70, "#3b4c66"),
        ], dither_rows=8)

        # Clean crescent moon that never erases dithered sky pixels
        cv.crescent(54, 18, 6, 3, -1, 5, hex_to_rgb("#d6dce6"))

        for si, (sx, sy, big) in enumerate(stars):
            phase = (f + si * 2) % FRAMES
            if phase in (0, 1):
                c = hex_to_rgb("#a0aec7")
            elif phase in (5, 6) and big:
                c = hex_to_rgb("#f0f0e6")
                cv.put(sx - 1, sy, hex_to_rgb("#8898b5"))
                cv.put(sx + 1, sy, hex_to_rgb("#8898b5"))
                cv.put(sx, sy - 1, hex_to_rgb("#8898b5"))
                cv.put(sx, sy + 1, hex_to_rgb("#8898b5"))
            else:
                c = hex_to_rgb("#d3dae6")
            cv.put(sx, sy, c)

        # Distant pine treeline
        for px in range(0, W, 16):
            ph = 18 + (px * 7 % 14)
            draw_pine(cv, px + 6, 70, ph, hex_to_rgb("#242f3d"), hex_to_rgb("#364559"), hex_to_rgb("#1f2430"))

        # Ground floor with full-width smooth campfire falloff (no clipping box!)
        fx, fy = 184, 80
        pulse = (f % 4) in (0, 1)
        inner_r = 15 if pulse else 13
        mid_r = 30 if pulse else 27
        outer_r = 52 if pulse else 48
        for y in range(68, H):
            for x in range(W):
                base_col = hex_to_rgb("#1d2528") if (y >= 78 and BAYER4[y & 3][x & 3] < 8) else hex_to_rgb("#242d2f")
                dx = (x - fx) * 0.72
                dy = (y - fy) * 1.9
                d = math.sqrt(dx * dx + dy * dy)
                if d <= inner_r:
                    col = hex_to_rgb("#6e4c36")
                elif d <= mid_r:
                    col = hex_to_rgb("#4f3b32") if BAYER4[y & 3][x & 3] < 10 else hex_to_rgb("#383130")
                elif d <= outer_r:
                    t = 1.0 - (d - mid_r) / max(1.0, outer_r - mid_r)
                    col = hex_to_rgb("#383130") if BAYER4[y & 3][x & 3] < t * 12 else base_col
                else:
                    col = base_col
                cv.put(x, y, col)

        # Asymmetric framing forest pines
        for px, base_y, ph in [(8, 80, 50), (26, 76, 36), (47, 74, 30), (69, 72, 24), (246, 72, 27), (267, 75, 39), (291, 80, 53), (313, 77, 36)]:
            side = "right" if px < 160 else "left"
            draw_pine(cv, px, base_y, ph, hex_to_rgb("#1d272b"), hex_to_rgb("#2e3f45"), hex_to_rgb("#241f24"), light_side=side)

        # Fallen mossy log behind knight
        cv.rect(108, 69, 152, 79, hex_to_rgb("#3d2d28"))
        cv.hline(109, 151, 69, hex_to_rgb("#544035"))
        cv.hline(109, 151, 70, hex_to_rgb("#4b5944"))
        cv.hline(118, 134, 71, hex_to_rgb("#42503e"))
        cv.rect(150, 70, 154, 78, hex_to_rgb("#5e4334"))
        cv.rect(152, 72, 153, 76, hex_to_rgb("#453129"))

        cv.ellipse_shadow(134, 81, 22, 2, hex_to_rgb("#1b1f26"))

        # Sword planted firmly in forest earth + tiny mound pixels
        draw_sword(cv, 108, 64, "planted_upright", knight_pal)
        cv.hline(106, 110, 81, hex_to_rgb("#302826"))
        # Kite shield grounded cleanly next to log/leg
        cv.draw_sprite(KITE_SHIELD, knight_pal, 113, 67)

        breath = 1 if 6 <= f <= 11 else 0
        cv.draw_sprite(KNIGHT_DOZE_MALAM, knight_pal, 120, 56 + breath)

        cat_grid = CAT_CURLED_B if 5 <= f <= 10 else CAT_CURLED_A
        cv.draw_sprite(cat_grid, cat_pal, 146, 73)

        # Campfire stone ring + crossed logs + organic flickering flame
        for sx in (176, 179, 182, 186, 189, 192):
            cv.hline(sx, sx + 2, 81, hex_to_rgb("#4e525c"))
            cv.put(sx + 1, 80, hex_to_rgb("#6e6560"))
        cv.hline(179, 189, 79, hex_to_rgb("#422a21"))
        cv.hline(180, 188, 78, hex_to_rgb("#633e2d"))
        cv.draw_sprite(FLAMES[f % 4], flame_pal, 180, 68)

        # Rising sparks
        for sp_i in range(4):
            t = ((f + sp_i * 3) % FRAMES) / FRAMES
            spx = 184 + int(round(math.sin(t * 2 * math.pi + sp_i * 1.7) * 5))
            spy = int(round(68 - t * 24))
            if t < 0.88:
                cv.put(spx, spy, hex_to_rgb("#f5bd5b") if t < 0.5 else hex_to_rgb("#c76336"))

        # Drifting fireflies
        for fi, (ffx, ffy, ph) in enumerate(fireflies):
            ang = 2 * math.pi * f / FRAMES + ph
            x = ffx + int(round(math.cos(ang) * 4))
            y = ffy + int(round(math.sin(ang * 2) * 2))
            glow = (f + fi * 2) % 6 in (0, 1, 2)
            cv.put(x, y, hex_to_rgb("#d9e38a") if glow else hex_to_rgb("#6e7d52"))

        frames.append(cv.to_image(SCALE))

    return quantize_frames_with_priority(
        frames,
        priority_colors=[cat_pal["o"], cat_pal["O"], cat_pal["t"], cat_pal["k"], flame_pal["w"], flame_pal["y"]],
        colors=32,
    )


def save_gif(frames: List[Image.Image], path: Path) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    frames[0].save(
        path,
        save_all=True,
        append_images=frames[1:],
        duration=FRAME_MS,
        loop=0,
        optimize=True,
        disposal=2,
    )
    return path.stat().st_size


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate pixel-art medieval scene GIFs.")
    parser.add_argument("--preview", action="store_true", help="Also write static PNG previews.")
    args = parser.parse_args()

    builders = {
        "pagi": build_pagi,
        "siang": build_siang,
        "sore": build_sore,
        "malam": build_malam,
    }

    for name, fn in builders.items():
        frames = fn()
        out = SCENES_DIR / f"{name}.gif"
        size = save_gif(frames, out)
        kb = size / 1024
        # Verify exact unique colors in frame 0
        rgb0 = frames[0].convert("RGB")
        n_colors = len(set(rgb0.get_flattened_data() if hasattr(rgb0, "get_flattened_data") else rgb0.getdata()))
        status = "OK" if size < 1024 * 1024 else "WARN>1MB"
        print(f"{name:5s} -> {out} ({kb:.1f} KB, {len(frames)} frames, {n_colors} colors, {status})")
        if args.preview:
            PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
            rgb0.save(PREVIEW_DIR / f"{name}.png")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
