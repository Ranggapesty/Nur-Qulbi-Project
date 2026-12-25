import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TOKEN_STORAGE_KEY } from "@/lib/constants";
import { saveSession } from "@/lib/authSession";

const routerMock = vi.hoisted(() => ({ replace: vi.fn() }));
const meMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => routerMock,
}));

vi.mock("@/features/auth/services/authApi", () => ({
  authApi: { me: meMock },
}));

import { AuthGuard } from "@/features/auth/components/AuthGuard";

beforeEach(() => {
  routerMock.replace.mockReset();
  meMock.mockReset();
  window.localStorage.clear();
});

describe("AuthGuard", () => {
  it("redirects to login when no token is stored", () => {
    render(
      <AuthGuard>
        <div>Area admin</div>
      </AuthGuard>,
    );

    expect(screen.getByText("Memeriksa sesi admin...")).toBeInTheDocument();
    expect(routerMock.replace).toHaveBeenCalledWith("/login");
    expect(meMock).not.toHaveBeenCalled();
    expect(screen.queryByText("Area admin")).not.toBeInTheDocument();
  });

  it("renders children after a successful session check", async () => {
    saveSession("valid-token", { id: "admin-1", username: "admin" });
    meMock.mockResolvedValue({ user: { id: "admin-1", username: "admin" } });

    render(
      <AuthGuard>
        <div>Area admin</div>
      </AuthGuard>,
    );

    expect(screen.getByText("Memeriksa sesi admin...")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Area admin")).toBeInTheDocument());
    expect(meMock).toHaveBeenCalledOnce();
    expect(routerMock.replace).not.toHaveBeenCalled();
    expect(screen.queryByText("Memeriksa sesi admin...")).not.toBeInTheDocument();
  });

  it("clears the session and redirects when the session check fails", async () => {
    saveSession("expired-token", { id: "admin-1", username: "admin" });
    meMock.mockRejectedValue(new Error("Unauthorized"));

    render(
      <AuthGuard>
        <div>Area admin</div>
      </AuthGuard>,
    );

    await waitFor(() => expect(routerMock.replace).toHaveBeenCalledWith("/login"));
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(screen.queryByText("Area admin")).not.toBeInTheDocument();
  });

  it("ignores a failed check that resolves after unmount", async () => {
    saveSession("expired-token", { id: "admin-1", username: "admin" });
    let rejectCheck: (error: Error) => void = () => {};
    meMock.mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectCheck = reject;
      }),
    );

    const { unmount } = render(
      <AuthGuard>
        <div>Area admin</div>
      </AuthGuard>,
    );
    unmount();
    rejectCheck(new Error("Unauthorized"));

    await act(async () => {
      await Promise.resolve();
    });
    expect(routerMock.replace).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it("ignores a successful check that resolves after unmount", async () => {
    saveSession("valid-token", { id: "admin-1", username: "admin" });
    let resolveCheck: (value: { user: { id: string; username: string } }) => void = () => {};
    meMock.mockReturnValue(
      new Promise((resolve) => {
        resolveCheck = resolve;
      }),
    );

    const { unmount } = render(
      <AuthGuard>
        <div>Area admin</div>
      </AuthGuard>,
    );
    unmount();
    resolveCheck({ user: { id: "admin-1", username: "admin" } });

    await act(async () => {
      await Promise.resolve();
    });
    expect(routerMock.replace).not.toHaveBeenCalled();
  });
});
