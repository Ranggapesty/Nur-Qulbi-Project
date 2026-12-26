"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { OtpCodeInput } from "@/components/molecules/OtpCodeInput";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { authErrorMessage } from "@/features/auth/errorMessages";
import { saveResetCode } from "@/features/auth/resetCodeStorage";
import { authApi } from "@/features/auth/services/authApi";

export default function ResetCodePage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [codeErrorPulse, setCodeErrorPulse] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleVerify(e: FormEvent) {
    e.preventDefault();
    setError(null);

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

  return (
    <AuthLayout>
      <div className="mb-6 text-center">
        <span className="label-caps text-brand-600">Akses Admin</span>
        <Text as="h1" variant="h2" className="mt-2 font-display font-extrabold text-brand-600">
          Verifikasi Kode
        </Text>
        <Text variant="small" className="mt-2 text-ink-variant">
          Masukkan 6 angka dari email reset Anda. Jika benar, Anda akan melanjutkan ke pembuatan
          kata sandi baru.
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

      <form onSubmit={handleVerify} className="space-y-4">
        <div className="space-y-1.5">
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
            disabled={submitting}
            errorPulse={codeErrorPulse}
          />
          <p className="font-body text-body-sm text-ink-variant">
            Kode berlaku selama 10 menit setelah dikirim.
          </p>
        </div>

        <Button
          type="submit"
          className="w-full rounded-full py-3 font-label text-label-sm uppercase"
          loading={submitting}
        >
          {!submitting && <Icon name="check" size={16} />}
          Verifikasi Kode
        </Button>

        <div className="flex items-center justify-center gap-4 text-center font-label text-label-sm uppercase">
          <Link href="/forgot-password" className="text-brand-600 hover:underline">
            Kirim ulang kode
          </Link>
          <span className="text-outline-variant">|</span>
          <Link href="/login" className="text-ink-variant hover:text-brand-600">
            Kembali ke Masuk
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
