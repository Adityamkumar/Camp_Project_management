import { create } from "zustand";
import api from "../lib/api";

export const useAuthStore = create((set, get) => ({
  user: null,
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;

    try {
      const response = await api.get("/auth/current-user");
      set({ user: response.data.data, initialized: true });
    } catch {
      set({ user: null, initialized: true });
    }
  },

  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const user = response.data.data.user;
    set({ user });
    return user;
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Session cookies are httpOnly; local state is still cleared below.
    } finally {
      set({ user: null });
    }
  },
}));

window.addEventListener("auth:session-expired", () => {
  useAuthStore.setState({ user: null });
});
