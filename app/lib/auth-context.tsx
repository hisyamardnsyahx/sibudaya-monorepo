"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { SafeUser, LoginDto, RegisterDto } from "./types";
import {
  authApi,
  setTokens,
  clearTokens,
  getRefreshToken,
} from "./api";
import {
  getAdminDashboardPath,
  getLoginPath,
  getLogoutRedirectPath,
  getUserDashboardPath,
} from "./auth-routes";

// ─── Context shape ───────────────────────────────────────────────────────────

interface AuthContextType {
  user: SafeUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (dto: LoginDto) => Promise<void>;
  register: (dto: RegisterDto) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Cek session saat pertama kali mount
  const refreshUser = useCallback(async () => {
    try {
      const me = await authApi.getMe();
      setUser(me);
    } catch {
      if (!getRefreshToken()) {
        clearTokens();
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        await authApi.refresh();
        const me = await authApi.getMe();
        setUser(me);
      } catch {
        clearTokens();
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login
  const login = useCallback(
    async (dto: LoginDto) => {
      const data = await authApi.login(dto);
      setTokens(data.access_token, data.refresh_token);
      setUser(data.user);

      // Redirect berdasarkan role
      if (data.user.role === "ADMIN" || data.user.role === "SUPER_ADMIN") {
        router.push(getAdminDashboardPath());
      } else {
        router.push(getUserDashboardPath());
      }
    },
    [router],
  );

  // Register
  const register = useCallback(
    async (dto: RegisterDto) => {
      await authApi.register(dto);
      router.push(getLoginPath());
    },
    [router],
  );

  // Logout
  const logout = useCallback(() => {
    void authApi.logout().catch(() => undefined).finally(() => {
      clearTokens();
      setUser(null);
      router.push(getLogoutRedirectPath());
    });
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam <AuthProvider>");
  }
  return ctx;
}
