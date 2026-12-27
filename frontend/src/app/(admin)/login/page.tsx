"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { FormField } from "@/components/molecules/FormField";
import { PasswordField } from "@/components/molecules/PasswordField";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { authErrorMessage } from "@/features/auth/errorMessages";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("changed") === "1") {
      setNotice("Kata sandi berhasil diubah. Silakan masuk dengan kata sandi baru.");
    }
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!username.trim() || !password) {
      setError("Nama pengguna dan kata sandi wajib diisi");
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      router.replace("/dashboard");
    } catch (err) {
      setError(authErrorMessage(err, "Gagal masuk. Periksa kembali data Anda."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <AuthHeader
        icon="lock"
        title="Selamat Datang Kembali"
        description="Masuk untuk mengelola konten website Nur'Qulbi Catering."
      />

      {error && <AuthAlert tone="error">{error}</AuthAlert>}
      {notice && <AuthAlert tone="success">{notice}</AuthAlert>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Nama pengguna"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          placeholder="Masukkan nama pengguna"
          required
        />
        <PasswordField
          label="Kata sandi"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          placeholder="Masukkan kata sandi"
          required
        />

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="font-label text-label-sm uppercase text-brand-600 underline-offset-4 transition-colors hover:text-brand-700 hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full bg-gradient-to-r from-brand-600 to-brand-500 shadow-[0_14px_30px_-16px_rgba(0,112,74,0.8)] hover:from-brand-700 hover:to-brand-600"
          loading={submitting}
        >
          {!submitting && <Icon name="arrow-right" size={17} />}
          Masuk
        </Button>
      </form>

      <p className="mt-5 text-center font-body text-body-sm text-ink-variant">
        Halaman ini hanya untuk administrator.
      </p>
    </AuthLayout>
  );
}
