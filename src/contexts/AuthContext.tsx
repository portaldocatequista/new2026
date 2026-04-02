import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";
import { User, Session } from "@/types/database";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  setSession: (session: Session | null) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  loading: true,
  setSession: () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("auth_token");
      if (token) {
        try {
          const { user } = await api.get("/auth/me");
          setSession({ user, token });
        } catch (err) {
          localStorage.removeItem("auth_token");
          setSession(null);
        }
      }
      setLoading(false);
    };

    checkAuth();

    // Periodically check session validity (optional for now)
    const interval = setInterval(checkAuth, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const handleSetSession = (newSession: Session | null) => {
    if (newSession) {
      localStorage.setItem("auth_token", newSession.token);
    } else {
      localStorage.removeItem("auth_token");
    }
    setSession(newSession);
  };

  const signOut = async () => {
    handleSetSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, loading, setSession: handleSetSession, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
