// Articulated warm orange tabby cat rig (the lone warm focal spot in every scene).
// Supports: trot, sit (tail swish, blink, ear twitch, look up/track), curl sleep (breathing, head lift).

import { smilTransform, smilAnim, easeSplines } from "../core/svg.js";

/** Chained 3-segment organic tail swish centered at base (0, 0). */
function renderTail(p, { x = -12, y = -6, dur = "3.4s", mode = "sit", begin = "0s" } = {}) {
  if (mode === "trot") {
    const a1 = smilTransform({ type: "rotate", values: "-18 0 0;8 0 0;-18 0 0", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur, begin });
    const a2 = smilTransform({ type: "rotate", values: "-14 0 -10;18 0 -10;-14 0 -10", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur, begin });
    return `<g transform="translate(${x} ${y})">
      <g>${a1}
        <path d="M0,0 C-4,-4 -4,-8 -1,-11" fill="none" stroke="${p.catDark}" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M0,0 C-4,-4 -4,-8 -1,-11" fill="none" stroke="${p.catMain}" stroke-width="3.4" stroke-linecap="round"/>
        <g>${a2}
          <path d="M-1,-11 C1,-15 -3,-19 -1,-22" fill="none" stroke="${p.catDark}" stroke-width="4.4" stroke-linecap="round"/>
          <path d="M-1,-11 C1,-15 -3,-19 -1,-22" fill="none" stroke="${p.catStripe}" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="-1" cy="-22" r="1.4" fill="${p.catCream}"/>
        </g>
      </g>
    </g>`;
  }
  // Seated calm sweeping S-tail
  const baseSwing = smilTransform({ type: "rotate", values: "0 0 0;16 0 0;-8 0 0;0 0 0", keyTimes: "0;0.38;0.72;1", keySplines: easeSplines(3), dur, begin });
  const tipSwing = smilTransform({ type: "rotate", values: "4 -12 -1;-20 -12 -1;14 -12 -1;4 -12 -1", keyTimes: "0;0.42;0.76;1", keySplines: easeSplines(3), dur, begin });
  return `<g transform="translate(${x} ${y})">
    <g>${baseSwing}
      <path d="M0,0 C-5,2 -10,1 -12,-2" fill="none" stroke="${p.catDark}" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M0,0 C-5,2 -10,1 -12,-2" fill="none" stroke="${p.catMain}" stroke-width="3.4" stroke-linecap="round"/>
      <g>${tipSwing}
        <path d="M-12,-2 C-16,-7 -13,-13 -16,-16" fill="none" stroke="${p.catDark}" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M-12,-2 C-16,-7 -13,-13 -16,-16" fill="none" stroke="${p.catMain}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M-14.5,-10 L-13.2,-12.5" stroke="${p.catStripe}" stroke-width="1.6"/>
        <circle cx="-16" cy="-16" r="1.35" fill="${p.catCream}"/>
      </g>
    </g>
  </g>`;
}

/** Cat head with twitching ears & blinking calm eye. Pivot = neck (0, 0). */
function renderCatHead(p, { x = 6, y = -20, headAnim = "", blinkDur = "4.8s", earTwitchDur = "6.2s" } = {}) {
  const earR = smilTransform({
    type: "rotate",
    values: "0 3 -7;0 3 -7;-16 3 -7;4 3 -7;0 3 -7",
    keyTimes: "0;0.78;0.84;0.9;1",
    keySplines: easeSplines(4),
    dur: earTwitchDur,
  });
  const eyeScale = smilAnim({
    attr: "opacity",
    values: "1;1;0;0;1;1",
    keyTimes: "0;0.86;0.89;0.93;0.96;1",
    dur: blinkDur,
  });
  const closedEye = smilAnim({
    attr: "opacity",
    values: "0;0;1;1;0;0",
    keyTimes: "0;0.86;0.89;0.93;0.96;1",
    dur: blinkDur,
  });

  return `<g transform="translate(${x} ${y})">
    <g>
      ${headAnim}
      <!-- Far ear -->
      <path d="M-3,-6 L-5,-13 L1,-8 Z" fill="${p.catStripe}" stroke="${p.catDark}" stroke-width="0.9"/>
      <!-- Near ear (twitches!) -->
      <g>
        ${earR}
        <path d="M1,-6 L5,-13.5 L6,-5.5 Z" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="0.9"/>
        <path d="M2.5,-6.8 L4.7,-11.3 L5.1,-6.4 Z" fill="#eba095" opacity="0.72"/>
      </g>
      <!-- Head rounded oval -->
      <ellipse cx="1.5" cy="-3.2" rx="7.2" ry="6.2" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="1"/>
      <!-- Forehead highlight & tabby M stripes -->
      <ellipse cx="0.5" cy="-6" rx="4.2" ry="2.2" fill="${p.catLight}" opacity="0.55"/>
      <path d="M-2.2,-8.2 L-1.5,-5.8 M0.5,-8.6 L0.5,-6 M3.1,-8.1 L2.4,-5.9" stroke="${p.catStripe}" stroke-width="1" stroke-linecap="round"/>
      <!-- Cream muzzle -->
      <ellipse cx="5.2" cy="-1.2" rx="3.4" ry="2.4" fill="${p.catCream}"/>
      <!-- Tiny nose -->
      <polygon points="7.5,-2.2 8.7,-1.5 7.4,-0.8" fill="#d48078"/>
      <!-- Open eye + slow calm blink -->
      <g>
        ${eyeScale}
        <ellipse cx="4.1" cy="-3.8" rx="1.15" ry="1.35" fill="#2c1912"/>
        <circle cx="4.5" cy="-4.3" r="0.4" fill="#fff4e0"/>
      </g>
      <path d="M2.9,-3.7 Q4.1,-3.1 5.3,-3.8" fill="none" stroke="#2c1912" stroke-width="1" stroke-linecap="round" opacity="0">
        ${closedEye}
      </path>
    </g>
  </g>`;
}

