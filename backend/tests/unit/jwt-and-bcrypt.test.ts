import { describe, expect, it } from "vitest";
import jwt from "jsonwebtoken";
import { env } from "../../src/config/env";
import { signToken, verifyToken } from "../../src/lib/jwt";
import { hashPassword, comparePassword } from "../../src/lib/bcrypt";

describe("JWT helpers", () => {
  it("signs and verifies a token with the admin claims", () => {
    const token = signToken({ id: "admin-1", username: "admin" });
    const payload = verifyToken(token);
    const decoded = jwt.decode(token) as jwt.JwtPayload;

    expect(payload).toEqual({ sub: "admin-1", id: "admin-1", username: "admin" });
    expect(decoded.sub).toBe("admin-1");
    expect(decoded.username).toBe("admin");
    expect(decoded.exp ?? 0).toBeGreaterThan(decoded.iat ?? 0);
  });

  it("rejects malformed, expired, wrong-secret, and incomplete tokens", () => {
    expect(() => verifyToken("not-a-token")).toThrow();
    expect(() => verifyToken("not-a-token")).toThrow(
      expect.objectContaining({ statusCode: 401, message: "Invalid or expired token" }),
    );

    const expired = jwt.sign(
      { sub: "admin-1", id: "admin-1", username: "admin" },
      env.JWT_SECRET,
      { expiresIn: -10 },
    );
    expect(() => verifyToken(expired)).toThrow(
      expect.objectContaining({ statusCode: 401, message: "Invalid or expired token" }),
    );

    const wrongSecret = jwt.sign(
      { sub: "admin-1", id: "admin-1", username: "admin" },
      "another-secret-key-with-enough-length",
      { expiresIn: "1d" },
    );
    expect(() => verifyToken(wrongSecret)).toThrow(
      expect.objectContaining({ statusCode: 401 }),
    );

    const incomplete = jwt.sign({ sub: "admin-1" }, env.JWT_SECRET, { expiresIn: "1d" });
    expect(() => verifyToken(incomplete)).toThrow(
      expect.objectContaining({ statusCode: 401, message: "Invalid token payload" }),
    );
  });
});

describe("bcrypt helpers", () => {
  it("hashes passwords and verifies them", async () => {
    const hash = await hashPassword("secret-password");
    expect(hash).not.toBe("secret-password");
    await expect(comparePassword("secret-password", hash)).resolves.toBe(true);
    await expect(comparePassword("wrong-password", hash)).resolves.toBe(false);
  });
});
