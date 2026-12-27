"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { PasswordField } from "@/components/molecules/PasswordField";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { authErrorMessage } from "@/features/auth/errorMessages";
import { clearResetCode, readResetCode } from "@/features/auth/resetCodeStorage";
import { authApi } from "@/features/auth/services/authApi";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const stored = readResetCode();
    if (stored && /^\d{6}$/.test(stored)) {
      setCode(stored);
    }
    setReady(true);
  }, []);

  const confirmError =
    confirmPassword.length > 0 && confirmPassword !== newPassword
      ? "Konfirmasi kata sandi belum cocok"
      : undefined;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!code) {
      setError("Verifikasi kode belum dilakukan. Silakan verifikasi kode lagi.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Kata sandi baru minimal 8 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi baru tidak cocok");
      return;
    }

    setSubmitting(true);
    try {
      await authApi.confirmReset(code, newPassword);
      clearResetCode();
      router.replace("/login?changed=1");
    } catch (err) {
      setError(authErrorMessage(err, "Gagal mengubah kata sandi. Coba lagi nanti."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout step={3}>
      <AuthHeader
        icon="key"
        eyebrow="Langkah 3 dari 3"
        title="Kata Sandi Baru"
        description="Buat kata sandi baru yang kuat untuk mengamankan akun admin Anda."
      />

      {error && <AuthAlert tone="error">{error}</AuthAlert>}
      {ready && !code && (
        <AuthAlert tone="error">
          Verifikasi kode belum dilakukan atau sudah berakhir. Silakan verifikasi kode lagi.
        </AuthAlert>
      )}

      {!ready ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <span
            aria-hidden
            className="h-7 w-7 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600"
          />
          <p className="font-body text-body-sm text-ink-variant">Memeriksa sesi reset...</p>
        </div>
      ) : code ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordField
            label="Kata sandi baru"
            name="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="Buat kata sandi baru"
            hint="Minimal 8 karakter. Gunakan kombinasi huruf, angka, dan simbol."
            showStrength
            required
          />
          <PasswordField
            label="Ulangi kata sandi baru"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="Ketik ulang kata sandi baru"
            error={confirmError}
            required
          />

          <Button
            type="submit"
            size="lg"
            className="w-full bg-gradient-to-r from-brand-600 to-brand-500 shadow-[0_14px_30px_-16px_rgba(0,112,74,0.8)] hover:from-brand-700 hover:to-brand-600"
            loading={submitting}
          >
            {!submitting && <Icon name="check" size={17} />}
            Simpan Kata Sandi Baru
          </Button>

          <div className="pt-1 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-ink-variant transition-colors hover:text-brand-600"
            >
              <Icon name="arrow-left" size={14} />
              Kembali ke Masuk
            </Link>
          </div>
        </form>
      ) : (
        <div className="space-y-5 text-center">
          <div className="rounded-lg border border-brand-100 bg-brand-50/60 p-5">
            <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-lg bg-white text-brand-600 shadow-sm ring-1 ring-brand-100">
              <Icon name="lock" size={20} />
            </span>
            <p className="font-title text-title-sm text-brand-800">Sesi reset belum aktif</p>
            <p className="mt-1.5 font-body text-body-sm leading-relaxed text-ink-variant">
              Minta kode baru lalu verifikasi untuk melanjutkan.
            </p>
          </div>
          <Link
            href="/reset-code"
            className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-6 font-label text-label-lg uppercase text-white shadow-[0_14px_30px_-16px_rgba(0,112,74,0.8)] transition-all duration-200 ease-surface-enter hover:from-brand-700 hover:to-brand-600 active:scale-[0.98]"
          >
            <Icon name="shield" size={17} />
            Ke Halaman Verifikasi Kode
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-ink-variant transition-colors hover:text-brand-600"
          >
            <Icon name="arrow-left" size={14} />
            Kembali ke Masuk
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
