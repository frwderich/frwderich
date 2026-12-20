#!/usr/bin/env python3
"""Generate crisp pixel-art SVG UI elements from profile.config.yml.

All SVGs strictly use shape-rendering="crispEdges", limited muted medieval
palettes, darker-hue pixel outlines (no pure #000000), and zero external font deps.
"""

from __future__ import annotations

from pathlib import Path
from typing import Dict, List, Sequence, Tuple
import xml.sax.saxutils as sx

import yaml

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "profile.config.yml"
UI_DIR = ROOT / "assets" / "ui"

FONT_STACK = "'Silkscreen', 'Press Start 2P', ui-monospace, 'Cascadia Mono', 'Courier New', monospace"

# 12x12 pixel icon grids
ICONS_12: Dict[str, Tuple[List[str], Dict[str, str]]] = {
    "sword": (
        [
            ".........oo.",
            "........oSSo",
            ".......oSsd.",
            "......oSsd..",
            "..o..oSsd...",
            "..ooosSd....",
            "...oggo.....",
            "..olhgo.....",
            ".olho.o.....",
            "ogho........",
            "oo..........",
            "............",
        ],
        {"o": "#272d3f", "S": "#d4dde8", "s": "#92a0b5", "d": "#5f6c82", "g": "#cfa263", "l": "#8a6049", "h": "#4a332b"},
    ),
    "shield": (
        [
            "..oooooooo..",
            ".oSBBBBBBdo.",
            ".oSBwwwwBdo.",
            ".oSBwggwBdo.",
            ".oSBwwwwBdo.",
            ".oSBBBBBBdo.",
            ".oSbbBBbbdo.",
            "..oSbBBbdo..",
            "..oSbBBbdo..",
            "...oSbbdo...",
            "....oBdo....",
            ".....oo.....",
        ],
        {"o": "#242c42", "S": "#9db2cf", "B": "#6b86ad", "b": "#4b6285", "d": "#354663", "w": "#dbd4c8", "g": "#cfa263"},
    ),
    "scroll": (
        [
            "..oooooooo..",
            ".oPPppppppo.",
            ".oPpppppppo.",
            "..opwwwwwpo.",
            "..opptttppo.",
            "..opwwwwwpo.",
            "..oppttttpo.",
            "..opwwwwwpo.",
            ".oPpppppppo.",
            ".oPpppppppo.",
            "..oooooooo..",
            "............",
        ],
        {"o": "#4a382c", "P": "#e8d8b7", "p": "#ccb68f", "w": "#efe6d0", "t": "#8c7258"},
    ),
    "tower": (
        [
            ".oo.oooo.oo.",
            ".oS.oSSo.So.",
            ".oSsoSSosSo.",
            "..oSssssSo..",
            "..oSsoosSo..",
            "..oSsddsSo..",
            "..oSssssSo..",
            "..oSssssSo..",
            ".oSssddssSo.",
            ".oSssddssSo.",
            ".osssddssso.",
            ".oooooooooo.",
        ],
        {"o": "#2a2d3d", "S": "#a6b0bf", "s": "#778194", "d": "#474d5e"},
    ),
    "banner": (
        [
            ".oo.........",
            ".ogoooooo...",
            ".ogBBwBBoo..",
            ".ogBwggwBoo.",
            ".ogBBwBBoo..",
            ".ogBBBBoo...",
            ".ogBBoo.....",
            ".ogoo.......",
            ".ogo........",
            ".ogo........",
            ".ogo........",
            ".ooo........",
        ],
        {"o": "#262c40", "g": "#cfa263", "B": "#6b86ad", "w": "#dfd6c7"},
    ),
    "vault": (
        [
            "............",
            "..oooooooo..",
            ".oLlllllLdo.",
            "oLllgggglllo",
            "oLllgSSglllo",
            "oooooooooooo",
            "oDllggggllDo",
            "oDllgwwgllDo",
            "oDllllllllDo",
            ".oDDllllDDo.",
            "..oooooooo..",
            "............",
        ],
        {"o": "#30241d", "L": "#a6754e", "l": "#7d5336", "D": "#543624", "g": "#cfa263", "S": "#e8d19e", "w": "#2b201b"},
    ),
    "satchel": (
        [
            "....oooo....",
            "...o.oo.o...",
            "..oooooooo..",
            ".oLllllllLo.",
            ".oLllggllLo.",
            ".oLLggggLLo.",
            ".ollllllllo.",
            ".olllgglllo.",
            ".oDllllllDo.",
            ".oDDllllDDo.",
            "..oooooooo..",
            "............",
        ],
        {"o": "#362720", "L": "#c48c5a", "l": "#91623d", "D": "#664329", "g": "#d9b06a"},
    ),
    "portfolio": (
        [
            "............",
            ".oooooooooo.",
            "oSSsssssssso",
            "osggssggggso",
            "oooooooooooo",
            "oBwwwwwwwwBo",
            "oBwBBBBBBwBo",
            "oBwwwwwwwwBo",
            "oBwBBwwBBwBo",
            "oBwwwwwwwwBo",
            ".oooooooooo.",
            "............",
        ],
        {"o": "#252c40", "S": "#a6b4c7", "s": "#6e7c94", "g": "#cfa263", "B": "#5876a0", "w": "#e3dccf"},
    ),
    "linkedin": (
        [
            "............",
            ".oooooooooo.",
            "oBBBBBBBBBB.",
            "oBwwBBBBBBBo",
            "oBwwBBBBBBBo",
            "oBBBBBBBBBB.",
            "oBwwBwwwwwBo",
            "oBwwBwwBBwBo",
            "oBwwBwwBBwBo",
            "oBwwBwwBBwBo",
            ".oooooooooo.",
            "............",
        ],
        {"o": "#1f2e47", "B": "#4f74a6", "w": "#e6e0d5"},
    ),
    "email": (
        [
            "............",
            "............",
            ".oooooooooo.",
            "oPwwwwwwwwPo",
            "oPwoowwoowPo",
            "oPwwoooowwPo",
            "oPwwwowwwwPo",
            "oPwwwwwwwwPo",
            "oPPPPPPPPPPo",
            ".oooooooooo.",
            "............",
            "............",
        ],
        {"o": "#3b2c26", "P": "#d9c29c", "w": "#ede2cc"},
    ),
    "instagram": (
        [
            "............",
            ".oooooooooo.",
            "oRRRRRRRRRRo",
            "oRwwwwwwRwo.",
            "oRwRoooRwRRo",
            "oRwRoRRoRwRo",
            "oRwRoRRoRwRo",
            "oRwRoooRwRRo",
            "oRwwwwwwwRRo",
            "oRRRRRRRRRRo",
            ".oooooooooo.",
            "............",
        ],
        {"o": "#422731", "R": "#b56978", "w": "#eddcc9"},
    ),
    "youtube": (
        [
            "............",
            "............",
            ".oooooooooo.",
            "oRRRRRRRRRRo",
            "oRRRRwRRRRRo",
            "oRRRRwwRRRRo",
            "oRRRRwwwRRRo",
            "oRRRRwwRRRRo",
            "oRRRRwRRRRRo",
            ".oooooooooo.",
            "............",
            "............",
        ],
        {"o": "#402124", "R": "#b84e4e", "w": "#f0e3d5"},
    ),
    "tiktok": (
        [
            "............",
            ".oooooooooo.",
            "oDDDDDDwwDDo",
            "oDDDDDDwcwDo",
            "oDDDDDDwDDDo",
            "oDDDDDDwDDDo",
            "oDDDwwwwwDDo",
            "oDDwccwDDDD.",
            "oDDDwwDDDDDo",
            "oDDDDDDDDDDo",
            ".oooooooooo.",
            "............",
        ],
        {"o": "#1d222e", "D": "#323a4f", "w": "#e3e6ed", "c": "#7ab8b8"},
    ),
    "cat": (
        [
            "..o..o......",
            ".opo.po.....",
            ".oOoooOo....",
            ".oOoeoOo....",
            ".ooccoOo..o.",
            ".oootoOo.oOo",
            "oOOttoOooOOo",
            "oOoooOooooOo",
            "oOocoooocOo.",
            ".occo..cco..",
            ".oooo..oooo.",
            "............",
        ],
        {"o": "#5c2b1a", "O": "#e0803f", "t": "#ad4f25", "c": "#f0dac0", "e": "#2e1a14", "p": "#d98f86"},
    ),
}

