import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import type { User } from "@/types";

interface AuthPayload {
  token: string;
  user: User;
}

interface SignupInput {
  name: string;
  email: string;
  password: string;
  companyName: string;
  role?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  signup(input: SignupInput): Promise<void>;
  login(input: LoginInput): Promise<void>;
  demoLogin(): Promise<void>;
  logout(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("startupos_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<{ user: User }>("/auth/me", { token });
        if (active) {
          setUser(response.user);
        }
      } catch {
        localStorage.removeItem("startupos_token");
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      async signup(input) {
        const response = await api.post<AuthPayload>(
          "/auth/signup",
          {
            ...input,
            name: input.name.trim(),
            email: input.email.trim().toLowerCase(),
            companyName: input.companyName.trim(),
            role: input.role?.trim()
          },
          { token: null }
        );
        localStorage.setItem("startupos_token", response.token);
        setToken(response.token);
        setUser(response.user);
      },
      async login(input) {
        const response = await api.post<AuthPayload>(
          "/auth/login",
          {
            email: input.email.trim().toLowerCase(),
            password: input.password
          },
          { token: null }
        );
        localStorage.setItem("startupos_token", response.token);
        setToken(response.token);
        setUser(response.user);
      },
      async demoLogin() {
        const response = await api.post<AuthPayload>("/auth/demo-login", {}, { token: null });
        localStorage.setItem("startupos_token", response.token);
        setToken(response.token);
        setUser(response.user);
      },
      logout() {
        localStorage.removeItem("startupos_token");
        setToken(null);
        setUser(null);
      }
    }),
    [loading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
