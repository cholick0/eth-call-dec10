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

const charCount = validateEntry(ENTRY);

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
