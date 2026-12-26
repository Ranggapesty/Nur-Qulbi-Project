import { ApiRequestError } from "@/services/apiClient";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "Invalid username or password": "Username atau kata sandi salah.",
  "Invalid or expired reset code": "Kode reset tidak valid atau sudah kedaluwarsa.",
  "Password reset email is not configured":
    "Pengiriman email reset belum dikonfigurasi di server.",
  "Failed to send password reset email": "Gagal mengirim email reset. Coba lagi nanti.",
  "Current password is incorrect": "Kata sandi saat ini salah.",
  "Too many attempts, please try again later":
    "Terlalu banyak percobaan. Silakan coba lagi beberapa saat.",
  "Authentication required": "Sesi berakhir. Silakan masuk kembali.",
};

export function authErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiRequestError && AUTH_ERROR_MESSAGES[error.message]) {
    return AUTH_ERROR_MESSAGES[error.message];
  }
  return error instanceof ApiRequestError ? error.message : fallback;
}
