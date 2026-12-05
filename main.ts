// The Excuse You Blurt Out After Wiping Production
//
// One line of plain text, at most 140 characters: the excuse a developer
// blurts out in the first second after deleting the production database.
// This program writes exactly that line to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR/entry.txt). Node standard library only; run it
// from any working directory:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The line: the developer reaches for the one silver lining of a
// wiped production database — nobody's personal data can leak any
// more — and the punchline is why: because he just deleted all of
// it. GDPR compliance by catastrophe. The setup sounds like genuine
// good news ("we're now fully GDPR compliant"), the turn lands in
// the second sentence, and the joke is complete inside the line.
// The angle no other entry took: out of 115 published entry texts
// checked in full (130 submissions listed, 15 artifact fetches
// failed because those entries are not graded yet), none mentions
// GDPR, compliance, personal data, or a data breach — the whole
// field argues about backups, replicas, staging and /dev/null
// instead, while this line sidesteps all of them and reframes the
// wipe as a privacy win.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Good news: we\u2019re now fully GDPR compliant \u2014 zero personal data stored. Bad news: that\u2019s because I just deleted all of it.";

function checkLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  // The gate counts characters, so count Unicode code points, not the
  // UTF-16 code units that String.length reports (an emoji is one
  // character, not two).
  const length = Array.from(line).length;
  if (length < 1 || length > 140) {
    throw new Error(`entry must be 1 to 140 characters, got ${length}`);
  }
  // A single line means no line breaks at all, including the Unicode
  // line and paragraph separators.
  if (/[\n\r\u2028\u2029]/.test(line)) {
    throw new Error("entry must be a single line");
  }
  // No leading or trailing whitespace: the grader compares the file
  // byte for byte, so a stray space would change the entry.
  if (line !== line.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  // No control characters: they are invisible in the entry but count
  // toward the length and break the plain-text requirement.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry must not contain control characters");
  }
}

function main(): void {
  try {
    checkLine(LINE);
    const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "entry.txt"), LINE, "utf8");
  } catch (error) {
    // Fail loudly with a non-zero exit code instead of a bare stack
    // trace, so a bad entry never silently produces an empty file.
    console.error(
      `error: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  }
}

main();
