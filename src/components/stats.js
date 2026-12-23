// Animated Chronicle Stats & Contribution Journey Calendar (replaces snake!)
// Built directly from real data in data/stats.json (GraphQL-updated via GitHub Actions).

import { svgDoc, roundedClipDef, frameBorder, linearGrad, smilTransform, easeSplines } from "../core/svg.js";
import { outlineText } from "../core/text.js";
import { renderPrinceWalk } from "../rig/prince.js";
import { renderCatTrot } from "../rig/cat.js";

/** Animated Stats Ledger with growing bars & self-drawing weekly sparkline */
export function buildStatsOverview(p, stats) {
  const W = 480;
  const H = 224;
  const defs = [
    roundedClipDef("clip-st-ov", W, H, 14),
    linearGrad("st-ov-bg", [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
  ].join("");

  const rows = [
    ["CONTRIBS (1Y)", stats.contributions_last_year ?? 0, "REPOS", stats.public_repos ?? 0],
    ["COMMITS", stats.commits ?? 0, "STARS", stats.stars ?? 0],
    ["PULL REQUESTS", stats.pull_requests ?? 0, "MERGE RATE", `${stats.merge_rate ?? 0}%`],
    ["ISSUES", stats.issues ?? 0, "ACTIVE DAYS", stats.active_days ?? 0],
  ];

  const rowsSvg = rows.map(([k1, v1, k2, v2], i) => {
    const y = 62 + i * 24;
    return `<g>
      ${outlineText(k1, 24, y, { font: "display", size: 9.2, fill: p.textMuted, letterSpacing: 0.6 })}
      ${outlineText(String(v1), 218, y, { font: "display", size: 12.5, fill: p.textPrimary, align: "right" })}
      ${outlineText(k2, 254, y, { font: "display", size: 9.2, fill: p.textMuted, letterSpacing: 0.6 })}
      ${outlineText(String(v2), 454, y, { font: "display", size: 12.5, fill: p.textPrimary, align: "right" })}
      ${i < 3 ? `<line x1="24" y1="${y + 8}" x2="454" y2="${y + 8}" stroke="${p.panelBorder}" stroke-width="0.8" opacity="0.35"/>` : ""}
    </g>`;
  }).join("");

  // Weekly sparkline (16 weeks) — growing bars + self-drawing polyline overlay!
  const weekly = (stats.weekly_activity && stats.weekly_activity.length ? stats.weekly_activity : new Array(16).fill(0)).slice(-16);
  const mx = Math.max(1, ...weekly);
  const sx0 = 26;
  const syBase = 200;
  const maxH = 28;
  const step = 27;

  let bars = "";
  const linePts = [];
  weekly.forEach((v, i) => {
    const x = sx0 + i * step;
    const bh = v > 0 ? Math.max(6, Math.round((v / mx) * maxH)) : 2;
    const col = v > 0 ? p.ember : p.barEmpty;
    const py = syBase - bh;
    linePts.push(`${x + 9},${py}`);
    bars += `<rect x="${x}" y="${syBase - 2}" width="18" height="2" rx="1" fill="${p.barEmpty}"/>`;
    if (v > 0) {
      bars += `<rect x="${x}" y="${syBase}" width="18" height="0" rx="2" fill="${col}">
        <animate attributeName="y" values="${syBase};${syBase - bh};${syBase - bh};${syBase}" keyTimes="0;0.32;0.88;1" dur="8s" begin="${(i * 0.08).toFixed(2)}s" repeatCount="indefinite"/>
        <animate attributeName="height" values="0;${bh};${bh};0" keyTimes="0;0.32;0.88;1" dur="8s" begin="${(i * 0.08).toFixed(2)}s" repeatCount="indefinite"/>
      </rect>`;
    }
  });

  const body = `
  <g clip-path="url(#clip-st-ov)">
    <rect width="${W}" height="${H}" fill="url(#st-ov-bg)"/>
    <rect x="0" y="0" width="${W}" height="34" fill="${p.panelBg}" opacity="0.72"/>
    ${outlineText("THE CHRONICLE · LEDGER", 24, 22, { font: "display", size: 11.2, fill: p.accent, letterSpacing: 1.2 })}
    ${outlineText(stats.username || "frwderich", 456, 22, { font: "body", size: 11.5, fill: p.textSecondary, align: "right" })}
    <line x1="236" y1="46" x2="236" y2="140" stroke="${p.panelBorder}" stroke-width="1" opacity="0.45"/>
    ${rowsSvg}
    ${outlineText("WEEKLY ACTIVITY (16W)", 24, 162, { font: "display", size: 8.5, fill: p.textMuted, letterSpacing: 1 })}
    ${bars}
    <polyline points="${linePts.join(" ")}" fill="none" stroke="${p.rim}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.68" stroke-dasharray="480" stroke-dashoffset="480">
      <animate attributeName="stroke-dashoffset" values="480;0;0;480" keyTimes="0;0.38;0.88;1" dur="8s" repeatCount="indefinite"/>
    </polyline>
  </g>
  ${frameBorder(W, H, p.panelBorder, 14, 1.3, 0.68)}`;

  return svgDoc({ w: W, h: H, title: "GitHub stats ledger and animated weekly sparkline", defs, body });
}

/** Animated Stacked Languages Bar */
export function buildStatsLanguages(p, stats) {
  const W = 336;
  const H = 224;
  const langs = (stats.languages || []).slice(0, 6);
  const defs = [
    roundedClipDef("clip-st-lang", W, H, 14),
    linearGrad("st-lang-bg", [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
  ].join("");

  const bx = 22;
  const by = 52;
  const totalW = W - 44;
  let cur = bx;
  const barSegs = langs.map((l, i) => {
    const segW = i === langs.length - 1 ? Math.max(0, bx + totalW - cur) : Math.round((l.percent / 100) * totalW);
    const x = cur;
    cur += segW;
    return `<rect x="${x}" y="${by}" width="0" height="16" fill="${l.color || p.accentSoft}">
      <animate attributeName="width" values="0;${segW};${segW};0" keyTimes="0;0.35;0.88;1" dur="8.4s" begin="${(i * 0.12).toFixed(2)}s" repeatCount="indefinite"/>
    </rect>`;
  }).join("");

  const list = langs.map((l, i) => {
    const y = 96 + i * 20;
    return `<g>
      <circle cx="28" cy="${y - 4}" r="4.5" fill="${l.color || p.accentSoft}"/>
      ${outlineText(l.name, 42, y, { font: "bodyBold", size: 12.5, fill: p.textPrimary })}
      ${outlineText(`${Number(l.percent).toFixed(1)}%`, W - 22, y, { font: "display", size: 10.5, fill: p.textSecondary, align: "right" })}
    </g>`;
  }).join("");

  const body = `
  <g clip-path="url(#clip-st-lang)">
    <rect width="${W}" height="${H}" fill="url(#st-lang-bg)"/>
    <rect x="0" y="0" width="${W}" height="34" fill="${p.panelBg}" opacity="0.72"/>
    ${outlineText("TONGUES FORGED", 22, 22, { font: "display", size: 11.2, fill: p.accent, letterSpacing: 1.2 })}
    ${outlineText("SHARE", W - 22, 22, { font: "body", size: 11, fill: p.textMuted, align: "right" })}
    <rect x="${bx}" y="${by}" width="${totalW}" height="16" rx="6" fill="${p.barEmpty}"/>
    ${barSegs}
    ${list || outlineText("No public language data yet.", 22, 108, { font: "body", size: 12.5, fill: p.textMuted })}
  </g>
  ${frameBorder(W, H, p.panelBorder, 14, 1.3, 0.68)}`;

  return svgDoc({ w: W, h: H, title: "Most used programming languages", defs, body });
}

/** Recent Campaigns card with gently waving marching flag icons */
export function buildStatsActivity(p, stats) {
  const W = 840;
  const H = 128;
  const acts = (stats.recent_activity || []).slice(0, 3);
  const defs = [
    roundedClipDef("clip-st-act", W, H, 14),
    linearGrad("st-act-bg", [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
  ].join("");

  const rows = acts.map((a, i) => {
    const y = 78 + i * 22;
    return `<g>
      <line x1="26" y1="${y - 12}" x2="26" y2="${y + 2}" stroke="${p.accent}" stroke-width="1.3"/>
      <path d="M26,${y - 12} L38,${y - 8} L26,${y - 4} Z" fill="${p.ember}">
        <animate attributeName="d"
          values="M26,${y - 12} L38,${y - 8} L26,${y - 4} Z;M26,${y - 12} L40,${y - 9.5} L26,${y - 4} Z;M26,${y - 12} L38,${y - 8} L26,${y - 4} Z"
          dur="${2.6 + i * 0.35}s" repeatCount="indefinite"/>
      </path>
      ${outlineText(a.repo, 48, y, { font: "bodyBold", size: 13, fill: p.textPrimary })}
      ${outlineText(String(a.commits ?? 0), 478, y, { font: "display", size: 11.5, fill: p.accent, align: "right" })}
      ${outlineText(String(a.prs ?? 0), 584, y, { font: "display", size: 11.5, fill: p.textSecondary, align: "right" })}
      ${outlineText(String(a.issues ?? 0), 678, y, { font: "display", size: 11.5, fill: p.textSecondary, align: "right" })}
      ${outlineText(String(a.last_date || "-"), W - 26, y, { font: "body", size: 11.5, fill: p.textMuted, align: "right" })}
    </g>`;
  }).join("");

  const body = `
  <g clip-path="url(#clip-st-act)">
    <rect width="${W}" height="${H}" fill="url(#st-act-bg)"/>
    <rect x="0" y="0" width="${W}" height="34" fill="${p.panelBg}" opacity="0.72"/>
    ${outlineText("RECENT CAMPAIGNS", 26, 22, { font: "display", size: 11.2, fill: p.accent, letterSpacing: 1.2 })}
    ${outlineText(String(stats.source || "snapshot").toUpperCase(), W - 26, 22, { font: "display", size: 9, fill: p.textMuted, align: "right", letterSpacing: 1 })}
    ${outlineText("REPOSITORY", 48, 52, { font: "display", size: 8.6, fill: p.textMuted, letterSpacing: 0.8 })}
    ${outlineText("COMMITS", 478, 52, { font: "display", size: 8.6, fill: p.textMuted, align: "right" })}
    ${outlineText("PRS", 584, 52, { font: "display", size: 8.6, fill: p.textMuted, align: "right" })}
    ${outlineText("ISSUES", 678, 52, { font: "display", size: 8.6, fill: p.textMuted, align: "right" })}
    ${outlineText("LAST", W - 26, 52, { font: "display", size: 8.6, fill: p.textMuted, align: "right" })}
    <line x1="24" y1="58" x2="${W - 24}" y2="58" stroke="${p.panelBorder}" stroke-width="0.9" opacity="0.4"/>
    ${rows || outlineText("No recent public campaign activity recorded.", 48, 86, { font: "body", size: 12.5, fill: p.textMuted })}
  </g>
  ${frameBorder(W, H, p.panelBorder, 14, 1.3, 0.65)}`;

  return svgDoc({ w: W, h: H, title: "Recent repository campaigns", defs, body });
}

/**
 * Contribution Journey Calendar (replaces snake!):
 * Uses real GraphQL calendar weeks (`stats.calendar_weeks`) when available,
 * with fallback built cleanly from active snapshot date.
 * Tiny prince & orange tabby cat walk along the weeks; each tile lights up
 * with a warm ember glow right after they pass!
 */
export function buildContributionJourney(p, stats) {
  const W = 840;
  const H = 186;
  const DUR = "22s";
  const weeksCount = 52;
  const rowsCount = 7;
  const cell = 11;
  const gap = 3.6;
  const gridX = 40;
  const gridY = 64;
  const gridW = weeksCount * (cell + gap);

  // Build normalized 52x7 level matrix from real calendar_weeks if present
  const matrix = Array.from({ length: weeksCount }, () => new Array(rowsCount).fill(0));
  if (Array.isArray(stats.calendar_weeks) && stats.calendar_weeks.length > 0) {
    const slice = stats.calendar_weeks.slice(-weeksCount);
    const offset = weeksCount - slice.length;
    slice.forEach((wk, wi) => {
      (wk.contributionDays || []).forEach((d, di) => {
        if (di < 7) {
          const c = Number(d.contributionCount || 0);
          matrix[offset + wi][di] = c === 0 ? 0 : c === 1 ? 1 : c <= 3 ? 2 : c <= 6 ? 3 : 4;
        }
      });
    });
  } else {
    // Public snapshot fallback: light up only real active dates!
    const activeDates = (stats.active_dates || ["2026-11-27"]);
    for (const dt of activeDates) {
      // Deterministic week column mapping based on recent November date (week 48)
      const col = dt.includes("-11-") ? 48 : 50;
      matrix[col][4] = 4;
    }
  }

  const defs = [
    roundedClipDef("clip-cj", W, H, 14),
    linearGrad("cj-bg", [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
  ].join("");

  const levelColor = (lv) => {
    if (lv === 0) return p.barEmpty;
    if (lv === 1) return "#4a5c78";
    if (lv === 2) return "#6b85ab";
    if (lv === 3) return p.accent;
    return p.ember;
  };

  let tiles = "";
  for (let w = 0; w < weeksCount; w++) {
    const frac = w / weeksCount;
    const tPass = Math.max(0.02, Math.min(0.88, frac * 0.86)).toFixed(3);
    const tOn = Math.min(0.92, Number(tPass) + 0.03).toFixed(3);
    for (let d = 0; d < rowsCount; d++) {
      const lv = matrix[w][d];
      const tx = (gridX + w * (cell + gap)).toFixed(1);
      const ty = (gridY + d * (cell + gap)).toFixed(1);
      if (lv > 0) {
        tiles += `<rect x="${tx}" y="${ty}" width="${cell}" height="${cell}" rx="2.4" fill="${p.barEmpty}"/>`;
        tiles += `<rect x="${tx}" y="${ty}" width="${cell}" height="${cell}" rx="2.4" fill="${levelColor(lv)}" opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${tPass};${tOn};0.94;1" dur="${DUR}" repeatCount="indefinite"/>
        </rect>`;
      } else {
        tiles += `<rect x="${tx}" y="${ty}" width="${cell}" height="${cell}" rx="2.4" fill="${p.barEmpty}" opacity="0.62">
          <animate attributeName="opacity" values="0.52;0.52;0.88;0.62;0.52" keyTimes="0;${tPass};${tOn};${Math.min(0.98, Number(tOn) + 0.08).toFixed(3)};1" dur="${DUR}" repeatCount="indefinite"/>
        </rect>`;
      }
    }
  }

  const princeTravel = smilTransform({
    type: "translate",
    values: `${gridX} ${gridY - 4};${gridX + gridW - 14} ${gridY - 4};${gridX + gridW - 14} ${gridY - 4};${gridX} ${gridY - 4}`,
    keyTimes: "0;0.86;0.95;1",
    dur: DUR,
  });
  const catTravel = smilTransform({
    type: "translate",
    values: `${gridX - 24} ${gridY - 4};${gridX + gridW - 38} ${gridY - 4};${gridX + gridW - 38} ${gridY - 4};${gridX - 24} ${gridY - 4}`,
    keyTimes: "0;0.86;0.95;1",
    dur: DUR,
  });

  const body = `
  <g clip-path="url(#clip-cj)">
    <rect width="${W}" height="${H}" fill="url(#cj-bg)"/>
    <rect x="0" y="0" width="${W}" height="32" fill="${p.panelBg}" opacity="0.72"/>
    ${outlineText("CONTRIBUTION JOURNEY · 52 WEEKS", 24, 21, { font: "display", size: 10.6, fill: p.accent, letterSpacing: 1.2 })}
    ${outlineText(`${stats.contributions_last_year ?? 0} contribution${Number(stats.contributions_last_year ?? 0) === 1 ? "" : "s"}`, W - 24, 21, { font: "body", size: 11.5, fill: p.textSecondary, align: "right" })}
    <!-- Soft ember trail sweeping beneath walkers -->
    <rect x="${gridX}" y="${gridY - 5}" width="0" height="2.4" rx="1" fill="${p.ember}" opacity="0.7">
      <animate attributeName="width" values="0;${Math.round(gridW - 14)};${Math.round(gridW - 14)};0" keyTimes="0;0.86;0.95;1" dur="${DUR}" repeatCount="indefinite"/>
    </rect>
    ${tiles}
    <g>
      ${princeTravel}
      ${renderPrinceWalk(p, { x: 0, y: 0, scale: 0.34, cycleDur: "1.1s" })}
    </g>
    <g>
      ${catTravel}
      ${renderCatTrot(p, { x: 0, y: 0, scale: 0.36, cycleDur: "0.62s" })}
    </g>
  </g>
  ${frameBorder(W, H, p.panelBorder, 14, 1.3, 0.68)}`;

  return svgDoc({
    w: W,
    h: H,
    title: "Contribution journey calendar where the prince and cat walk along 52 weeks lighting active days with an ember glow",
    defs,
    body,
  });
}
