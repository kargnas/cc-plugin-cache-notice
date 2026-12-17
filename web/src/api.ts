export class RequestError extends Error {
  status: number;
  body: Record<string, unknown>;

  constructor(message: string, status: number, body: Record<string, unknown>) {
    super(message);
    this.name = "RequestError";
    this.status = status;
    this.body = body;
  }
}

async function call<T>(method: string, route: string, body?: unknown): Promise<T> {
  const response = await fetch(route, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new RequestError(text || `HTTP ${response.status}`, response.status, {});
  }
  if (!response.ok) throw new RequestError(typeof parsed.error === "string" ? parsed.error : `HTTP ${response.status}`, response.status, parsed);
  return parsed as T;
}

export const api = {
  get: <T>(route: string) => call<T>("GET", route),
  post: <T>(route: string, body: unknown = {}) => call<T>("POST", route, body),
  put: <T>(route: string, body: unknown) => call<T>("PUT", route, body),
  patch: <T>(route: string, body: unknown) => call<T>("PATCH", route, body),
  delete: <T>(route: string) => call<T>("DELETE", route),
};

export const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

export type Settings = {
  enabled: boolean;
  notifyOnToolResponses: boolean;
  notifyOnFinalResponse: boolean;
  responseLines: "breaks" | "all" | "off";
  turnSummary: "off" | "end" | "every";
  breakBelowPercent: number;
  minReusableTokens: number;
  minRewrittenTokens: number;
  ignoreModels: string[];
  excludeCauses: string[];
  format: "detailed" | "compact";
  language: string;
  pushNotification: "off" | "final" | "all";
  ntfyServer: string;
  ntfyTopic: string;
  history: boolean;
  pushFormat: { mode: "chips" | "template"; chips: string[]; title: string; body: string; tags: string[]; priority: number };
  server: { autoStart: boolean; tailnet: boolean; lan: boolean };
  zgap: { url: string };
};

export type SettingsMeta = {
  settings: Settings;
  defaults: Settings;
  languages: { code: string; name: string }[];
  chips: string[];
  placeholders: string[];
  defaultTitle: string;
  ntfyTokenSet: boolean;
};

export type PeerSettings = { settings: Settings; ntfyTokenSet: boolean; version: string; protocol: number; keys: string[] };

export type Routes = { tailnet?: string; lan?: string };

export type Device = {
  id: string;
  name: string;
  self: boolean;
  routes: Routes;
  route: "tailnet" | "lan" | null;
  version: string | null;
  protocol: number | null;
  paired: boolean;
  pairedAt: string | null;
  reachable: boolean;
  lastSeen: string | null;
};

export type Source = { available: true } | { available: false; reason: string; message: string };

export type ExposureState = { enabled: boolean; active: boolean; url: string | null; error: string | null };

export type Fleet = {
  devices: Device[];
  sources: { tailnet: Source; lan: Source };
  exposure: { tailnet: ExposureState; lan: ExposureState };
  discoveredAt: string;
};

export type ApplyResult = {
  id: string;
  name: string | null;
  self?: boolean;
  result: "ok" | "rejected" | "unreachable";
  reason?: string;
  settings?: Settings | null;
  unknownKeys?: string[];
};

export type PairingCode = { code: string; expiresAt: string; name: string; exposed: boolean };

export type ZgapStatus = {
  state: "off" | "pending" | "connected" | "expired";
  url: string;
  verificationUri?: string;
  userCode?: string;
  pendingExpiresAt?: string;
  reason?: string;
};

export type SessionOverrides = {
  responseLines?: "breaks" | "all" | "off";
  notifyOnToolResponses?: boolean;
  notifyOnFinalResponse?: boolean;
};

export type SessionOverridePatch = {
  responseLines?: "breaks" | "all" | "off" | null;
  notifyOnToolResponses?: boolean | null;
  notifyOnFinalResponse?: boolean | null;
};

export type SessionDefaults = Pick<Settings, "enabled" | "responseLines" | "notifyOnToolResponses" | "notifyOnFinalResponse">;

export type SessionEntry = {
  id: string;
  device: string;
  deviceName: string;
  self: boolean;
  project: string | null;
  gitBranch: string | null;
  model: string | null;
  firstSeenAt: string | null;
  lastSeenAt: string | null;
  updatedAt: string | null;
  overrides: SessionOverrides;
};

export type SessionsDevice = {
  id: string;
  name: string;
  self: boolean;
  sessions: number;
  defaults: SessionDefaults;
};

export type UnreachableDevice = {
  id: string;
  name: string;
  reason: string;
};

export type SessionsResponse = {
  sessions: SessionEntry[];
  devices: SessionsDevice[];
  unreachable: UnreachableDevice[];
};
