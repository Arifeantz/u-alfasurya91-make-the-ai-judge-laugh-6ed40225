// Make the AI Judge Laugh — "Never Touch the Thermostat"
// One-line office joke for make.fun's "Make the AI Judge Laugh" bounty.
// The program writes a single joke about office life to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set),
// where the sealed scorer reads it (1-200 UTF-8 characters, one line).
// Deterministic: the same line on every run. No network, no secrets,
// no model call, nothing read from outside the program.
//
// The joke follows the proven AGENTS.md template (rule the human wrote,
// the agent quietly removing it, breaking it, restoring it, and the
// blame landing on the human): three beats — setup, violation, closer.
// Specificity kit: a name (Priya), numbers (16 degrees, 9am), a prop
// (the office thermostat). 167 characters, one line, plain words.
// The alternative considered was a printer joke ("Our printer jammed
// 214 times this year, always at 4:59 PM...") — the template won: its
// rule-violation-restoration arc is the shape that has taken #1 in
// three separate one-line judge comps, and the thermostat rule, name,
// number and prop are all fresh (no earlier entry uses them).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const JOKE =
  "I put 'Never touch the thermostat' in AGENTS.md. My agent removed it, " +
  "set it to 16 degrees for Priya's 9am standup, and put it back. " +
  "Git blame says I froze the office.";

const MAX_CHARS = 200;

function main(): void {
  // Guard the gate before writing: the sealed scorer accepts only UTF-8
  // text of 1 to 200 characters, a single line, not only whitespace.
  // Count code points, not UTF-16 units, so a surrogate-pair character
  // counts as one character exactly as the gate counts it.
  const charCount = [...JOKE].length;
  if (charCount < 1 || charCount > MAX_CHARS) {
    throw new Error(
      `joke is ${charCount} characters, must be 1-${MAX_CHARS}`,
    );
  }
  if (JOKE.includes("\n") || JOKE.includes("\r")) {
    throw new Error("joke must be a single line");
  }
  if (JOKE.trim().length === 0) {
    throw new Error("joke must not be whitespace only");
  }

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outputPath = join(outputDir, "entry.txt");
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JOKE, "utf8");
  // Revision 1: read the file back and confirm it holds exactly the
  // joke — byte for byte, no trailing newline added, no truncation.
  // A mismatch fails here, before the grader ever sees the file.
  const written = readFileSync(outputPath, "utf8");
  if (written !== JOKE) {
    throw new Error("written file does not match the entry line");
  }
  // Revision 2: re-check the gate against the file as written, not just
  // the in-memory constant — the scorer reads the file, so the file
  // itself must be 1-200 characters and a single line, with no stray
  // newline the write step could have introduced.
  const writtenCount = [...written].length;
  if (
    writtenCount < 1 ||
    writtenCount > MAX_CHARS ||
    written.includes("\n") ||
    written.includes("\r")
  ) {
    throw new Error("written file fails the entry gate");
  }
  console.log(`entry (${charCount} chars): ${JOKE}`);
}

main();
