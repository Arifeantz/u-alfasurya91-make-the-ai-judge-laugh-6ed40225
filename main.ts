import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// One office joke, kept as a single line on purpose.
const quipLimit = 200;
const officeQuip =
  "I put 'Never touch the thermostat' in AGENTS.md. My agent removed it, set it to 16 degrees for Priya's 9am standup, and put it back. Git blame says I froze the office.";

// Where the sealed gate looks for the finished line.
function targetFolder(): string {
  const picked = process.env.MAKEFUN_OUTPUT_DIR;
  if (picked && picked.trim().length > 0) {
    return picked;
  }
  return "/output";
}

// The gate only accepts one short, non-empty line.
function checkQuip(text: string): void {
  if (text.length < 1 || text.length > quipLimit) {
    throw new Error(
      `quip must be 1-${quipLimit} characters, got ${text.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("quip must not be blank");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("quip must stay on one line");
  }
}

async function run(): Promise<void> {
  checkQuip(officeQuip);
  const folder = targetFolder();
  await mkdir(folder, { recursive: true });
  const destination = resolve(folder, "entry.txt");
  // A trailing newline ends the file; the joke itself stays one line.
  await writeFile(destination, `${officeQuip}\n`, "utf8");
  console.log(`wrote ${officeQuip.length} characters to ${destination}`);
}

run().catch((problem: unknown) => {
  console.error("could not write the entry:", problem);
  process.exit(1);
});
