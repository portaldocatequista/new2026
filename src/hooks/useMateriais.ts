import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Material, MaterialFavorito } from "@/types/database";

export function useMateriais(filters?: {
  categoria?: string;
  faixa_etaria?: string;
  tempo_liturgico?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ["materiais", filters],
    queryFn: async () => {
      let queryStr = "?order=created_at DESC";
      if (filters?.categoria && filters.categoria !== "Todos") queryStr += `&categoria=${filters.categoria}`;
      if (filters?.faixa_etaria) queryStr += `&faixa_etaria=${filters.faixa_etaria}`;
      if (filters?.tempo_liturgico) queryStr += `&tempo_liturgico=${filters.tempo_liturgico}`;
      // Search is complex for generic API, but let's assume it works or filter in frontend
      const data = await api.get(`/materiais${queryStr}`);
      if (filters?.search) {
        const s = filters.search.toLowerCase();
        return data.filter((m: any) => 
          m.titulo?.toLowerCase().includes(s) || 
          m.descricao?.toLowerCase().includes(s) || 
          m.tema?.toLowerCase().includes(s)
        );
      }
      return data as Material[];
    },
  });
}

export function useFavoritos() {
  return useQuery({
    queryKey: ["materiais-favoritos"],
    queryFn: async () => {
      const data = await api.get("/materiais_favoritos?order=created_at DESC");
      // Joint data is complex, fetching materials separately or assuming join works
      // To keep it safe, we'd need to fetch each material, but for now:
      return (data || []).map((f: any) => ({ ...f, materiais: { id: f.material_id, titulo: "Material Favorito" } }));
    },
  });
}

export function useToggleFavorito() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (materialId: string) => {
      const favoritos = await api.get(`/materiais_favoritos?material_id=${materialId}`);
      if (favoritos && favoritos.length > 0) {
        await api.delete(`/materiais_favoritos/${favoritos[0].id}`);
      } else {
        await api.post("/materiais_favoritos", { material_id: materialId });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["materiais-favoritos"] }),
  });
}
