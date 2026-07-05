import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authApi, profileApi, onUnauthorized } from "../services/api";
import type { User } from "../types";
import { getDashboardRoute } from "../utils/dashboardRoutes";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<User>;
  logout: () => void;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function normalizeUser(raw: Record<string, unknown>): User {
  return {
    id: String(raw.id || raw._id || ""),
    name: String(raw.name || ""),
    email: String(raw.email || ""),
    role: String(raw.role || "patient"),
    theme: (raw.theme as "light" | "dark") || "light",
    phone: String(raw.phone || ""),
    department: String(raw.department || ""),
    profilePhoto: String(raw.profilePhoto || ""),
    emailVerified: Boolean(raw.emailVerified),
    isActive: raw.isActive !== false,
    permissions: Array.isArray(raw.permissions) ? (raw.permissions as string[]) : [],
  };
}

function applyTheme(theme: "light" | "dark") {
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem("theme", theme);
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    const res = await profileApi.get();
    const u = normalizeUser(res.user);
    setUser(u);
    applyTheme(u.theme);
  }, []);

  useEffect(() => {
    onUnauthorized(() => {
      setUser(null);
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login?expired=1";
      }
    });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    profileApi
      .get()
      .then((res) => {
        const u = normalizeUser(res.user);
        setUser(u);
        applyTheme(u.theme);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem("token", res.token);
    const u = normalizeUser(res.user);
    setUser(u);
    applyTheme(u.theme);
    return u;
  };

  const register = async (name: string, email: string, password: string, phone?: string) => {
    const res = await authApi.register({ name, email, password, phone });
    localStorage.setItem("token", res.token);
    const u = normalizeUser(res.user);
    setUser(u);
    applyTheme(u.theme);
    return u;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