# 12x12 medal centerpiece motifs
MEDAL_GLYPHS: Dict[str, List[str]] = {
    "pull-shark": [
        ".....g......",
        "....ggg.....",
        "...ggggg....",
        "..g..g..g...",
        "..gg.g.gg...",
        "..ggggggg...",
        "...gg.gg....",
        "....ggg.....",
    ],
    "yolo": [
        "...ggggg....",
        "..g.....g...",
        "..g.g.g.g...",
        "..g..g..g...",
        "...ggggg....",
        ".....g......",
        "...ggggg....",
        "............",
    ],
    "quickdraw": [
        ".....gg.....",
        "....gg......",
        "...ggg......",
        "..gggggg....",
        ".....gg.....",
        "....gg......",
        "...gg.......",
        "............",
    ],
    "pair-extraordinaire": [
        "..gg...gg...",
        "..gg...gg...",
        ".gggg.gggg..",
        ".gggg.gggg..",
        "..gg...gg...",
        ".ggggggggg..",
        "ggggggggggg.",
        "............",
    ],
    "starstruck": [
        ".....g......",
        "....ggg.....",
        ".ggggggggg..",
        "..ggggggg...",
        "...ggggg....",
        "..gg...gg...",
        ".gg.....gg..",
        "............",
    ],
    "galaxy-brain": [
        "...ggggg....",
        "..g.g.g.g...",
        ".ggggggggg..",
        ".g.gg.gg.g..",
        ".ggggggggg..",
        "..g..g..g...",
        "...ggggg....",
        "............",
    ],
}


