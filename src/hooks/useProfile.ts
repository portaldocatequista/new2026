import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export interface Profile {
  id: string;
  nome: string | null;
  avatar_url: string | null;
  paroquia: string | null;
  diocese: string | null;
  cidade: string | null;
  estado: string | null;
  telefone: string | null;
  bio: string | null;
  tempo_catequese: string | null;
  genero: "masculino" | "feminino" | null;
  created_at: string;
  updated_at: string;
}

export function useProfile() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user) return null;
      return api.get(`/profiles/${user.id}`).catch(() => null);
    },
    enabled: !!user,
  });
}

export function useUpdateProfile() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<Omit<Profile, "id" | "created_at" | "updated_at">>) => {
      if (!user) throw new Error("Not authenticated");
      return api.put(`/profiles/${user.id}`, updates);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile", user?.id] });
    },
  });
}

export async function uploadAvatar(userId: string, file: File) {
  // Mock image upload for now
  console.log("Mocking avatar upload for user:", userId);
  return "https://github.com/shadcn.png";
}
