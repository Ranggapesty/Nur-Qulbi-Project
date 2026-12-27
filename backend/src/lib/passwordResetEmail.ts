interface BuildPasswordResetEmailOptions {
  code: string;
  appUrl: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildPasswordResetEmail({ code, appUrl }: BuildPasswordResetEmailOptions) {
  const safeCode = escapeHtml(code);
  const safeAppUrl = escapeHtml(appUrl.replace(/\/+$/, ""));
  const verificationUrl = `${safeAppUrl}/reset-code`;
  const year = new Date().getFullYear();
  const digits = safeCode.split("");

  const digitCells = digits
    .map(
      (digit, index) =>
        `<td align="center" valign="middle" bgcolor="#F4FBF8" style="width:46px;height:58px;background-color:#F4FBF8;border:1px solid #CDE9DE;border-radius:14px;font-family:'Segoe UI',Arial,sans-serif;font-size:28px;line-height:58px;font-weight:700;color:#005537;">${digit}</td>${
          index < digits.length - 1
            ? '<td width="8" style="width:8px;line-height:1px;font-size:0;">&nbsp;</td>'
            : ""
        }`
    )
    .join("");

  const subject = "Kode Reset Kata Sandi Admin — Nur'Qulbi Catering";

  const text = [
    "Halo, Admin Nur'Qulbi.",
    "",
    "Kami menerima permintaan untuk mengatur ulang kata sandi akun admin Nur'Qulbi Catering.",
    `Kode verifikasi Anda: ${code}`,
    "",
    "Kode ini berlaku selama 10 menit dan hanya dapat digunakan sekali.",
    `Buka halaman verifikasi: ${verificationUrl}`,
    "",
    "Jika Anda tidak meminta reset kata sandi, abaikan email ini. Kata sandi Anda tidak akan berubah.",
    "",
    "Email otomatis dari panel admin Nur'Qulbi Catering. Mohon tidak membalas email ini.",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F2F0EC;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
    <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">
      Kode reset kata sandi admin Nur&#39;Qulbi Catering Anda berlaku selama 10 menit.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F2F0EC" style="width:100%;background-color:#F2F0EC;">
      <tr>
        <td align="center" style="padding:32px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="width:100%;max-width:560px;background-color:#FFFFFF;border:1px solid #E4E9E5;border-radius:24px;overflow:hidden;box-shadow:0 18px 48px -28px rgba(24,29,25,0.28);">
            <tr>
              <td style="height:6px;line-height:6px;font-size:0;background-color:#00704A;background-image:linear-gradient(90deg,#00704A 0%,#00915A 55%,#C99A2E 100%);">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:32px 28px 28px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 26px;">
                  <tr>
                    <td align="center" valign="middle" width="44" height="44" bgcolor="#00704A" style="width:44px;height:44px;background-color:#00704A;border-radius:50%;font-family:'Segoe UI',Arial,sans-serif;font-size:15px;font-weight:800;line-height:44px;color:#FFFFFF;text-align:center;">NQ</td>
                    <td style="padding-left:12px;font-family:'Segoe UI',Arial,sans-serif;">
                      <div style="font-size:15px;line-height:20px;font-weight:700;color:#00704A;">Nur&#39;Qulbi Catering</div>
                      <div style="margin-top:2px;font-size:10px;line-height:14px;letter-spacing:0.14em;text-transform:uppercase;color:#7A8A81;">Panel Admin</div>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 10px;font-family:'Segoe UI',Arial,sans-serif;font-size:11px;line-height:16px;letter-spacing:0.14em;text-transform:uppercase;font-weight:700;color:#00704A;">Reset Kata Sandi</p>
                <h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.25;font-weight:700;color:#13251C;">Kode verifikasi Anda</h1>
                <p style="margin:0 0 22px;font-family:'Segoe UI',Arial,sans-serif;font-size:15px;line-height:1.7;color:#4B5A52;">
                  Halo, Admin Nur&#39;Qulbi. Kami menerima permintaan untuk mengatur ulang kata sandi akun admin Nur&#39;Qulbi Catering. Masukkan kode 6 digit berikut di halaman verifikasi:
                </p>

                <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" bgcolor="#F8FBF9" style="margin:0 auto 22px;background-color:#F8FBF9;border:1px solid #E2EFE8;border-radius:18px;">
                  <tr>
                    <td align="center" style="padding:18px 14px;">
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
                        <tr>${digitCells}</tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 22px;font-family:'Segoe UI',Arial,sans-serif;font-size:14px;line-height:1.7;color:#4B5A52;text-align:center;">
                  Kode ini berlaku selama <strong style="color:#13251C;">10 menit</strong> dan hanya dapat digunakan <strong style="color:#13251C;">sekali</strong>.
                </p>

                <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 18px;">
                  <tr>
                    <td align="center" bgcolor="#00704A" style="border-radius:999px;background-color:#00704A;">
                      <a href="${verificationUrl}" target="_blank" style="display:inline-block;padding:14px 26px;font-family:'Segoe UI',Arial,sans-serif;font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#FFFFFF;text-decoration:none;border-radius:999px;">Buka Halaman Verifikasi</a>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 24px;font-family:'Segoe UI',Arial,sans-serif;font-size:12px;line-height:1.7;color:#7A8A81;text-align:center;word-break:break-all;">
                  Atau salin tautan berikut ke browser Anda:<br />
                  <a href="${verificationUrl}" target="_blank" style="color:#00704A;text-decoration:underline;">${verificationUrl}</a>
                </p>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FBF8F1" style="width:100%;background-color:#FBF8F1;border:1px solid #EFE4CE;border-radius:16px;">
                  <tr>
                    <td style="padding:14px 16px;font-family:'Segoe UI',Arial,sans-serif;font-size:13px;line-height:1.65;color:#6B5A36;">
                      Jika Anda tidak meminta reset kata sandi, abaikan email ini. Kata sandi Anda tidak akan berubah.
                    </td>
                  </tr>
                </table>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
                  <tr>
                    <td style="border-top:1px solid #E8ECE9;padding-top:18px;font-family:'Segoe UI',Arial,sans-serif;font-size:11px;line-height:1.7;color:#8A988F;text-align:center;">
                      Email otomatis dari panel admin Nur&#39;Qulbi Catering. Mohon tidak membalas email ini.<br />
                      &copy; ${year} Nur&#39;Qulbi Catering &middot; Banyumanik, Semarang
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html, verificationUrl };
}
