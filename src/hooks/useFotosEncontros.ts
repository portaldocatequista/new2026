import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface FotoEncontro {
  id: string;
  turma_id: string;
  user_id: string;
  url: string;
  legenda: string | null;
  data_encontro: string | null;
  created_at: string;
}

export function useFotosEncontros(turmaId?: string) {
  return useQuery({
    queryKey: ["fotos-encontros", turmaId],
    enabled: !!turmaId,
    queryFn: async () => {
      const data = await api.get(`/fotos_encontros?turma_id=${turmaId}&order=data_encontro DESC`);
      return data as FotoEncontro[];
    },
  });
}

export function useUploadFotoEncontro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      turmaId,
      file,
      legenda,
      dataEncontro,
    }: {
      turmaId: string;
      file: File;
      legenda?: string;
      dataEncontro?: string;
    }) => {
       // Mock URL for now
      const url = "https://github.com/shadcn.png";
      return api.post("/fotos_encontros", {
        turma_id: turmaId,
        url: url,
        legenda: legenda || null,
        data_encontro: dataEncontro || null,
      });
    },
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["fotos-encontros", vars.turmaId] }),
  });
}

export function useUpdateFotoEncontro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, legenda, dataEncontro }: { id: string; legenda?: string; dataEncontro?: string }) => {
      return api.put(`/fotos_encontros/${id}`, { legenda, data_encontro: dataEncontro });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fotos-encontros"] }),
  });
}

export function useDeleteFotoEncontro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, url, turmaId }: { id: string; url: string; turmaId: string }) => {
      await api.delete(`/fotos_encontros/${id}`);
      return { turmaId };
    },
    onSuccess: (result) => qc.invalidateQueries({ queryKey: ["fotos-encontros", result.turmaId] }),
  });
}
