import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/services/apiClient";
import { TOKEN_STORAGE_KEY } from "@/lib/constants";
import { saveSession } from "@/lib/authSession";

const authApiMock = vi.hoisted(() => ({
  changePassword: vi.fn(),
}));

vi.mock("@/features/auth/services/authApi", () => ({
  authApi: authApiMock,
}));

import { ChangePasswordDialog } from "@/components/organisms/ChangePasswordDialog";

describe("ChangePasswordDialog", () => {
  const onClose = vi.fn();
  const assign = vi.fn();

  beforeEach(() => {
    authApiMock.changePassword.mockReset();
    onClose.mockReset();
    assign.mockReset();
    vi.stubGlobal("location", { pathname: "/dashboard", assign });
    saveSession("valid-token", { id: "admin-1", username: "admin" });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  it("validates the current password, length, and confirmation before calling the API", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordDialog onClose={onClose} />);
    const submit = () => {
      const form = document.body.querySelector("form");
      if (!form) throw new Error("Change password form not found");
      fireEvent.submit(form);
    };

    submit();
    expect(screen.getByRole("alert")).toHaveTextContent("Kata sandi saat ini wajib diisi");

    await user.type(screen.getByLabelText(/^Kata sandi saat ini/), "old-password");
    await user.type(screen.getByLabelText(/^Kata sandi baru/), "short");
    submit();
    expect(screen.getByRole("alert")).toHaveTextContent("Kata sandi baru minimal 8 karakter");

    await user.clear(screen.getByLabelText(/^Kata sandi baru/));
    await user.type(screen.getByLabelText(/^Kata sandi baru/), "new-password-123");
    await user.type(screen.getByLabelText(/^Ulangi kata sandi baru/), "different-password");
    submit();
    expect(screen.getByRole("alert")).toHaveTextContent("Konfirmasi kata sandi baru tidak cocok");
    expect(authApiMock.changePassword).not.toHaveBeenCalled();
  });

  it("changes the password, clears the session, and redirects to login", async () => {
    const user = userEvent.setup();
    authApiMock.changePassword.mockResolvedValue({ changed: true });
    render(<ChangePasswordDialog onClose={onClose} />);

    await user.type(screen.getByLabelText(/^Kata sandi saat ini/), "old-password");
    await user.type(screen.getByLabelText(/^Kata sandi baru/), "new-password-123");
    await user.type(screen.getByLabelText(/^Ulangi kata sandi baru/), "new-password-123");
    await user.click(screen.getByRole("button", { name: /Simpan Kata Sandi/ }));

    await waitFor(() =>
      expect(authApiMock.changePassword).toHaveBeenCalledWith("old-password", "new-password-123"),
    );
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(assign).toHaveBeenCalledWith("/login?changed=1");
  });

  it("maps an incorrect-current-password error and allows retry", async () => {
    const user = userEvent.setup();
    authApiMock.changePassword.mockRejectedValue(
      new ApiRequestError("Current password is incorrect", 401),
    );
    render(<ChangePasswordDialog onClose={onClose} />);

    await user.type(screen.getByLabelText(/^Kata sandi saat ini/), "wrong-password");
    await user.type(screen.getByLabelText(/^Kata sandi baru/), "new-password-123");
    await user.type(screen.getByLabelText(/^Ulangi kata sandi baru/), "new-password-123");
    await user.click(screen.getByRole("button", { name: /Simpan Kata Sandi/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Kata sandi saat ini salah.");
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).not.toBeNull();
    expect(assign).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Simpan Kata Sandi/ })).not.toBeDisabled();
  });

  it("closes on Escape and backdrop click but not when clicking inside the dialog", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordDialog onClose={onClose} />);

    await user.click(screen.getByRole("dialog", { name: "Ubah Kata Sandi" }));
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();

    fireEventClickBackdrop();
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

function fireEventClickBackdrop() {
  const overlay = document.body.querySelector(".fixed.inset-0");
  if (!overlay) throw new Error("Overlay not found");
  overlay.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}
