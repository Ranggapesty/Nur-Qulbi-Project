"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/atoms/Button";
import { FormField } from "@/components/molecules/FormField";
import { Icon } from "@/components/atoms/Icon";
import { authErrorMessage } from "@/features/auth/errorMessages";
import { authApi } from "@/features/auth/services/authApi";
import { clearSession } from "@/lib/authSession";

export function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!currentPassword) {
      setError("Kata sandi saat ini wajib diisi");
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
      await authApi.changePassword(currentPassword, newPassword);
      clearSession();
      window.location.assign("/login?changed=1");
    } catch (err) {
      setError(authErrorMessage(err, "Gagal mengubah kata sandi. Coba lagi nanti."));
      setSubmitting(false);
    }
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/55 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[1.5rem] border border-white/70 bg-white text-ink shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6">
          <div>
            <span className="label-caps text-brand-600">Keamanan Akun</span>
            <h2
              id="change-password-title"
              className="mt-1 font-headline text-title-lg font-bold text-ink"
            >
              Ubah Kata Sandi
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog ubah kata sandi"
            className="focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-variant hover:bg-canvas"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5 sm:px-6">
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-body-sm text-red-700"
            >
              {error}
            </p>
          )}

          <FormField
            label="Kata sandi saat ini"
            name="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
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

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full"
            >
              Batal
            </Button>
            <Button
              type="submit"
              loading={submitting}
              className="rounded-full"
            >
              {!submitting && <Icon name="check" size={16} />}
              Simpan Kata Sandi
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
