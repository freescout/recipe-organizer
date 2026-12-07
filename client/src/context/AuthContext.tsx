"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { logoutRequest } from "@/lib/api";

type User = { id: string; name: string; email: string };

type AuthContextValue = {
  user: User | null;
  ready: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  // On first load, read the user saved by the login page
  useEffect(() => {
    // The JWT now lives in an httpOnly cookie: remove the token
    // that older versions of the app stored here
    localStorage.removeItem("token");
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));
    setReady(true);
  }, []);

  // The server already set the auth cookie; we only keep who is logged in
  // (name and email, nothing secret) so the header survives a page reload
  const login = (user: User) => {
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user); // header updates immediately
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch {
      // Even if the request fails, log out on this side
    }
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, ready, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// The hook components use to read the context
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
