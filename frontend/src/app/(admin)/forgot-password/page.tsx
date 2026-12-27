"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { Button } from "@/components/atoms/Button";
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
    <AuthLayout step={1}>
      <AuthHeader
        icon="mail"
        eyebrow="Langkah 1 dari 3"
        title="Lupa Kata Sandi?"
        description="Kami akan mengirim kode reset sekali pakai ke email admin yang terdaftar di server."
      />

      {error && <AuthAlert tone="error">{error}</AuthAlert>}

      <div className="mb-5 space-y-3 rounded-lg border border-brand-100 bg-brand-50/60 p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm ring-1 ring-brand-100">
            <Icon name="shield" size={17} />
          </span>
          <div>
            <p className="font-title text-title-sm text-brand-800">Kode aman & sekali pakai</p>
            <p className="mt-1 font-body text-body-sm leading-relaxed text-ink-variant">
              Kode terdiri dari 6 angka dan hanya berlaku selama 10 menit.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm ring-1 ring-brand-100">
            <Icon name="mail" size={17} />
          </span>
          <div>
            <p className="font-title text-title-sm text-brand-800">Kirim ke email admin</p>
            <p className="mt-1 font-body text-body-sm leading-relaxed text-ink-variant">
              Pastikan Anda masih memiliki akses ke kotak masuk email tersebut.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <Button
          type="button"
          size="lg"
          onClick={handleRequestReset}
          className="w-full bg-gradient-to-r from-brand-600 to-brand-500 shadow-[0_14px_30px_-16px_rgba(0,112,74,0.8)] hover:from-brand-700 hover:to-brand-600"
          loading={submitting}
        >
          {!submitting && <Icon name="mail" size={17} />}
          Kirim Kode ke Email
        </Button>

        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-ink-variant transition-colors hover:text-brand-600"
          >
            <Icon name="arrow-left" size={14} />
            Kembali ke Masuk
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
