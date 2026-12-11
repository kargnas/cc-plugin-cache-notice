import type { Settings } from "./api";

type Group = Record<string, unknown>;

const isGroup = (value: unknown): value is Group => typeof value === "object" && value !== null && !Array.isArray(value);

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function readPath(settings: Settings, path: readonly string[]): unknown {
  return path.reduce<unknown>((node, part) => (isGroup(node) ? node[part] : undefined), settings);
}

export function writePath(settings: Settings, path: readonly string[], value: unknown): Settings {
  const [key, sub] = path as [keyof Settings, string | undefined];
  if (sub === undefined) return { ...settings, [key]: value };
  return { ...settings, [key]: { ...(settings[key] as Group), [sub]: value } };
}

export function patchOf(path: readonly string[], value: unknown): Group {
  const [key, sub] = path;
  return { [key]: sub === undefined ? value : { [sub]: value } };
}
