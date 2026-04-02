import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface MaterialFormData {
  titulo: string;
  descricao?: string;
  categoria: string;
  subcategoria?: string;
  tema?: string;
  faixa_etaria?: string;
  tipo_catequese?: string;
  tempo_liturgico?: string;
  capa_url?: string;
  arquivo_url?: string;
  tags?: string[];
}

export function useCreateMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (material: MaterialFormData) => api.post("/materiais", material),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["materiais"] }),
  });
}

export function useUpdateMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...updates }: MaterialFormData & { id: string }) => api.put(`/materiais/${id}`, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["materiais"] }),
  });
}

export function useDeleteMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/materiais/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["materiais"] }),
  });
}

export async function uploadMaterialFile(file: File, folder: "capas" | "arquivos") {
  // Mock upload for now
  return "https://github.com/shadcn.png";
}
