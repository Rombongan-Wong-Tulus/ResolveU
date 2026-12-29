import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../services/supabase";
import { nonaktifkanPushTokenPerangkat } from "../services/pushNotificationService";
import { isRole, type Role } from "../types/roles";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  role: Role | null;
  isLoading: boolean;
  error: string;
  cobaUlangProfil: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const mountedRef = useRef(true);
  const userIdRef = useRef<string | null>(null);
  const roleRef = useRef<Role | null>(null);
  const profilTargetRef = useRef<string | null>(null);
  const profileReqRef = useRef(0);

  const muatProfil = async (userId: string) => {
    const requestId = ++profileReqRef.current;
    profilTargetRef.current = userId;
    setIsLoading(true);
    setError("");
    try {
      const result = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();
      if (!mountedRef.current || requestId !== profileReqRef.current) return;
      if (result.error) {
        setError(`Gagal memuat role: ${result.error.message}`);
      } else if (result.data && isRole(result.data.role)) {
        roleRef.current = result.data.role;
        setRole(result.data.role);
      } else {
        setError("Profil pengguna belum memiliki role yang valid.");
      }
    } catch (err) {
      if (!mountedRef.current || requestId !== profileReqRef.current) return;
      setError(
        `Gagal memuat role: ${err instanceof Error ? err.message : "kesalahan tidak diketahui"}`,
      );
    } finally {
      if (mountedRef.current && requestId === profileReqRef.current) {
        setIsLoading(false);
      }
    }
  };

  const tanganiSesi = (nextSession: Session | null) => {
    const nextUser = nextSession?.user ?? null;
    const nextUserId = nextUser?.id ?? null;
    setSession(nextSession);
    setUser(nextUser);

    if (!nextUserId) {
      profileReqRef.current += 1;
      userIdRef.current = null;
      roleRef.current = null;
      profilTargetRef.current = null;
      setRole(null);
      setError("");
      setIsLoading(false);
      return;
    }

    const penggunaSama = userIdRef.current === nextUserId;
    if (!penggunaSama) {
      userIdRef.current = nextUserId;
      roleRef.current = null;
      setRole(null);
      void muatProfil(nextUserId);
      return;
    }

    // Token refresh untuk pengguna yang sama: pertahankan role tanpa memuat ulang profil.
    if (roleRef.current !== null || profilTargetRef.current === nextUserId) return;

    void muatProfil(nextUserId);
  };

  useEffect(() => {
    mountedRef.current = true;
    supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (sessionError) throw sessionError;
        tanganiSesi(data.session);
      })
      .catch((err: Error) => {
        if (!mountedRef.current) return;
        setError(`Gagal memulihkan sesi: ${err.message}`);
        setIsLoading(false);
      });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      tanganiSesi(nextSession);
    });
    return () => {
      mountedRef.current = false;
      profileReqRef.current += 1;
      data.subscription.unsubscribe();
    };
  }, []);

  const cobaUlangProfil = async () => {
    if (userIdRef.current) {
      await muatProfil(userIdRef.current);
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      tanganiSesi(data.session);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(
        `Gagal memulihkan sesi: ${err instanceof Error ? err.message : "kesalahan tidak diketahui"}`,
      );
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    const userId = userIdRef.current ?? user?.id;
    if (userId) await nonaktifkanPushTokenPerangkat(userId);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw new Error(`Gagal keluar: ${signOutError.message}`);
    tanganiSesi(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, session, role, isLoading, error, cobaUlangProfil, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return context;
}
