import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const EXAMPLE_DOMAINS = new Set(["example.com", "example.org", "example.net"]);

export const RULES = Object.freeze([
  {
    name: "tailnet host name",
    pattern: /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:ts|tailscale)\.net\b/gi,
    allowed: (match) => match.toLowerCase() === "example.ts.net",
  },
  {
    name: "tailnet address",
    pattern: /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/g,
    allowed: () => false,
  },
  {
    name: "private server host",
    pattern: /(?:[a-z][a-z0-9+.-]*:\/\/)?(?:[a-z0-9-]+\.)*zz\.gg\b(?::\d+)?(?:\/[^\s"'`<>()]*)?/gi,
    allowed: (match) => /^https:\/\/ai-proxy\.zz\.gg(?:\/|$)/.test(match),
  },
  {
    name: "private ntfy server",
    pattern: /https?:\/\/[^\s"'`<>()]*ntfy[^\s"'`<>()]*/gi,
    allowed: (match) => ["ntfy.sh", "ntfy.example.com"].includes(new URL(match.replace(/[.,;:]+$/, "")).hostname),
  },
  {
    name: "email address",
    pattern: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g,
    allowed: (match) => EXAMPLE_DOMAINS.has(match.split("@")[1].toLowerCase()),
  },
  {
    name: "absolute home path",
    pattern: /(?:^|[^\w.~])\/(?:Users|home)\/[A-Za-z0-9._-]+|\b[A-Za-z]:\\{1,2}Users\\{1,2}[A-Za-z0-9._-]+/g,
    allowed: () => false,
  },
]);

export function scanText(text) {
  const findings = [];
  text.split("\n").forEach((line, index) => {
    for (const rule of RULES) {
      for (const match of line.matchAll(rule.pattern)) {
        const found = match[0].trim();
        if (!rule.allowed(found)) findings.push({ line: index + 1, rule: rule.name, match: found });
      }
    }
  });
  return findings;
}

const IMAGE_FILE = /\.(?:png|jpe?g|gif|webp)$/i;

function trackedFiles() {
  return execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { cwd: ROOT, encoding: "utf8" })
    .split("\0")
    .filter((file) => file && !IMAGE_FILE.test(file) && fs.existsSync(path.join(ROOT, file)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const findings = trackedFiles().flatMap((file) => scanText(fs.readFileSync(path.join(ROOT, file), "utf8")).map((finding) => ({ file, ...finding })));
  for (const { file, line, rule, match } of findings) console.error(`${file}:${line}: ${rule}: ${match}`);
  if (findings.length) {
    console.error(`public-repository scan found ${findings.length} problem(s). Use example.ts.net, ntfy.example.com, and ~/ in examples.`);
    process.exit(1);
  }
  console.log("public-repository scan: clean");
}
