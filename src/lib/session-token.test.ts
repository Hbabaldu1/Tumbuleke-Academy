import { describe, expect, it } from "vitest";
import { createSessionToken, hashSessionToken, resolveSessionToken } from "./session-token";

describe("database-backed session token resolution", () => {
  it("creates high-entropy tokens and stores only a deterministic hash", () => {
    const token = createSessionToken();
    expect(token).not.toBe(hashSessionToken(token));
    expect(hashSessionToken(token)).toBe(hashSessionToken(token));
    expect(createSessionToken()).not.toBe(token);
  });

  it("accepts a recorded unexpired token and rejects an expired one", async () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const records = new Map([[hashSessionToken("valid"), { expiresAt: new Date("2026-01-02T00:00:00Z") }], [hashSessionToken("expired"), { expiresAt: new Date("2025-12-31T23:59:59Z") }]]);
    const lookup = async (hash: string) => records.get(hash) ?? null;
    await expect(resolveSessionToken("valid", lookup, now)).resolves.toEqual({ expiresAt: new Date("2026-01-02T00:00:00Z") });
    await expect(resolveSessionToken("expired", lookup, now)).resolves.toBeNull();
  });

  it("rejects copied tokens after their database record is revoked", async () => {
    const token = "copied-token";
    const records = new Map([[hashSessionToken(token), { expiresAt: new Date("2026-01-02T00:00:00Z") }]]);
    const lookup = async (hash: string) => records.get(hash) ?? null;
    expect(await resolveSessionToken(token, lookup, new Date("2026-01-01T00:00:00Z"))).not.toBeNull();
    records.delete(hashSessionToken(token));
    await expect(resolveSessionToken(token, lookup, new Date("2026-01-01T00:00:00Z"))).resolves.toBeNull();
  });
});
