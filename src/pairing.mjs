import { randomInt } from "node:crypto";
import { sameSecret } from "./peers.mjs";

const PAIRING_TTL_MS = 5 * 60_000;
const PAIRING_ATTEMPTS = 5;
export const PAIRING_CODE = /^\d{6}$/;

export function createPairing({ now = Date.now } = {}) {
  let active = null;
  const live = () => {
    if (active && now() >= active.expiresAt) active = null;
    return active;
  };
  const shown = () => {
    const code = live();
    return code && { code: code.code, expiresAt: new Date(code.expiresAt).toISOString() };
  };
  return {
    issue() {
      if (!live()) active = { code: String(randomInt(0, 1_000_000)).padStart(6, "0"), expiresAt: now() + PAIRING_TTL_MS, wrong: 0 };
      return shown();
    },
    redeem(code) {
      const current = live();
      if (!current) return { ok: false, reason: "noCode" };
      if (sameSecret(code, current.code)) {
        active = null;
        return { ok: true };
      }
      current.wrong += 1;
      if (current.wrong < PAIRING_ATTEMPTS) return { ok: false, reason: "wrongCode", left: PAIRING_ATTEMPTS - current.wrong };
      active = null;
      return { ok: false, reason: "locked" };
    },
  };
}
