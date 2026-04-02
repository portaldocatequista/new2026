import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export type AppRole = "admin" | "moderator" | "user";

export function useUserRole() {
  const { user, loading: authLoading } = useAuth();

  const role = user?.role || "user";
  const roles: AppRole[] = [role as AppRole];

  return {
    roles,
    isAdmin: role === "admin",
    isLoading: authLoading,
  };
}