def render_grid_rects(grid: Sequence[str], pal: Dict[str, str], ox: int, oy: int, px: int) -> str:
    parts = []
    for ri, row in enumerate(grid):
        for ci, ch in enumerate(row):
            if ch in (".", " "):
                continue
            col = pal.get(ch)
            if col:
                parts.append(f'<rect x="{ox + ci * px}" y="{oy + ri * px}" width="{px}" height="{px}" fill="{col}"/>')
    return "".join(parts)


def make_svg(w: int, h: int, body: str, title: str = "") -> str:
    t = f"<title>{sx.escape(title)}</title>" if title else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}" shape-rendering="crispEdges" role="img">'
        f"{t}{body}</svg>\n"
    )


def write_divider() -> None:
    w, h = 820, 18
    cx = w // 2
    parts = [
        # Outer subtle rule
        f'<rect x="16" y="8" width="{cx - 48}" height="2" fill="#465269"/>',
        f'<rect x="16" y="8" width="{cx - 48}" height="1" fill="#6b7a96"/>',
        f'<rect x="{cx + 32}" y="8" width="{cx - 48}" height="2" fill="#465269"/>',
        f'<rect x="{cx + 32}" y="8" width="{cx - 48}" height="1" fill="#6b7a96"/>',
        # End rivets
        '<rect x="8" y="6" width="6" height="6" fill="#2a3142"/>',
        '<rect x="10" y="8" width="2" height="2" fill="#cfa263"/>',
        f'<rect x="{w - 14}" y="6" width="6" height="6" fill="#2a3142"/>',
        f'<rect x="{w - 12}" y="8" width="2" height="2" fill="#cfa263"/>',
        # Center tiny pixel crest / diamond + sword guard
        f'<rect x="{cx - 24}" y="8" width="48" height="2" fill="#8b9ab5"/>',
        f'<rect x="{cx - 10}" y="4" width="20" height="10" fill="#242b3d"/>',
        f'<rect x="{cx - 8}" y="6" width="16" height="6" fill="#4a5b7a"/>',
        f'<rect x="{cx - 6}" y="8" width="12" height="2" fill="#d9b372"/>',
        f'<rect x="{cx - 2}" y="2" width="4" height="14" fill="#d9b372"/>',
        f'<rect x="{cx - 1}" y="4" width="2" height="10" fill="#f0d8a8"/>',
        # Flanking tiny dots
        f'<rect x="{cx - 28}" y="7" width="4" height="4" fill="#6d7c96"/>',
        f'<rect x="{cx + 24}" y="7" width="4" height="4" fill="#6d7c96"/>',
    ]
    (UI_DIR / "divider.svg").write_text(make_svg(w, h, "".join(parts), "Medieval pixel divider"), encoding="utf-8")


def write_icons() -> None:
    for name, (grid, pal) in ICONS_12.items():
        body = render_grid_rects(grid, pal, 0, 0, 2)
        (UI_DIR / f"icon-{name}.svg").write_text(make_svg(24, 24, body, name), encoding="utf-8")


