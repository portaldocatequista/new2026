import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Avaliacao {
  id: string;
  material_id: string;
  user_id: string;
  nota: number;
  comentario: string | null;
  created_at: string;
  profiles?: { nome: string | null; avatar_url: string | null };
}

export function useAvaliacoes(materialId: string) {
  return useQuery({
    queryKey: ["avaliacoes", materialId],
    queryFn: async () => {
      const data = await api.get(`/avaliacoes_materiais?material_id=${materialId}&order=created_at DESC`);
      return data as Avaliacao[];
    },
    enabled: !!materialId,
  });
}

export function useMediaAvaliacao(materialId: string) {
  return useQuery({
    queryKey: ["media-avaliacao", materialId],
    queryFn: async () => {
      const data = await api.get(`/avaliacoes_materiais?material_id=${materialId}`);
      if (!data || data.length === 0) return { media: 0, total: 0 };
      const sum = data.reduce((acc: number, r: any) => acc + r.nota, 0);
      return { media: sum / data.length, total: data.length };
    },
    enabled: !!materialId,
  });
}

export function useMinhaAvaliacao(materialId: string) {
  return useQuery({
    queryKey: ["minha-avaliacao", materialId],
    queryFn: async () => {
      const data = await api.get(`/avaliacoes_materiais?material_id=${materialId}`);
      return data && data.length > 0 ? data[0] : null;
    },
    enabled: !!materialId,
  });
}

export function useSalvarAvaliacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ materialId, nota, comentario }: { materialId: string; nota: number; comentario?: string }) => {
      const existingArr = await api.get(`/avaliacoes_materiais?material_id=${materialId}`);
      const existing = existingArr && existingArr.length > 0 ? existingArr[0] : null;

      if (existing) {
        await api.put(`/avaliacoes_materiais/${existing.id}`, { nota, comentario: comentario || null });
      } else {
        await api.post("/avaliacoes_materiais", { material_id: materialId, nota, comentario: comentario || null });
      }
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["avaliacoes", vars.materialId] });
      qc.invalidateQueries({ queryKey: ["minha-avaliacao", vars.materialId] });
      qc.invalidateQueries({ queryKey: ["media-avaliacao", vars.materialId] });
    },
  });
}
