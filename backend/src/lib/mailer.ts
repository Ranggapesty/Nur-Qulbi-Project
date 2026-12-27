import nodemailer from "nodemailer";
import { env } from "../config/env";
import { logger } from "./logger";
import { buildPasswordResetEmail } from "./passwordResetEmail";

export function isEmailResetConfigured(): boolean {
  return Boolean(env.SMTP_USER && env.SMTP_PASS && (env.RESET_EMAIL_TO ?? env.SMTP_USER));
}

function isLocalHostname(hostname: string): boolean {
  return ["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"].includes(hostname);
}

function resolveAppUrl(): string {
  const candidates = env.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => {
      if (!/^https?:\/\//i.test(origin) || origin.includes("*")) return false;
      try {
        return !isLocalHostname(new URL(origin).hostname);
      } catch {
        return false;
      }
    });

  return (candidates[0] ?? "https://nurqulbicatering.web.id").replace(/\/+$/, "");
}

export async function sendPasswordResetEmail(code: string): Promise<void> {
  const user = env.SMTP_USER;
  const pass = env.SMTP_PASS;
  const to = env.RESET_EMAIL_TO ?? user;
  if (!user || !pass || !to) {
    throw new Error("SMTP credentials are not configured");
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user, pass },
  });

  const resetEmail = buildPasswordResetEmail({ code, appUrl: resolveAppUrl() });
  const fromAddress = env.SMTP_FROM ?? user;
  const from = fromAddress.includes("<")
    ? fromAddress
    : `"Nur'Qulbi Catering" <${fromAddress}>`;

  await transporter.sendMail({
    from,
    to,
    subject: resetEmail.subject,
    text: resetEmail.text,
    html: resetEmail.html,
  });

  logger.info("Password reset code email sent");
}
