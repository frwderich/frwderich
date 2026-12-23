#!/usr/bin/env node
// Select WIB (UTC+7) phase and copy assets/variants/<phase>/* -> assets/current/*
// Windows: pagi 05-10, siang 10-15, sore 15-18, malam 18-05.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VARIANTS_DIR = path.join(ROOT, "assets", "variants");
const CURRENT_DIR = path.join(ROOT, "assets", "current");

export function phaseForHour(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 10) return "pagi";
  if (h >= 10 && h < 15) return "siang";
  if (h >= 15 && h < 18) return "sore";
  return "malam";
}

export function currentWibHour(date = new Date()) {
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
  const wib = new Date(utcMs + 7 * 3600000);
  return wib.getHours();
}

function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

export function syncPhase({ phase = null, hour = null } = {}) {
  const hr = hour === null ? currentWibHour() : ((hour % 24) + 24) % 24;
  const target = phase || phaseForHour(hr);
  const srcDir = path.join(VARIANTS_DIR, target);
  if (!fs.existsSync(srcDir)) throw new Error(`Missing variant directory: ${srcDir}`);

  fs.mkdirSync(CURRENT_DIR, { recursive: true });
  const files = fs.readdirSync(srcDir).filter((f) => f.endsWith(".svg"));
  let changed = false;

  for (const file of files) {
    const src = path.join(srcDir, file);
    const dst = path.join(CURRENT_DIR, file);
    const srcBuf = fs.readFileSync(src);
    if (!fs.existsSync(dst) || sha256(fs.readFileSync(dst)) !== sha256(srcBuf)) {
      fs.writeFileSync(dst, srcBuf);
      changed = true;
    }
  }
  const keep = new Set(files);
  for (const entry of fs.readdirSync(CURRENT_DIR, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".svg") || keep.has(entry.name)) continue;
    const stale = path.resolve(CURRENT_DIR, entry.name);
    if (path.dirname(stale) === path.resolve(CURRENT_DIR)) {
      fs.rmSync(stale);
      changed = true;
    }
  }
  return { phase: target, hour: hr, changed, count: files.length };
}

// CLI execution
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let phase = null;
  let hour = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--phase" && args[i + 1]) phase = args[++i];
    if (args[i] === "--hour" && args[i + 1]) hour = Number(args[++i]);
  }
  const r = syncPhase({ phase, hour });
  console.log(`phase=${r.phase} hour=${String(r.hour).padStart(2, "0")} changed=${r.changed} files=${r.count}`);
}
