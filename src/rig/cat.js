// Pixel-art warm orange tabby cat rig (lone warm focal accent in every scene).
// Uses crisp integer pixel matrices + discrete frame-by-frame animation.
// Supports: trot (4 frames), sit (tail swish + blink + ear twitch + look-up), curl sleep (breath + head lift).

import { pxSprite, pxRect } from "../core/pixel.js";
import { frameCycle, smilAnim, smilTransform } from "../core/svg.js";

function catPal(p) {
  return {
    D: p.catDark,   // dark outline / shade
    S: p.catStripe, // tabby stripe
    O: p.catMain,   // warm orange main fur
    L: p.catLight,  // bright highlight
    W: p.catCream,  // cream chest / muzzle / paws / tail tip
    P: "#d98982",   // pink nose / inner ear
    e: "#2b1710",   // dark eye
  };
}

/** Articulated pixel trotting orange tabby cat (4 discrete frames, origin 0,0 = ground under paws). */
export function renderCatTrot(p, { x = 0, y = 0, scale = 1, facing = 1, cycleDur = "0.6s", extraAnim = "" } = {}) {
  const pal = catPal(p);

  const f0 = [
    ".W...............",
    ".SO......O...O...",
    "..SO....OOOOOOO..",
    "..SOO..OOSOOSOO..",
    "...OOOOOOOOOOOOO.",
    "...OLLOSOOOSOWOe.",
    "...OOOOSOOOSOWWP.",
    "...OSOOOOOOOWWW..",
    "...O.O...O...O...",
    "..WW.S...S...WW..",
  ];
  const f1 = [
    "..W..............",
    "..SO.....O...O...",
    "...SO...OOOOOOO..",
    "...SOO.OOSOOSOO..",
    "...OOOOOOOOOOOOO.",
    "...OLLOSOOOSOWOe.",
    "...OOOOSOOOSOWWP.",
    "...OSOOOOOOOWWW..",
    "....O..O...O..O..",
    "....W..S...S..W..",
  ];
  const f2 = [
    ".W...............",
    "SO.......O...O...",
    ".SO.....OOOOOOO..",
    "..SOO..OOSOOSOO..",
    "...OOOOOOOOOOOOO.",
    "...OLLOSOOOSOWOe.",
    "...OOOOSOOOSOWWP.",
    "...OSOOOOOOOWWW..",
    "..O...O..O...O...",
    "..W...S..W...S...",
  ];
  const f3 = [
    "W................",
    ".O.......O...O...",
    ".SO.....OOOOOOO..",
    "..SOO..OOSOOSOO..",
    "...OOOOOOOOOOOOO.",
    "...OLLOSOOOSOWOe.",
    "...OOOOSOOOSOWWP.",
    "...OSOOOOOOOWWW..",
    "...O..O..O..O....",
    "...S..W..S..W....",
  ];

  const frames = [f0, f1, f2, f3].map((grid) => pxSprite(grid, pal, { x: -8, y: -10 }));
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${extraAnim}
    ${frameCycle(frames, { dur: cycleDur })}
  </g>`;
}

/** Calm upright sitting orange tabby cat (tail swish + blink + ear twitch + optional headAnim). */
export function renderCatSit(p, { x = 0, y = 0, scale = 1, facing = 1, headAnim = "", tailDur = "2.6s", blinkDur = "4.8s" } = {}) {
  const pal = catPal(p);

  const body = [
    "....OSOO...",
    "...OLLOO...",
    "...OSOOOW..",
    "...OOOOOW..",
    "...OSOOOW..",
    "...OOOOWW..",
    "..DOOOOWWW.",
  ];

  const tail0 = [
    "W..",
    "SO.",
    ".SO",
    ".DO",
  ];
  const tail1 = [
    ".W.",
    ".SO",
    "SO.",
    ".DO",
  ];
  const tail2 = [
    "..W",
    ".SO",
    "SO.",
    ".DO",
  ];

  // Head pivot at (6, -7) -> local head sprite centered above neck
  const headOpen = [
    ".O...O.",
    "OPOOOPO",
    "OOSOSOO",
    "OLLOOOO",
    "OOOOeOW",
    "OOOWWWP",
  ];
  const headBlink = [
    ".O...O.",
    "OPOOOPO",
    "OOSOSOO",
    "OLLOOOO",
    "OOOeeOW",
    "OOOWWWP",
  ];

  const headFrames = frameCycle(
    [
      pxSprite(headOpen, pal, { x: -3, y: -6 }),
      pxSprite(headBlink, pal, { x: -3, y: -6 }),
    ],
    { dur: blinkDur, order: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] }
  );

  const tailEl = frameCycle(
    [tail0, tail1, tail2, tail1].map((g) => pxSprite(g, pal, { x: -6, y: -4 })),
    { dur: tailDur }
  );

  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${tailEl}
    ${pxSprite(body, pal, { x: -5, y: -7 })}
    <g transform="translate(1 -7)">
      <g>
        ${headAnim}
        ${headFrames}
      </g>
    </g>
  </g>`;
}

/** Cozy curled sleeping orange tabby cat (2-frame breathing + optional head lift). */
export function renderCatCurl(p, { x = 0, y = 0, scale = 1, facing = 1, breathDur = "3.2s", headLiftAnim = "" } = {}) {
  const pal = catPal(p);

  const body0 = [
    "...OOOOOSOOO...",
    "..OLLOOOSOOOS..",
    ".OOOOOSOOOSOWW.",
    "DOOOOOOSOOOWWW.",
  ];
  const body1 = [
    "...OLLOOOSOO...",
    "..OOOOOSOOOSO..",
    ".OOOOOSOOOSOWW.",
    "DOOOOOOSOOOWWW.",
  ];

  const headSleep = [
    ".O..O..",
    "OPOOOP.",
    "OeeOWW.",
    ".WWWW..",
  ];

  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${frameCycle(
      [
        pxSprite(body0, pal, { x: -7, y: -4 }),
        pxSprite(body1, pal, { x: -7, y: -5 }),
      ],
      { dur: breathDur }
    )}
    <g transform="translate(-5 -3)">
      <g>
        ${headLiftAnim}
        ${pxSprite(headSleep, pal, { x: -3, y: -3 })}
      </g>
    </g>
  </g>`;
}