def write_health_bar(idx: int, done: int, total: int, title: str) -> str:
    total = max(1, total)
    done = max(0, min(done, total))
    seg_w, seg_h, gap = 22, 12, 3
    pad_l, pad_r, pad_t = 28, 10, 5
    bar_w = total * seg_w + (total - 1) * gap
    w = pad_l + bar_w + pad_r + 52
    h = 22

    # Choose muted medieval fill color
    ratio = done / total
    if ratio >= 0.75:
        fill_main, fill_hi = "#5c8c69", "#83b58c"
    elif ratio >= 0.4:
        fill_main, fill_hi = "#b88a4c", "#dbaf6e"
    elif ratio > 0:
        fill_main, fill_hi = "#5876a0", "#82a1c9"
    else:
        fill_main, fill_hi = "#434c61", "#58627a"

    parts = [
        # Pixel frame
        f'<rect x="0" y="0" width="{w}" height="{h}" fill="#222838"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="{h - 4}" fill="#2d354a"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="2" fill="#46526e"/>',
        f'<rect x="2" y="{h - 4}" width="{w - 4}" height="2" fill="#1b202e"/>',
    ]
    # Mini shield/heart pixel icon on left
    heart = [
        ".oo.oo.",
        "oRRoRRo",
        "oRRRRRo",
        ".oRRRo.",
        "..oRo..",
        "...o...",
    ]
    hpal = {"o": "#3b232a", "R": "#c96859" if done > 0 else "#5e5766"}
    parts.append(render_grid_rects(heart, hpal, 7, 5, 2))

    # Segmented milestone bars
    for i in range(total):
        sx_pos = pad_l + i * (seg_w + gap)
        parts.append(f'<rect x="{sx_pos}" y="{pad_t}" width="{seg_w}" height="{seg_h}" fill="#1d2230"/>')
        if i < done:
            parts.append(f'<rect x="{sx_pos + 1}" y="{pad_t + 1}" width="{seg_w - 2}" height="{seg_h - 2}" fill="{fill_main}"/>')
            parts.append(f'<rect x="{sx_pos + 1}" y="{pad_t + 1}" width="{seg_w - 2}" height="3" fill="{fill_hi}"/>')
        else:
            parts.append(f'<rect x="{sx_pos + 1}" y="{pad_t + 1}" width="{seg_w - 2}" height="{seg_h - 2}" fill="#272e40"/>')

    # Label text
    tx = pad_l + bar_w + 8
    label = f"{done}/{total}"
    parts.append(
        f'<text x="{tx}" y="15" font-family="{FONT_STACK}" font-size="11" '
        f'font-weight="bold" fill="#dfd7c8">{sx.escape(label)}</text>'
    )
    filename = f"hp-quest-{idx}.svg"
    (UI_DIR / filename).write_text(
        make_svg(w, h, "".join(parts), f"{title}: {done} of {total} milestones"),
        encoding="utf-8",
    )
    return filename


def write_social_badge(item: dict) -> str:
    icon_name = item.get("icon", "portfolio")
    label = item.get("label", "Link")
    status = item.get("status", "verified")
    text = f"{label}: TODO" if status == "placeholder" else label

    is_todo = status == "placeholder"
    bg = "#2a3040" if is_todo else "#2c364d"
    border = "#545d73" if is_todo else "#6d83a8"
    fg = "#b8becc" if is_todo else "#ebe4d8"
    accent = "#8c7258" if is_todo else "#cfa263"

    char_w = 7.4
    w = int(round(36 + len(text) * char_w + 14))
    h = 28

    parts = [
        f'<rect x="0" y="0" width="{w}" height="{h}" fill="#1d2333"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="{h - 4}" fill="{bg}"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="2" fill="{border}"/>',
        f'<rect x="2" y="{h - 4}" width="{w - 4}" height="2" fill="#1a1f2e"/>',
        f'<rect x="{w - 6}" y="6" width="2" height="2" fill="{accent}"/>',
    ]
    grid, pal = ICONS_12.get(icon_name, ICONS_12["portfolio"])
    parts.append(render_grid_rects(grid, pal, 8, 2, 2))
    parts.append(
        f'<text x="36" y="18" font-family="{FONT_STACK}" font-size="11" '
        f'font-weight="bold" fill="{fg}">{sx.escape(text)}</text>'
    )
    fname = f"social-{icon_name}.svg"
    (UI_DIR / fname).write_text(make_svg(w, h, "".join(parts), text), encoding="utf-8")
    return fname


