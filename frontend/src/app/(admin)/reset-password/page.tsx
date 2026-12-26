"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { FormField } from "@/components/molecules/FormField";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { authErrorMessage } from "@/features/auth/errorMessages";
import { clearResetCode, readResetCode } from "@/features/auth/resetCodeStorage";
import { authApi } from "@/features/auth/services/authApi";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [code, setCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const stored = readResetCode();
    if (stored && /^\d{6}$/.test(stored)) {
      setCode(stored);
    } else {
      setError("Verifikasi kode belum dilakukan atau sudah berakhir. Silakan verifikasi kode lagi.");
    }
  }, []);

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
    <AuthLayout>
      <div className="mb-6 text-center">
        <span className="label-caps text-brand-600">Akses Admin</span>
        <Text as="h1" variant="h2" className="mt-2 font-display font-extrabold text-brand-600">
          Kata Sandi Baru
        </Text>
        <Text variant="small" className="mt-2 text-ink-variant">
          Kode berhasil diverifikasi. Buat kata sandi baru untuk akun admin Anda.
        </Text>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-body-sm text-red-700"
        >
          {error}
        </p>
      )}

      {code ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Kata sandi baru"
            name="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            hint="Minimal 8 karakter"
            required
          />
          <FormField
            label="Ulangi kata sandi baru"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />

          <Button
            type="submit"
            className="w-full rounded-full py-3 font-label text-label-sm uppercase"
            loading={submitting}
          >
            {!submitting && <Icon name="check" size={16} />}
            Simpan Kata Sandi Baru
          </Button>

          <div className="text-center">
            <Link
              href="/login"
              className="font-label text-label-sm uppercase text-ink-variant hover:text-brand-600"
            >
              Kembali ke Masuk
            </Link>
          </div>
        </form>
      ) : (
        <div className="text-center">
          <Link
            href="/reset-code"
            className="font-label text-label-sm uppercase text-brand-600 hover:underline"
          >
            Ke Halaman Verifikasi Kode
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
