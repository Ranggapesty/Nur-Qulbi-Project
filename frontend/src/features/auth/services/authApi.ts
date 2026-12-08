import { http } from "@/services/apiClient";
import { AuthUser, LoginResponse } from "@/types/database";
import { TOKEN_STORAGE_KEY } from "@/lib/constants";

export const authApi = {
  login: async (username: string, password: string) => {
    const data = await http.post<LoginResponse>("/auth/login", { username, password });
    window.localStorage.setItem(
      TOKEN_STORAGE_KEY,
      JSON.stringify({ token: data.token, user: data.user })
    );
    return data;
  },

  logout: async () => {
    try {
      await http.post("/auth/logout");
    } finally {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  },

  me: () => http.get<{ user: AuthUser }>("/auth/me"),
};
