import { http } from "@/services/apiClient";
import { AuthUser, LoginResponse } from "@/types/database";
import { clearSession, saveSession } from "@/lib/authSession";

export const authApi = {
  login: async (username: string, password: string) => {
    const data = await http.post<LoginResponse>("/auth/login", { username, password });
    saveSession(data.token, data.user);
    return data;
  },

  logout: async () => {
    try {
      await http.post("/auth/logout");
    } finally {
      clearSession();
    }
  },

  me: () => http.get<{ user: AuthUser }>("/auth/me"),
};
