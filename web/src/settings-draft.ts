import type { Settings } from "./api";

type Value = Settings[keyof Settings];
type Group = Record<string, unknown>;

const isGroup = (value: unknown): value is Group => typeof value === "object" && value !== null && !Array.isArray(value);

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export type Patch = Partial<Record<keyof Settings, Value | Group>>;

export function changedPatch(saved: Settings, draft: Settings): Patch {
  const patch: Patch = {};
  for (const key of Object.keys(draft) as (keyof Settings)[]) {
    const before: unknown = saved[key];
    const after: unknown = draft[key];
    if (isGroup(after) && isGroup(before)) {
      const changed = Object.fromEntries(Object.entries(after).filter(([name, value]) => !same(before[name], value)));
      if (Object.keys(changed).length) patch[key] = changed;
    } else if (!same(before, after)) {
      patch[key] = draft[key];
    }
  }
  return patch;
}

export const changeCount = (patch: Patch) => Object.values(patch).reduce<number>((sum, value) => sum + (isGroup(value) ? Object.keys(value).length : 1), 0);

export function readPath(settings: Settings, path: readonly string[]): unknown {
  return path.reduce<unknown>((node, part) => (isGroup(node) ? node[part] : undefined), settings);
}

export function writePath(settings: Settings, path: readonly string[], value: unknown): Settings {
  const [key, sub] = path as [keyof Settings, string | undefined];
  if (sub === undefined) return { ...settings, [key]: value };
  return { ...settings, [key]: { ...(settings[key] as Group), [sub]: value } };
}

export function rebase(previousSaved: Settings, draft: Settings, nextSaved: Settings): Settings {
  let next = draft;
  for (const key of Object.keys(nextSaved) as (keyof Settings)[]) {
    const fresh = nextSaved[key];
    if (isGroup(fresh) && isGroup(previousSaved[key]) && isGroup(draft[key])) {
      for (const [name, value] of Object.entries(fresh)) {
        if (same((previousSaved[key] as Group)[name], (draft[key] as Group)[name])) next = writePath(next, [key, name], value);
      }
    } else if (same(previousSaved[key], draft[key])) {
      next = writePath(next, [key], fresh);
    }
  }
  return next;
}
