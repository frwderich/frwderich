export const MEDAL_STYLES = {
  "pull-shark": { title: "Sea-serpent Pennant", glyph: "serpent" },
  yolo: { title: "Jester's Cap", glyph: "jester" },
  quickdraw: { title: "Crossbow", glyph: "crossbow" },
  "pair-extraordinaire": { title: "Crossed Swords", glyph: "crossed-swords" },
  starstruck: { title: "Star-crowned Banner", glyph: "star-banner" },
  "galaxy-brain": { title: "Astrolabe", glyph: "astrolabe" },
  "arctic-code-vault-contributor": { title: "Ice-locked Treasure Chest", glyph: "ice-chest" },
  "public-sponsor": { title: "Coin Purse", glyph: "purse" },
  "open-sourcerer": { title: "Open Spell Tome", glyph: "open-tome" },
  "heart-on-your-sleeve": { title: "Courtly Favor Ribbon", glyph: "sleeve-ribbon" },
  pro: { title: "Royal Seal", glyph: "royal-seal" },
  "developer-program-member": { title: "Guild Charter Scroll", glyph: "guild-scroll" },
  "security-bug-bounty": { title: "Dragon-slayer Shield", glyph: "dragon-shield" },
};

export function medievalMedalTitle(medal) {
  return MEDAL_STYLES[medal.id]?.title || "Generic Wax-seal Medal";
}

export function medalGlyphName(medal) {
  return MEDAL_STYLES[medal.id]?.glyph || "generic";
}
