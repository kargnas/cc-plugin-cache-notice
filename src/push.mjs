import os from "node:os";
import path from "node:path";

const PUSH_TIMEOUT_MS = 3_000;

export const pushContext = (cwd, hostname = os.hostname()) => ({ project: cwd ? path.basename(cwd) : null, host: hostname.split(".")[0] || null });

export async function sendPush({ ntfyServer, ntfyTopic }, content, token = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const body = JSON.stringify({ topic: ntfyTopic, ...content });
  const response = await fetch(`${ntfyServer}/`, { method: "POST", headers, body, signal: AbortSignal.timeout(PUSH_TIMEOUT_MS) });
  if (response.ok) return;
  const reason = await response.json().then((error) => error?.error, () => null);
  throw new Error(`ntfy answered HTTP ${response.status}${reason ? ` (${reason})` : ""}`);
}
