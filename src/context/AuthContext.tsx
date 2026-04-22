import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type User = { email: string; name: string; role: string; avatar: string };
type AuthCtx = {
  user: User | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx | undefined>(undefined);
const KEY = "urbanic_auth";

const VALID = { email: "admin@urbanic.ai", password: "Client123!" };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) try { setUser(JSON.parse(raw)); } catch { /* noop */ }
  }, []);

  const login: AuthCtx["login"] = async (email, password) => {
    await new Promise((r) => setTimeout(r, 600));
    if (email.trim().toLowerCase() === VALID.email && password === VALID.password) {
      const u: User = {
        email: VALID.email,
        name: "Aanya Mehta",
        role: "FinOps Admin",
        avatar: "AM",
      };
      localStorage.setItem(KEY, JSON.stringify(u));
      setUser(u);
      return { ok: true };
    }
    return { ok: false, error: "Invalid credentials. Use the demo account shown above." };
  };

  const logout = () => {
    localStorage.removeItem(KEY);
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used within AuthProvider");
  return c;
};
