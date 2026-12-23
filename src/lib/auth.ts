import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "rayen_session";

export function getPassword(): string {
  return process.env.RAYEN_PASSWORD || "rayen159753";
}

function secret(): string {
  return `rama-rayen-inbox::${getPassword()}`;
}

export function makeSessionValue(): string {
  return createHmac("sha256", secret()).update("authorized").digest("hex");
}

export function verifyPassword(input: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(getPassword());
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifySession(value: string | undefined): boolean {
  if (!value) return false;
  const expected = Buffer.from(makeSessionValue(), "hex");
  const actual = Buffer.from(value, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
