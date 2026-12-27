"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { OtpCodeInput } from "@/components/molecules/OtpCodeInput";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { authErrorMessage } from "@/features/auth/errorMessages";
import { saveResetCode } from "@/features/auth/resetCodeStorage";
import { authApi } from "@/features/auth/services/authApi";

export default function ResetCodePage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [codeErrorPulse, setCodeErrorPulse] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function handleVerify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!/^\d{6}$/.test(code)) {
      setError("Kode reset harus terdiri dari 6 angka");
      setCodeErrorPulse((pulse) => pulse + 1);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.verifyReset(code);
      saveResetCode(code);
      router.push("/reset-password");
    } catch (err) {
      setError(authErrorMessage(err, "Kode tidak dapat diverifikasi. Coba lagi nanti."));
      setCodeErrorPulse((pulse) => pulse + 1);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (resending || cooldown > 0) return;
    setError(null);
    setNotice(null);
    setResending(true);
    try {
      await authApi.requestReset();
      setCode("");
      setCooldown(60);
      setNotice("Kode baru sudah dikirim ke email admin. Periksa kembali kotak masuk Anda.");
    } catch (err) {
      setError(authErrorMessage(err, "Gagal mengirim ulang kode. Coba lagi nanti."));
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout step={2}>
      <AuthHeader
        icon="shield"
        eyebrow="Langkah 2 dari 3"
        title="Verifikasi Kode"
        description="Masukkan 6 angka dari email reset Anda untuk melanjutkan ke pembuatan kata sandi baru."
      />

      {error && <AuthAlert tone="error">{error}</AuthAlert>}
      {notice && <AuthAlert tone="success">{notice}</AuthAlert>}

      <form onSubmit={handleVerify} className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="reset-code-1"
            className="block font-label text-label-sm uppercase text-ink-variant"
          >
            Kode reset<span className="ml-0.5 text-red-500">*</span>
          </label>
          <OtpCodeInput
            name="reset-code"
            value={code}
            onChange={(next) => {
              setCode(next);
              setError(null);
            }}
            disabled={submitting || resending}
            errorPulse={codeErrorPulse}
          />
          <div className="flex items-center justify-between gap-2 font-body text-body-sm text-ink-variant">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="clock" size={13} className="text-brand-500" />
              Kode berlaku 10 menit
            </span>
            <span className="tabular-nums">{code.length}/6 digit</span>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full bg-gradient-to-r from-brand-600 to-brand-500 shadow-[0_14px_30px_-16px_rgba(0,112,74,0.8)] hover:from-brand-700 hover:to-brand-600"
          loading={submitting}
        >
          {!submitting && <Icon name="arrow-right" size={17} />}
          Verifikasi Kode
        </Button>

        <div className="space-y-3 pt-1 text-center">
          <p className="font-body text-body-sm text-ink-variant">Belum menerima kode?</p>
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="focus-ring inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 font-label text-label-sm uppercase text-brand-600 transition-colors hover:bg-brand-50 hover:text-brand-700 disabled:cursor-not-allowed disabled:text-ink-variant/50 disabled:hover:bg-transparent"
          >
            {resending ? (
              <span
                aria-hidden
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            ) : (
              <Icon name="refresh" size={14} />
            )}
            {cooldown > 0 ? `Kirim ulang dalam ${cooldown} detik` : "Kirim ulang kode"}
          </button>
          <div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-ink-variant transition-colors hover:text-brand-600"
            >
              <Icon name="arrow-left" size={14} />
              Kembali ke Masuk
            </Link>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
}
