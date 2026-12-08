"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/layouts/AuthLayout";
import { FormField } from "@/components/molecules/FormField";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ApiRequestError } from "@/services/apiClient";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Username and password are required");
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6 text-center">
        <span className="label-caps text-brand-600">Admin Access</span>
        <Text
          as="h1"
          variant="h2"
          className="mt-2 font-display font-extrabold text-brand-600"
        >
          Sign in
        </Text>
        <Text variant="small" className="mt-2 text-ink-variant">
          Manage website content for Nur&apos;Qulbi Catering.
        </Text>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <FormField
          label="Username"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <Button
          type="submit"
          className="w-full rounded-full py-3 font-label text-label-sm uppercase tracking-widest"
          loading={submitting}
        >
          {!submitting && <Icon name="check" size={16} />}
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
