import { describe, expect, it } from "vitest";
import { TOKEN_STORAGE_KEY } from "@/lib/constants";
import {
  clearSession,
  getStoredToken,
  readSession,
  saveSession,
} from "@/lib/authSession";

describe("authSession", () => {
  it("returns null when no session is stored", () => {
    expect(readSession()).toBeNull();
    expect(getStoredToken()).toBeNull();
  });

  it("saves, reads, and clears a session with a user", () => {
    const user = { id: "admin-1", username: "admin" };
    saveSession("jwt-token", user);

    expect(JSON.parse(window.localStorage.getItem(TOKEN_STORAGE_KEY) ?? "null")).toEqual({
      token: "jwt-token",
      user,
    });
    expect(readSession()).toEqual({ token: "jwt-token", user });
    expect(getStoredToken()).toBe("jwt-token");

    clearSession();
    expect(readSession()).toBeNull();
    expect(getStoredToken()).toBeNull();
  });

  it("stores a session without an optional user", () => {
    saveSession("jwt-token");
    expect(readSession()).toEqual({ token: "jwt-token", user: undefined });
  });

  it("supports legacy raw JWT values", () => {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, "legacy.jwt.value");
    expect(readSession()).toEqual({ token: "legacy.jwt.value" });
    expect(getStoredToken()).toBe("legacy.jwt.value");
  });

  it("rejects malformed or empty session payloads", () => {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, "null");
    expect(readSession()).toBeNull();

    window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify({ token: "" }));
    expect(readSession()).toBeNull();

    window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify({ token: 123 }));
    expect(readSession()).toBeNull();

    window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify({}));
    expect(readSession()).toBeNull();
  });
});
