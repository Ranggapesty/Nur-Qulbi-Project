import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../../src/config/env";

const mocks = vi.hoisted(() => ({
  createTransport: vi.fn(),
  sendMail: vi.fn(),
}));

vi.mock("nodemailer", () => ({
  default: {
    createTransport: mocks.createTransport,
  },
}));

import { isEmailResetConfigured, sendPasswordResetEmail } from "../../src/lib/mailer";

const ORIGINAL_ENV = {
  SMTP_HOST: env.SMTP_HOST,
  SMTP_PORT: env.SMTP_PORT,
  SMTP_USER: env.SMTP_USER,
  SMTP_PASS: env.SMTP_PASS,
  SMTP_FROM: env.SMTP_FROM,
  RESET_EMAIL_TO: env.RESET_EMAIL_TO,
  CORS_ORIGIN: env.CORS_ORIGIN,
};

function resetEnv() {
  Object.assign(env, ORIGINAL_ENV);
}

describe("password reset mailer", () => {
  beforeEach(() => {
    resetEnv();
    env.SMTP_USER = undefined;
    env.SMTP_PASS = undefined;
    env.SMTP_FROM = undefined;
    env.RESET_EMAIL_TO = undefined;
    mocks.createTransport.mockReset();
    mocks.sendMail.mockReset();
    mocks.createTransport.mockReturnValue({ sendMail: mocks.sendMail });
    mocks.sendMail.mockResolvedValue({ messageId: "test-message" });
  });

  afterEach(() => {
    resetEnv();
  });

  it("reports email reset as configured only when credentials and a recipient exist", () => {
    expect(isEmailResetConfigured()).toBe(false);

    env.SMTP_USER = "sender@example.test";
    env.SMTP_PASS = "app-password";
    expect(isEmailResetConfigured()).toBe(true);

    env.RESET_EMAIL_TO = "";
    expect(isEmailResetConfigured()).toBe(false);

    env.RESET_EMAIL_TO = "recipient@example.test";
    env.SMTP_PASS = "";
    expect(isEmailResetConfigured()).toBe(false);
  });

  it("refuses to send when credentials are missing", async () => {
    env.SMTP_USER = undefined;
    env.SMTP_PASS = undefined;
    env.RESET_EMAIL_TO = undefined;

    await expect(sendPasswordResetEmail("123456")).rejects.toThrow(
      "SMTP credentials are not configured",
    );
    expect(mocks.createTransport).not.toHaveBeenCalled();
  });

  it("sends the OTP email with a wrapped sender and a valid frontend URL", async () => {
    env.SMTP_HOST = "smtp.example.test";
    env.SMTP_PORT = 587;
    env.SMTP_USER = "sender@example.test";
    env.SMTP_PASS = "app-password";
    env.SMTP_FROM = undefined;
    env.RESET_EMAIL_TO = undefined;
    env.CORS_ORIGIN =
      "http://localhost:3000, http://127.0.0.1:3000, https://*.vercel.app, https://app.example.test/, http://other.test";

    await sendPasswordResetEmail("654321");

    expect(mocks.createTransport).toHaveBeenCalledWith({
      host: "smtp.example.test",
      port: 587,
      secure: false,
      auth: { user: "sender@example.test", pass: "app-password" },
    });
    expect(mocks.sendMail).toHaveBeenCalledOnce();

    const payload = mocks.sendMail.mock.calls[0][0];
    expect(payload.from).toBe('"Nur\'Qulbi Catering" <sender@example.test>');
    expect(payload.to).toBe("sender@example.test");
    expect(payload.subject).toContain("Nur'Qulbi");
    expect(payload.text).toContain("654321");
    expect(payload.text).toContain("https://app.example.test/reset-code");
    expect(payload.html.replace(/<[^>]+>/g, "").replace(/&nbsp;|\s+/g, "")).toContain("654321");
    expect(payload.html).toContain("https://app.example.test/reset-code");
  });

  it("uses secure port 465, preserves a formatted sender, and falls back to the production URL", async () => {
    env.SMTP_PORT = 465;
    env.SMTP_USER = "sender@example.test";
    env.SMTP_PASS = "app-password";
    env.SMTP_FROM = "Admin <admin@example.test>";
    env.RESET_EMAIL_TO = "recipient@example.test";
    env.CORS_ORIGIN = "http://localhost:3000, http://127.0.0.1:3000, https://*.vercel.app";

    await sendPasswordResetEmail("111222");

    expect(mocks.createTransport).toHaveBeenCalledWith({
      host: env.SMTP_HOST,
      port: 465,
      secure: true,
      auth: { user: "sender@example.test", pass: "app-password" },
    });
    const payload = mocks.sendMail.mock.calls[0][0];
    expect(payload.from).toBe("Admin <admin@example.test>");
    expect(payload.to).toBe("recipient@example.test");
    expect(payload.text).toContain("https://nurqulbicatering.web.id/reset-code");
  });

  it("propagates transport failures", async () => {
    env.SMTP_USER = "sender@example.test";
    env.SMTP_PASS = "app-password";
    mocks.sendMail.mockRejectedValue(new Error("SMTP timeout"));

    await expect(sendPasswordResetEmail("999888")).rejects.toThrow("SMTP timeout");
  });
});
