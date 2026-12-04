import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  getSession,
  registerUser,
  signInWithCredentials,
  signOutUser,
  type SessionUser,
} from "../api/auth";

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSession()
      .then((session) => setUser(session?.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function signIn(email: string, password: string) {
    const loggedInUser = await signInWithCredentials(email, password);
    setUser(loggedInUser);
  }

  async function register(name: string, email: string, password: string) {
    await registerUser(name, email, password);
    const loggedInUser = await signInWithCredentials(email, password);
    setUser(loggedInUser);
  }

  async function signOut() {
    await signOutUser();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, register, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
