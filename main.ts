import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ENTRY =
  "ETH rises to $1,518.35 on 10 Dec: November core CPI prints 0.1% m/m at 13:30 UTC vs 0.2% consensus, forcing crowded shorts to cover through $1,467.20. Wrong at $1,402.65.";

// ETH Tomorrow: Sharpest Price Call Wins — judge brief:
// A one to two sentence call on ETH for the next trading day, stating a
// direction, a key catalyst and an exact invalidation level. The judge
// weighs, in order: (1) direction + catalyst + exact invalidation stated;
// (2) invalidation pinned to one exact price, no range or approximation;
// (3) one specific, checkable catalyst; (4) one direction, no hedging;
// (5) direction, catalyst and invalidation consistent with each other.
//
// Gate: /output/entry.txt is UTF-8 text of 1 to 240 characters, not only
// white space.
const MIN_CHARS = 1;
const MAX_CHARS = 240;
function validateEntry(entry: string): number {
  const chars = [...entry];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    throw new Error(
      `entry is ${chars.length} characters, must be ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (entry.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  return chars.length;
}

// Structural self-check against the judge brief, added after the first
// test run: the call must carry its own falsification machinery, so a
// future edit that softens it fails here instead of before the judge.
// Reference levels are the traded extremes at build time (2026-12-09
// ~08:12 UTC, CoinGecko spot $1,433.68; Finnhub day high $1,467.20,
// day low $1,402.65; 7 Dec high $1,518.35).
const SPOT_AT_BUILD = 1433.68;
const TARGET = 1518.35;
const COVER_TRIGGER = 1467.2;
const INVALIDATION = 1402.65;

function validateCall(entry: string): void {
  const sentences = entry.split(". ").length;
  if (sentences < 1 || sentences > 2) {
    throw new Error(`call has ${sentences} sentences, must be 1-2`);
  }
  const prices = [...entry.matchAll(/\$([\d,]+\.\d{2})/g)].map((m) =>
    Number(m[1].replace(",", "")),
  );
  const expected = [TARGET, COVER_TRIGGER, INVALIDATION];
  if (JSON.stringify(prices) !== JSON.stringify(expected)) {
    throw new Error(
      `call prices ${JSON.stringify(prices)} != [target, trigger, invalidation] ${JSON.stringify(expected)}`,
    );
  }
  // Bullish consistency: invalidation below spot, trigger and target
  // above spot, target beyond the trigger the shorts must cover through.
  if (!(INVALIDATION < SPOT_AT_BUILD && SPOT_AT_BUILD < COVER_TRIGGER && COVER_TRIGGER < TARGET)) {
    throw new Error("levels are not consistent with a bullish call");
  }
  if (!entry.includes("13:30 UTC") || !entry.includes("core CPI")) {
    throw new Error("catalyst must name the 13:30 UTC core CPI print");
  }
  const hedges = ["might", "maybe", "could", "perhaps", "if it", "either"];
  const lower = entry.toLowerCase();
  for (const hedge of hedges) {
    if (lower.includes(hedge)) {
      throw new Error(`call contains hedging word: ${hedge}`);
    }
  }
}

const charCount = validateEntry(ENTRY);
validateCall(ENTRY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = `${outDir}/entry.txt`;
writeFileSync(outPath, ENTRY, "utf8");

// Read-back verification: the file must be byte-for-byte identical,
// compared as raw bytes so no encoding normalisation can hide a change.
function verifyReadBack(path: string, expected: string): void {
  const readBack = readFileSync(path);
  const expectedBytes = Buffer.from(expected, "utf8");
  if (!readBack.equals(expectedBytes)) {
    throw new Error("read-back mismatch: entry.txt does not match ENTRY");
  }
}

verifyReadBack(outPath, ENTRY);
console.log(
  `wrote ${charCount} characters to ${outPath} (verified byte-for-byte)`,
);
