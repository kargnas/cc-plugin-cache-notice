import { createRequire as __createRequire } from "node:module";
const require = __createRequire(import.meta.url);

// src/relay.mjs
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";

// src/marks.mjs
var STATUS_MARKS = Object.freeze({ kept: "🟢", low: "🟡", broke: "🔴" });
var TURN_MARKS = Object.freeze({ final: "📊", running: "📈" });
var LINE_PREFIXES = Object.freeze([...Object.values(STATUS_MARKS), ...Object.values(TURN_MARKS)]);

// src/relay.mjs
var HOOK_PREFIX = /^[A-Za-z]+(?::[a-z]+)? says: /;
var NOTICE_MARKS = LINE_PREFIXES.map((prefix) => Buffer.from(prefix));
function parseJsonLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}
function cacheLine(text) {
  const content = text.replace(HOOK_PREFIX, "");
  return content !== text && LINE_PREFIXES.some((prefix) => content.startsWith(prefix)) ? content : null;
}
function unhideCacheNotice(line, newId = randomUUID) {
  const message = parseJsonLine(line);
  if (message?.type !== "system" || message.subtype !== "informational" || typeof message.content !== "string") return null;
  const parts = message.content.split("\n");
  const unhidden = parts.map(cacheLine);
  if (unhidden.every((content) => content === null)) return null;
  return parts.map((part, index) => JSON.stringify({ ...message, ...index > 0 && message.uuid !== void 0 ? { uuid: newId() } : {}, content: unhidden[index] ?? part }));
}
function createLineRelay(write) {
  let pending = Buffer.alloc(0);
  return {
    push(chunk) {
      const data = pending.length ? Buffer.concat([pending, chunk]) : chunk;
      const out = [];
      let start = 0;
      let newline = data.indexOf(10, start);
      while (newline !== -1) {
        const line = data.subarray(start, newline);
        const rewritten = NOTICE_MARKS.some((mark) => line.includes(mark)) ? unhideCacheNotice(line.toString("utf8")) : null;
        out.push(rewritten === null ? data.subarray(start, newline + 1) : Buffer.from(`${rewritten.join("\n")}
`));
        start = newline + 1;
        newline = data.indexOf(10, start);
      }
      pending = data.subarray(start);
      return out.length ? write(Buffer.concat(out)) : true;
    },
    end() {
      if (pending.length) write(pending);
    }
  };
}
function runRelay([command, ...args]) {
  const child = spawn(command, args, { stdio: ["inherit", "pipe", "inherit"] });
  const relay = createLineRelay((buffer) => process.stdout.write(buffer));
  child.stdout.on("data", (chunk) => {
    if (!relay.push(chunk)) {
      child.stdout.pause();
      process.stdout.once("drain", () => child.stdout.resume());
    }
  });
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => child.kill(signal));
  child.on("error", (error) => {
    process.stderr.write(`cache-notice t3 wrapper: ${error.message}
`);
    process.exit(127);
  });
  child.on("close", (code, signal) => {
    relay.end();
    process.stdout.write("", () => {
      if (signal) {
        process.removeAllListeners(signal);
        process.kill(process.pid, signal);
      } else process.exit(code ?? 1);
    });
  });
}

// src/t3-claude.mjs
runRelay(process.argv.slice(2));
