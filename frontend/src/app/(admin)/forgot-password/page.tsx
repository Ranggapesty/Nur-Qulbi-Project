"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { authErrorMessage } from "@/features/auth/errorMessages";
import { authApi } from "@/features/auth/services/authApi";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleRequestReset() {
    setError(null);
    setSubmitting(true);
    try {
      await authApi.requestReset();
      router.push("/reset-code");
    } catch (err) {
      setError(authErrorMessage(err, "Gagal mengirim kode reset. Coba lagi nanti."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6 text-center">
        <span className="label-caps text-brand-600">Akses Admin</span>
        <Text as="h1" variant="h2" className="mt-2 font-display font-extrabold text-brand-600">
          Lupa Kata Sandi
        </Text>
        <Text variant="small" className="mt-2 text-ink-variant">
          Kode reset sekali pakai akan dikirim ke email admin yang terdaftar di server.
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

      <div className="space-y-4">
        <Button
          type="button"
          onClick={handleRequestReset}
          className="w-full rounded-full py-3 font-label text-label-sm uppercase"
          loading={submitting}
        >
          {!submitting && <Icon name="lock" size={16} />}
          Kirim Kode ke Email
        </Button>

        <div className="text-center">
          <Link
            href="/login"
            className="font-label text-label-sm uppercase text-ink-variant hover:text-brand-600"
          >
            Kembali ke Masuk
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
