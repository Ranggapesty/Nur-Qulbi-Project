import { describe, expect, it } from "vitest";
import { buildPasswordResetEmail } from "../../src/lib/passwordResetEmail";

describe("buildPasswordResetEmail", () => {
  it("renders the OTP digits, verification link, and security note", () => {
    const email = buildPasswordResetEmail({
      code: "123456",
      appUrl: "https://nurqulbicatering.web.id/",
    });

    expect(email.verificationUrl).toBe("https://nurqulbicatering.web.id/reset-code");
    expect(email.subject).toContain("Nur'Qulbi Catering");
    expect(email.text).toContain("123456");
    expect(email.text).toContain("https://nurqulbicatering.web.id/reset-code");
    expect(email.text).toContain("10 menit");
    expect(email.html).toContain("https://nurqulbicatering.web.id/reset-code");
    expect(email.html).toContain(">1</td>");
    expect(email.html).toContain(">6</td>");
    expect(email.html).toContain("hanya dapat digunakan");
    expect(email.html).toContain("Kata sandi Anda tidak akan berubah");
  });
});
