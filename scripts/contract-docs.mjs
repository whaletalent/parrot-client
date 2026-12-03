import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { format } from "prettier";

// Node 24 strips the types natively, so the script reads the real CONTRACT.
const { CONTRACT } = await import(
  new URL("../packages/elements/src/contract.ts", import.meta.url)
);

const START = "<!-- contract:start -->";
const END = "<!-- contract:end -->";

// Prose for each contract entry. A contract entry without a line here makes
// the script throw, so a new event or status cannot ship undocumented.
const EVENTS = {
  "parrot:ready": ["`{ you, users }`", "The room accepted the token."],
  "parrot:message": ["the message", "A message arrived (also your own)."],
  "parrot:unread": ["number", "The unread count changed."],
  "parrot:presence": ["users array", "Someone joined or left."],
  "parrot:status": ["a status below", "The connection status changed."],
  "parrot:error": [
    "`{ code, message }`",
    "Something failed; the widget shows a banner and keeps running.",
  ],
  "parrot:token-expiring": [
    "`{ exp }`",
    "About 60 s before `exp` (`parrot-chat` only): set a fresh `token`.",
  ],
};
const STATUSES = {
  idle: "No token yet.",
  connecting: "Opening the socket.",
  online: "Connected and authenticated.",
  offline: "Connection lost; retrying with backoff.",
  unavailable: "Unrecoverable without new input (for example a closed room).",
  "needs-token": "The token was rejected or has expired.",
};

function need(map, key, what) {
  if (!map[key])
    throw new Error(`contract-docs: no description for ${what} ${key}`);
  return map[key];
}

const code = (list) =>
  list.length ? list.map((x) => `\`${x}\``).join(", ") : "none";

export async function contractMarkdown() {
  const rows = Object.entries(CONTRACT.elements).map(
    ([tag, e]) =>
      `| \`<${tag}>\` | ${code(e.attributes)} | ${code(e.parts)} | ${code(e.slots)} |`,
  );
  const events = CONTRACT.events.map((name) => {
    const [detail, text] = need(EVENTS, name, "event");
    return `| \`${name}\` | ${detail} | ${text} |`;
  });
  const statuses = CONTRACT.statuses.map(
    (s) => `| \`${s}\` | ${need(STATUSES, s, "status")} |`,
  );
  const md = [
    "#### Elements",
    "",
    "| Element | Attributes | Parts | Slots |",
    "| --- | --- | --- | --- |",
    ...rows,
    "",
    "#### Events",
    "",
    "| Event | `detail` | When |",
    "| --- | --- | --- |",
    ...events,
    "",
    "#### Statuses",
    "",
    "| Status | Meaning |",
    "| --- | --- |",
    ...statuses,
    "",
    "#### Theme tokens",
    "",
    code(CONTRACT.tokens) + ".",
    "",
  ].join("\n");
  return format(md, { parser: "markdown" });
}

/** The README block between the markers, markers excluded. */
export function extractBlock(readme) {
  const a = readme.indexOf(START);
  const b = readme.indexOf(END);
  if (a < 0 || b < a) throw new Error("README is missing the contract markers");
  return readme.slice(a + START.length, b).replace(/^\n+|\n+$/g, "") + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await contractMarkdown();
  if (process.argv.includes("--write")) {
    const path = new URL("../README.md", import.meta.url);
    const readme = await readFile(path, "utf8");
    const a = readme.indexOf(START) + START.length;
    const b = readme.indexOf(END);
    await writeFile(
      path,
      `${readme.slice(0, a)}\n\n${out}\n${readme.slice(b)}`,
    );
  } else {
    process.stdout.write(out);
  }
}
