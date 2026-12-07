import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../services/supabase";
import { isRole, type Role } from "../types/roles";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  role: Role | null;
  isLoading: boolean;
  error: string;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const loadProfile = async (nextSession: Session | null) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setRole(null);
      if (!nextSession) {
        setIsLoading(false);
        return;
      }
      const result = await supabase
        .from("profiles")
        .select("role")
        .eq("id", nextSession.user.id)
        .maybeSingle();
      if (!mounted) return;
      if (result.error) setError(`Gagal memuat role: ${result.error.message}`);
      else if (result.data && isRole(result.data.role)) setRole(result.data.role);
      else setError("Profil pengguna belum memiliki role yang valid.");
      setIsLoading(false);
    };

    supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (sessionError) throw sessionError;
        return loadProfile(data.session);
      })
      .catch((err: Error) => {
        if (!mounted) return;
        setError(`Gagal memulihkan sesi: ${err.message}`);
        setIsLoading(false);
      });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void loadProfile(nextSession).catch((err: Error) => {
        if (mounted) {
          setError(`Gagal memuat akun: ${err.message}`);
          setIsLoading(false);
        }
      });
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw new Error(`Gagal keluar: ${signOutError.message}`);
  };

  return <AuthContext.Provider value={{ user, session, role, isLoading, error, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return context;
}