/** Articulated trotting orange tabby cat (origin 0,0 = ground under paws). */
export function renderCatTrot(p, { x = 0, y = 0, scale = 1, facing = 1, cycleDur = "0.78s", extraAnim = "" } = {}) {
  const bob = smilTransform({ type: "translate", values: "0 0;0 -2.4;0 0;0 -2;0 0", keyTimes: "0;0.25;0.5;0.75;1", keySplines: easeSplines(4), dur: cycleDur });
  const legA = smilTransform({ type: "rotate", values: "-24 0 -10;22 0 -10;-24 0 -10", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: cycleDur });
  const legB = smilTransform({ type: "rotate", values: "22 0 -10;-24 0 -10;22 0 -10", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: cycleDur });

  return `<g transform="translate(${x} ${y}) scale(${facing * scale} ${scale})">
    ${extraAnim}
    <g>
      ${bob}
      ${renderTail(p, { x: -12, y: -11, dur: "1.4s", mode: "trot" })}
      <!-- Far legs -->
      <g transform="translate(-8 0)"><g>${legB}<path d="M-1.5,-10 L1.8,-10 L1.8,-1 L-1.5,-1 Z" fill="${p.catStripe}"/><ellipse cx="0.6" cy="-0.6" rx="2.2" ry="1.2" fill="${p.catCream}"/></g></g>
      <g transform="translate(6 0)"><g>${legA}<path d="M-1.5,-10 L1.8,-10 L1.8,-1 L-1.5,-1 Z" fill="${p.catStripe}"/><ellipse cx="0.6" cy="-0.6" rx="2.2" ry="1.2" fill="${p.catCream}"/></g></g>
      <!-- Plump warm body -->
      <ellipse cx="-1" cy="-12.5" rx="11.5" ry="6.2" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="1"/>
      <ellipse cx="-1.5" cy="-15.4" rx="7.8" ry="2.2" fill="${p.catLight}" opacity="0.5"/>
      <!-- Tabby back stripes -->
      <path d="M-6,-18 C-5,-15 -5,-12 -6,-9 M-1,-18.5 C0,-15 0,-12 -1,-9 M4,-17.5 C4.5,-15 4.5,-12 3.8,-9.5" stroke="${p.catStripe}" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Cream chest patch -->
      <ellipse cx="8.5" cy="-11" rx="3" ry="3.6" fill="${p.catCream}" opacity="0.88"/>
      <!-- Near legs -->
      <g transform="translate(-7 0)"><g>${legA}<path d="M-1.8,-10 L2,-10 L2,-1 L-1.8,-1 Z" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="0.9"/><ellipse cx="0.6" cy="-0.6" rx="2.3" ry="1.25" fill="${p.catCream}"/></g></g>
      <g transform="translate(7 0)"><g>${legB}<path d="M-1.8,-10 L2,-10 L2,-1 L-1.8,-1 Z" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="0.9"/><ellipse cx="0.6" cy="-0.6" rx="2.3" ry="1.25" fill="${p.catCream}"/></g></g>
      ${renderCatHead(p, { x: 9.5, y: -15.5, blinkDur: "4.6s", earTwitchDur: "5.2s" })}
    </g>
  </g>`;
}

