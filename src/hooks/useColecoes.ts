import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Colecao {
  id: string;
  user_id: string;
  nome: string;
  descricao: string | null;
  cor: string;
  created_at: string;
  itens_count?: number;
}

export interface ColecaoItem {
  id: string;
  colecao_id: string;
  material_id: string;
  created_at: string;
  materiais?: any;
}

export function useColecoes() {
  return useQuery({
    queryKey: ["colecoes"],
    queryFn: () => api.get("/colecoes"),
  });
}

export function useColecaoMateriais(colecaoId: string) {
  return useQuery({
    queryKey: ["colecao-materiais", colecaoId],
    queryFn: () => api.get(`/colecoes/${colecaoId}/materiais`),
    enabled: !!colecaoId,
  });
}

export function useCriarColecao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { nome: string; descricao?: string; cor?: string }) => api.post("/colecoes", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["colecoes"] }),
  });
}

export function useExcluirColecao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (colecaoId: string) => api.delete(`/colecoes/${colecaoId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["colecoes"] }),
  });
}

export function useAdicionarMaterialColecao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { colecaoId: string; materialId: string }) => api.post("/colecoes/items", data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["colecoes"] });
      qc.invalidateQueries({ queryKey: ["colecao-materiais", vars.colecaoId] });
    },
  });
}

export function useRemoverMaterialColecao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ colecaoId, materialId }: { colecaoId: string; materialId: string }) => 
      api.delete(`/colecoes/${colecaoId}/materiais/${materialId}`),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["colecoes"] });
      qc.invalidateQueries({ queryKey: ["colecao-materiais", vars.colecaoId] });
    },
  });
}

export function useMateriaisNasColecoes(materialId: string) {
  return useQuery({
    queryKey: ["material-colecoes", materialId],
    queryFn: async () => {
      const data = await api.get(`/materiais/${materialId}/colecoes`);
      return new Set(data.map((d: any) => d.colecao_id));
    },
    enabled: !!materialId,
  });
}
