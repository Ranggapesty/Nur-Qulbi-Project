"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { FormField } from "@/components/molecules/FormField";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { authErrorMessage } from "@/features/auth/errorMessages";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      <div className="mb-6 text-center">
        <span className="label-caps text-brand-600">Akses Admin</span>
        <Text as="h1" variant="h2" className="mt-2 font-display font-extrabold text-brand-600">
          Masuk
        </Text>
        <Text variant="small" className="mt-2 text-ink-variant">
          Kelola konten website Nur&apos;Qulbi Catering.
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
      {notice && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-body-sm text-emerald-800"
        >
          {notice}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Nama pengguna"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />
        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block font-label text-label-sm uppercase text-ink-variant"
          >
            Kata sandi<span className="ml-0.5 text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="w-full rounded-sm border border-outline-variant bg-white px-3 py-2 pr-10 font-body text-body-md text-ink placeholder:text-ink-variant focus:border-brand-600 focus:outline-none focus:ring-0"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-variant hover:text-brand-600"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              aria-pressed={showPassword}
            >
              <Icon name={showPassword ? "eye-off" : "eye"} size={18} />
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full rounded-full py-3 font-label text-label-sm uppercase"
          loading={submitting}
        >
          {!submitting && <Icon name="check" size={16} />}
          Masuk
        </Button>

        <div className="text-center">
          <Link
            href="/forgot-password"
            className="font-label text-label-sm uppercase text-brand-600 underline-offset-4 hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
