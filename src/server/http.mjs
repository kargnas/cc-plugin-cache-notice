import { SettingsError } from "../settings.mjs";

const BODY_LIMIT = 64 * 1024;

export const HEADERS = Object.freeze({
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
});

export function listen(server, port, host) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.off("error", reject);
      resolve(server.address().port);
    });
  });
}

export function close(server, { force = false } = {}) {
  return new Promise((resolve) => {
    server.close(() => resolve());
    if (force) server.closeAllConnections();
  });
}

export function send(response, status, body, type = "application/json; charset=utf-8") {
  response.writeHead(status, { ...HEADERS, "Content-Type": type });
  response.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

export async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > BODY_LIMIT) throw new SettingsError("error.bodyTooLarge");
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new SettingsError("error.bodyNotJson");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw new SettingsError("error.notObject");
  return body;
}

export function requestUrl(request) {
  try {
    return new URL(request.url, "http://localhost");
  } catch {
    return null;
  }
}

export function decodeSegment(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function router(table) {
  const routes = Object.entries(table).map(([key, handler]) => {
    const [method, pattern] = key.split(" ");
    const names = [];
    const source = pattern
      .split("/")
      .map((part) => {
        if (!part.startsWith(":")) return escapeRegex(part);
        names.push(part.slice(1));
        return "([^/]+)";
      })
      .join("/");
    return { method, regex: new RegExp(`^${source}$`), names, handler };
  });
  return (method, route) => {
    for (const { method: wanted, regex, names, handler } of routes) {
      const match = wanted === method ? regex.exec(route) : null;
      if (!match) continue;
      const values = match.slice(1).map(decodeSegment);
      if (values.includes(null)) return null;
      return { handler, params: Object.fromEntries(names.map((name, index) => [name, values[index]])) };
    }
    return null;
  };
}

export class ApiError extends Error {
  constructor(status, code, params = {}, extra = {}) {
    super(code);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.params = params;
    this.extra = extra;
  }
}

export function errorReply(error, t) {
  if (error instanceof ApiError) return [error.status, { error: t(error.code, error.params), code: error.code, params: error.params, ...error.extra }];
  if (!(error instanceof SettingsError)) return [500, { error: error.message }];
  const body = { error: t(error.code, error.params), code: error.code, params: error.params };
  return error.unknownKeys ? [422, { ...body, unknownKeys: error.unknownKeys }] : [400, body];
}

export function sinceParam(url) {
  const value = url.searchParams.get("since");
  if (value === null) return null;
  const time = /^\d{4}-\d{2}-\d{2}T/.test(value) ? Date.parse(value) : Number.NaN;
  if (Number.isNaN(time)) throw new ApiError(400, "fleet.error.since");
  return time;
}
