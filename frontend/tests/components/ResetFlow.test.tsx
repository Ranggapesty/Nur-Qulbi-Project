import type { ReactNode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/services/apiClient";

const routerMock = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
const requestResetMock = vi.hoisted(() => vi.fn());
const verifyResetMock = vi.hoisted(() => vi.fn());
const confirmResetMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => routerMock,
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

vi.mock("@/features/auth/services/authApi", () => ({
  authApi: {
    requestReset: requestResetMock,
    verifyReset: verifyResetMock,
    confirmReset: confirmResetMock,
  },
}));

vi.mock("@/layouts/AuthLayout", () => ({
  AuthLayout: ({ children }: { children: ReactNode }) => <div data-testid="auth-layout">{children}</div>,
}));

import ForgotPasswordPage from "@/app/(admin)/forgot-password/page";
import ResetCodePage from "@/app/(admin)/reset-code/page";
import ResetPasswordPage from "@/app/(admin)/reset-password/page";

beforeEach(() => {
  routerMock.push.mockReset();
  routerMock.replace.mockReset();
  requestResetMock.mockReset();
  verifyResetMock.mockReset();
  confirmResetMock.mockReset();
  sessionStorage.clear();
});

describe("ForgotPasswordPage", () => {
  it("sends the reset code and moves to the code verification page", async () => {
    const user = userEvent.setup();
    requestResetMock.mockResolvedValue({ sent: true });
    render(<ForgotPasswordPage />);

    await user.click(screen.getByRole("button", { name: /Kirim Kode ke Email/ }));

    await waitFor(() => expect(routerMock.push).toHaveBeenCalledWith("/reset-code"));
    expect(requestResetMock).toHaveBeenCalledOnce();
  });

  it("shows a mapped error when sending fails", async () => {
    const user = userEvent.setup();
    requestResetMock.mockRejectedValue(
      new ApiRequestError("Password reset email is not configured", 503),
    );
    render(<ForgotPasswordPage />);

    await user.click(screen.getByRole("button", { name: /Kirim Kode ke Email/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Pengiriman email reset belum dikonfigurasi di server.",
    );
    expect(routerMock.push).not.toHaveBeenCalled();
  });
});

describe("ResetCodePage", () => {
  it("shakes and turns the boxes red briefly when the code is wrong", async () => {
    const user = userEvent.setup();
    verifyResetMock.mockRejectedValue(new ApiRequestError("Invalid or expired reset code", 400));
    render(<ResetCodePage />);

    await user.paste("000000");
    await user.click(screen.getByRole("button", { name: /Verifikasi Kode/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Kode reset tidak valid atau sudah kedaluwarsa.",
    );
    const group = screen.getByRole("group", { name: "Kode reset 6 digit" });
    expect(group.className).toContain("animate-shake");
    expect(screen.getByLabelText("Digit kode reset 1").className).toContain("border-red-500");
    expect(routerMock.push).not.toHaveBeenCalled();

    await waitFor(() => expect(group.className).not.toContain("animate-shake"));
    expect(screen.getByLabelText("Digit kode reset 1").className).not.toContain("border-red-500");
  });

  it("does not call the API when fewer than 6 digits were entered", async () => {
    const user = userEvent.setup();
    render(<ResetCodePage />);

    await user.paste("123");
    await user.click(screen.getByRole("button", { name: /Verifikasi Kode/ }));

    expect(screen.getByRole("alert")).toHaveTextContent("Kode reset harus terdiri dari 6 angka");
    expect(screen.getByRole("group", { name: "Kode reset 6 digit" }).className).toContain(
      "animate-shake",
    );
    expect(verifyResetMock).not.toHaveBeenCalled();
  });

  it("moves to the new-password page only after the code is verified", async () => {
    const user = userEvent.setup();
    verifyResetMock.mockResolvedValue({ valid: true });
    render(<ResetCodePage />);

    await user.paste("359431");
    await user.click(screen.getByRole("button", { name: /Verifikasi Kode/ }));

    await waitFor(() => expect(verifyResetMock).toHaveBeenCalledWith("359431"));
    expect(sessionStorage.getItem("nurqulbi-reset-code")).toBe("359431");
    expect(routerMock.push).toHaveBeenCalledWith("/reset-password");
    expect(screen.queryByLabelText(/^Kata sandi baru/)).toBeNull();
  });
});

describe("ResetPasswordPage", () => {
  it("asks for code verification when opened without a verified code", () => {
    render(<ResetPasswordPage />);

    expect(screen.getByRole("alert")).toHaveTextContent("Verifikasi kode belum dilakukan");
    expect(screen.getByRole("link", { name: /Ke Halaman Verifikasi Kode/ })).toHaveAttribute(
      "href",
      "/reset-code",
    );
  });

  it("validates the new password and confirms the reset with the verified code", async () => {
    const user = userEvent.setup();
    sessionStorage.setItem("nurqulbi-reset-code", "359431");
    confirmResetMock.mockResolvedValue({ reset: true });
    render(<ResetPasswordPage />);

    await user.type(screen.getByLabelText(/^Kata sandi baru/), "short");
    await user.type(screen.getByLabelText(/^Ulangi kata sandi baru/), "short");
    await user.click(screen.getByRole("button", { name: /Simpan Kata Sandi Baru/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("Kata sandi baru minimal 8 karakter");

    await user.clear(screen.getByLabelText(/^Kata sandi baru/));
    await user.type(screen.getByLabelText(/^Kata sandi baru/), "new-password-123");
    await user.clear(screen.getByLabelText(/^Ulangi kata sandi baru/));
    await user.type(screen.getByLabelText(/^Ulangi kata sandi baru/), "mismatch-123");
    await user.click(screen.getByRole("button", { name: /Simpan Kata Sandi Baru/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("Konfirmasi kata sandi baru tidak cocok");

    await user.clear(screen.getByLabelText(/^Ulangi kata sandi baru/));
    await user.type(screen.getByLabelText(/^Ulangi kata sandi baru/), "new-password-123");
    await user.click(screen.getByRole("button", { name: /Simpan Kata Sandi Baru/ }));

    await waitFor(() =>
      expect(confirmResetMock).toHaveBeenCalledWith("359431", "new-password-123"),
    );
    expect(sessionStorage.getItem("nurqulbi-reset-code")).toBeNull();
    expect(routerMock.replace).toHaveBeenCalledWith("/login?changed=1");
  });
});