/** Calm upright sitting orange tabby cat (origin 0,0 = ground under paws). */
export function renderCatSit(p, { x = 0, y = 0, scale = 1, facing = 1, headAnim = "", tailDur = "3.8s", extraAnim = "" } = {}) {
  const breath = smilTransform({ type: "scale", values: "1 1;1.03 0.98;1 1", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: "3.9s" });
  return `<g transform="translate(${x} ${y}) scale(${facing * scale} ${scale})">
    ${extraAnim}
    ${renderTail(p, { x: -4, y: -3, dur: tailDur, mode: "sit" })}
    <g>
      ${breath}
      <!-- Seated haunches & upright torso -->
      <path d="M-7.5,-2 C-9,-10 -5.5,-21 2.5,-21 C7,-21 9,-14 8,-2 C5,0.5 -4,0.5 -7.5,-2 Z" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="1"/>
      <ellipse cx="-2.2" cy="-14" rx="3.4" ry="5" fill="${p.catLight}" opacity="0.38"/>
      <!-- Tabby stripes -->
      <path d="M-6,-12 C-3,-13 -1,-13 1,-12 M-6.5,-8 C-3.5,-9 -1,-9 1,-8 M-5,-16 C-2,-16.8 0,-16.8 2,-16" stroke="${p.catStripe}" stroke-width="1.5" stroke-linecap="round"/>
      <!-- Cream chest & tucked paws -->
      <ellipse cx="4.8" cy="-11.5" rx="3.1" ry="6.2" fill="${p.catCream}"/>
      <ellipse cx="3.2" cy="-1.2" rx="3" ry="1.6" fill="${p.catCream}" stroke="${p.catDark}" stroke-width="0.8"/>
      <ellipse cx="6.8" cy="-1.2" rx="2.6" ry="1.5" fill="${p.catCream}" stroke="${p.catDark}" stroke-width="0.8"/>
    </g>
    ${renderCatHead(p, { x: 2.5, y: -20.5, headAnim })}
  </g>`;
}

/** Cozy curled sleeping orange tabby cat (breathing + optional head lift). */
export function renderCatCurl(p, { x = 0, y = 0, scale = 1, facing = 1, breathDur = "4.2s", headLiftAnim = "" } = {}) {
  const breath = smilTransform({ type: "scale", values: "1 1;1.04 1.07;1 1", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: breathDur });
  const earTwitch = smilTransform({
    type: "rotate",
    values: "0 1 -6;0 1 -6;-14 1 -6;3 1 -6;0 1 -6",
    keyTimes: "0;0.84;0.88;0.93;1",
    keySplines: easeSplines(4),
    dur: "7.8s",
  });
  return `<g transform="translate(${x} ${y}) scale(${facing * scale} ${scale})">
    <g transform="translate(0 0)">
      <g>
        ${breath}
        <!-- Cozy croissant coil -->
        <ellipse cx="0" cy="-6.5" rx="13.5" ry="7.2" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="1"/>
        <ellipse cx="-1" cy="-9.5" rx="8.5" ry="3" fill="${p.catLight}" opacity="0.46"/>
        <!-- Stripes -->
        <path d="M-6,-12.5 C-5,-9 -5,-5 -6,-2 M-1,-13 C0,-9 0,-5 -1,-2 M4,-12 C4.5,-8.5 4.5,-5 3.5,-2" stroke="${p.catStripe}" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Wrapped tail hugging front -->
        <path d="M-11,-3 C-6,1 4,1.5 11,-2.5" fill="none" stroke="${p.catDark}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M-11,-3 C-6,1 4,1.5 11,-2.5" fill="none" stroke="${p.catMain}" stroke-width="2.7" stroke-linecap="round"/>
        <circle cx="11" cy="-2.5" r="1.4" fill="${p.catCream}"/>
      </g>
      <!-- Tucked sleeping head (can lift gently!) -->
      <g transform="translate(-8.5 -5.5)">
        <g>
          ${headLiftAnim}
          <g>
            ${earTwitch}
            <path d="M-3,-4 L-5,-10.5 L0.5,-6 Z" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="0.9"/>
            <path d="M1,-4.5 L4,-10.5 L5.5,-4 Z" fill="${p.catStripe}" stroke="${p.catDark}" stroke-width="0.9"/>
          </g>
          <ellipse cx="0" cy="-1.5" rx="6.2" ry="5.1" fill="${p.catMain}" stroke="${p.catDark}" stroke-width="1"/>
          <ellipse cx="-2.2" cy="0.2" rx="2.6" ry="1.8" fill="${p.catCream}"/>
          <path d="M-3.5,-1.8 Q-1.8,-0.8 -0.2,-1.8" fill="none" stroke="#2c1912" stroke-width="0.95" stroke-linecap="round"/>
        </g>
      </g>
    </g>
  </g>`;
}