def write_medal(item: dict) -> str:
    mid = item["id"]
    name = item["name"]
    earned = bool(item.get("earned", False))
    w, h = 124, 94
    cx = w // 2

    if earned:
        frame, bg, rim, face, rib = "#2b251c", "#2d354a", "#cfa263", "#5c769e", "#9e483c"
        gpal = {"g": "#f2cf83"}
        text_col = "#ebe2d1"
        status_col = "#d9b372"
        status_txt = "EARNED"
    else:
        frame, bg, rim, face, rib = "#202533", "#252b3b", "#545d73", "#363e52", "#40485c"
        gpal = {"g": "#727b91"}
        text_col = "#9ca5ba"
        status_col = "#6e778c"
        status_txt = "LOCKED"

    parts = [
        f'<rect x="0" y="0" width="{w}" height="{h}" fill="{frame}"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="{h - 4}" fill="{bg}"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="2" fill="{rim}"/>',
        # Ribbon
        f'<rect x="{cx - 10}" y="8" width="20" height="16" fill="{rib}"/>',
        f'<rect x="{cx - 4}" y="8" width="8" height="16" fill="{rim}"/>',
        # Pixel octagonal medallion
        f'<rect x="{cx - 16}" y="20" width="32" height="32" fill="{rim}"/>',
        f'<rect x="{cx - 20}" y="24" width="40" height="24" fill="{rim}"/>',
        f'<rect x="{cx - 14}" y="22" width="28" height="28" fill="{face}"/>',
        f'<rect x="{cx - 18}" y="26" width="36" height="20" fill="{face}"/>',
    ]
    glyph = MEDAL_GLYPHS.get(mid, MEDAL_GLYPHS["starstruck"])
    parts.append(render_grid_rects(glyph, gpal, cx - 12, 27, 2))
    fsize = 7.5 if len(name) > 14 else 9
    parts.append(
        f'<text x="{cx}" y="68" text-anchor="middle" font-family="{FONT_STACK}" '
        f'font-size="{fsize}" font-weight="bold" fill="{text_col}">{sx.escape(name)}</text>'
    )
    parts.append(
        f'<text x="{cx}" y="82" text-anchor="middle" font-family="{FONT_STACK}" '
        f'font-size="8" fill="{status_col}">{status_txt}</text>'
    )
    fname = f"medal-{mid}.svg"
    (UI_DIR / fname).write_text(make_svg(w, h, "".join(parts), f"{name} ({status_txt})"), encoding="utf-8")
    return fname


def write_hero_banner_nameplate(name: str, handle: str) -> None:
    """Compact pixel crest nameplate placed beneath current.gif."""
    w, h = 520, 40
    parts = [
        f'<rect x="0" y="0" width="{w}" height="{h}" fill="#1f2536"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="{h - 4}" fill="#2b344a"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="2" fill="#5e7296"/>',
        f'<rect x="2" y="{h - 4}" width="{w - 4}" height="2" fill="#181c29"/>',
        '<rect x="10" y="10" width="4" height="4" fill="#cfa263"/>',
        '<rect x="10" y="26" width="4" height="4" fill="#cfa263"/>',
        f'<rect x="{w - 14}" y="10" width="4" height="4" fill="#cfa263"/>',
        f'<rect x="{w - 14}" y="26" width="4" height="4" fill="#cfa263"/>',
        f'<text x="{w // 2}" y="26" text-anchor="middle" font-family="{FONT_STACK}" '
        f'font-size="18" font-weight="bold" fill="#f0e7d8">{sx.escape(name.upper())} · {sx.escape(handle)}</text>',
    ]
    (UI_DIR / "nameplate.svg").write_text(make_svg(w, h, "".join(parts), f"{name} ({handle})"), encoding="utf-8")


def main() -> int:
    cfg = yaml.safe_load(CONFIG_PATH.read_text(encoding="utf-8"))
    UI_DIR.mkdir(parents=True, exist_ok=True)

    write_divider()
    write_icons()
    write_hero_banner_nameplate(cfg["identity"]["name"], cfg["identity"]["handle"])
    for idx, q in enumerate(cfg.get("quests", []), start=1):
        write_health_bar(idx, int(q.get("done", 0)), int(q.get("total", 1)), q.get("title", "Quest"))
    for s in cfg["identity"].get("socials", []):
        write_social_badge(s)
    for m in cfg.get("medals", []):
        write_medal(m)

    print(f"Generated UI SVGs in {UI_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
