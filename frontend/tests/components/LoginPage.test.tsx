import type { ReactNode } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/services/apiClient";

const routerMock = vi.hoisted(() => ({ replace: vi.fn() }));
const loginMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => routerMock,
}));

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({ login: loginMock }),
}));

vi.mock("@/layouts/AuthLayout", () => ({
  AuthLayout: ({ children }: { children: ReactNode }) => <div data-testid="auth-layout">{children}</div>,
}));

import LoginPage from "@/app/(admin)/login/page";

beforeEach(() => {
  routerMock.replace.mockReset();
  loginMock.mockReset();
});

function submitForm(container: HTMLElement) {
  const form = container.querySelector("form");
  if (!form) throw new Error("Login form not found");
  fireEvent.submit(form);
}

describe("LoginPage", () => {
  it("validates required credentials before calling the API", () => {
    const { container } = render(<LoginPage />);

    submitForm(container);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Nama pengguna dan kata sandi wajib diisi",
    );
    expect(loginMock).not.toHaveBeenCalled();
    expect(routerMock.replace).not.toHaveBeenCalled();
  });

  it("treats a whitespace-only username as empty", () => {
    const { container } = render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/^Nama pengguna/), { target: { value: "   " } });
    fireEvent.change(screen.getByLabelText(/^Kata sandi/), { target: { value: "secret" } });
    submitForm(container);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Nama pengguna dan kata sandi wajib diisi",
    );
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("submits trimmed credentials, shows loading, and redirects on success", async () => {
    const user = userEvent.setup();
    let resolveLogin: (value: { token: string; user: { id: string; username: string } }) => void =
      () => {};
    loginMock.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      }),
    );
    const { container } = render(<LoginPage />);

    await user.type(screen.getByLabelText(/^Nama pengguna/), " admin ");
    await user.type(screen.getByLabelText(/^Kata sandi/), "secret");
    const submit = screen.getByRole("button", { name: /Masuk/ });
    await user.click(submit);

    expect(loginMock).toHaveBeenCalledWith("admin", "secret");
    expect(submit).toBeDisabled();

    await act(async () => {
      resolveLogin({ token: "jwt-token", user: { id: "admin-1", username: "admin" } });
    });
    await waitFor(() => expect(routerMock.replace).toHaveBeenCalledWith("/dashboard"));
    expect(submit).not.toBeDisabled();
    expect(container.querySelector("form")).not.toBeNull();
  });

  it("shows API errors and re-enables the form", async () => {
    const user = userEvent.setup();
    loginMock.mockRejectedValue(new ApiRequestError("Kredensial tidak valid", 401));
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/^Nama pengguna/), "admin");
    await user.type(screen.getByLabelText(/^Kata sandi/), "wrong");
    await user.click(screen.getByRole("button", { name: /Masuk/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Kredensial tidak valid");
    expect(routerMock.replace).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Masuk/ })).not.toBeDisabled();
  });

  it("shows a generic error for unexpected login failures", async () => {
    const user = userEvent.setup();
    loginMock.mockRejectedValue(new Error("boom"));
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/^Nama pengguna/), "admin");
    await user.type(screen.getByLabelText(/^Kata sandi/), "secret");
    await user.click(screen.getByRole("button", { name: /Masuk/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Gagal masuk. Periksa kembali data Anda.",
    );
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    const password = screen.getByLabelText(/^Kata sandi/);
    expect(password).toHaveAttribute("type", "password");

    const show = screen.getByRole("button", { name: "Tampilkan kata sandi" });
    expect(show).toHaveAttribute("aria-pressed", "false");
    await user.click(show);
    expect(password).toHaveAttribute("type", "text");

    const hide = screen.getByRole("button", { name: "Sembunyikan kata sandi" });
    expect(hide).toHaveAttribute("aria-pressed", "true");
    await user.click(hide);
    expect(password).toHaveAttribute("type", "password");
  });

  it("links to the separate forgot-password page", () => {
    render(<LoginPage />);
    expect(screen.getByRole("link", { name: "Lupa kata sandi?" })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
  });
});
