import nodemailer from "nodemailer";
import { env } from "../config/env";
import { logger } from "./logger";

export function isEmailResetConfigured(): boolean {
  return Boolean(env.SMTP_USER && env.SMTP_PASS && (env.RESET_EMAIL_TO ?? env.SMTP_USER));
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

  await transporter.sendMail({
    from: env.SMTP_FROM ?? user,
    to,
    subject: "Kode Reset Kata Sandi Admin — Nur'Qulbi Catering",
    text: [
      `Kode reset kata sandi admin Nur'Qulbi Catering: ${code}`,
      "",
      "Kode ini berlaku selama 10 menit dan hanya dapat dipakai sekali.",
      "Masukkan kode tersebut di halaman login panel admin bersama password baru Anda.",
      "Jika Anda tidak meminta reset kata sandi, abaikan email ini.",
    ].join("\n"),
    html: [
      "<p>Kode reset kata sandi admin Nur'Qulbi Catering:</p>",
      `<p style="font-size:24px;font-weight:bold;letter-spacing:4px">${code}</p>`,
      "<p>Kode ini berlaku selama <strong>10 menit</strong> dan hanya dapat dipakai sekali. Masukkan kode tersebut di halaman login panel admin bersama password baru Anda.</p>",
      "<p>Jika Anda tidak meminta reset kata sandi, abaikan email ini.</p>",
    ].join(""),
  });

  logger.info("Password reset code email sent");
}
