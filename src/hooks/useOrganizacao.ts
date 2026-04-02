import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AgendaItem, AgendaInsert, Anotacao, Aviso, ChecklistItem, Ideia } from "@/types/database";

// ==================
// AGENDA
// ==================

export function useAgenda() {
  return useQuery({
    queryKey: ["agenda"],
    queryFn: async () => {
      const data = await api.get("/agenda?order=data ASC");
      return (data || []).map((item: any) => ({ ...item, turmas: { nome: "Turma" } }));
    },
  });
}

export function useDeleteAgenda() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/agenda/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agenda"] }),
  });
}

export function useDeleteMultipleAgenda() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      // Generic API doesn't support .in() easily. Sequential for now.
      for (const id of ids) {
        await api.delete(`/agenda/${id}`);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agenda"] }),
  });
}

export function useUpdateAgenda() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; titulo?: string; descricao?: string; data?: string; horario?: string; tipo?: string; turma_id?: string | null }) => {
      return api.put(`/agenda/${id}`, updates);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agenda"] }),
  });
}

export function useDuplicateAgenda() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (item: { titulo: string; descricao?: string; data: string; horario?: string; tipo?: string; turma_id?: string }) => {
      return api.post("/agenda", item);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agenda"] }),
  });
}

export function useCreateAgenda() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (item: AgendaInsert) => {
      return api.post("/agenda", item);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agenda"] }),
  });
}

// ==================
// ANOTAÇÕES
// ==================

export function useAnotacoes() {
  return useQuery({
    queryKey: ["anotacoes"],
    queryFn: async () => {
      return api.get("/anotacoes?order=created_at DESC");
    },
  });
}

export function useCreateAnotacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (conteudo: string) => {
      return api.post("/anotacoes", { conteudo });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["anotacoes"] }),
  });
}

export function useUpdateAnotacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, conteudo }: { id: string; conteudo: string }) => {
      return api.put(`/anotacoes/${id}`, { conteudo });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["anotacoes"] }),
  });
}

export function useDeleteAnotacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
       return api.delete(`/anotacoes/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["anotacoes"] }),
  });
}

// ==================
// CHECKLIST
// ==================

export function useChecklist() {
  return useQuery({
    queryKey: ["checklist"],
    queryFn: async () => {
      const data = await api.get("/checklist_items?order=created_at ASC");
      return (data || []).map((item: any) => ({ ...item, turmas: { nome: "Turma" } }));
    },
  });
}

export function useCreateChecklistItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (item: { descricao: string; data_conclusao?: string | null; turma_id?: string | null }) => {
      return api.post("/checklist_items", item);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
}

export function useToggleChecklistItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, concluido }: { id: string; concluido: boolean }) => {
      return api.put(`/checklist_items/${id}`, { concluido });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
}

export function useDeleteChecklistItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
       return api.delete(`/checklist_items/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
}

export function useUpdateChecklistItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, descricao, data_conclusao, turma_id }: { id: string; descricao?: string; data_conclusao?: string | null; turma_id?: string | null }) => {
      return api.put(`/checklist_items/${id}`, { descricao, data_conclusao, turma_id });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
}

export function useDeleteCompletedChecklist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const all = await api.get("/checklist_items");
      const completed = (all || []).filter((i: any) => i.concluido);
      for (const item of completed) {
        await api.delete(`/checklist_items/${item.id}`);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
}

// ==================
// AVISOS
// ==================

export function useAvisos() {
  return useQuery({
    queryKey: ["avisos"],
    queryFn: async () => {
      const data = await api.get("/avisos?order=created_at DESC");
      return (data || []).map((item: any) => ({ ...item, turmas: { nome: "Turma" } }));
    },
  });
}

export function useCreateAviso() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (aviso: { titulo: string; conteudo?: string; turma_id?: string }) => {
      return api.post("/avisos", aviso);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["avisos"] }),
  });
}

export function useUpdateAviso() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; titulo?: string; conteudo?: string; turma_id?: string | null }) => {
      return api.put(`/avisos/${id}`, updates);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["avisos"] }),
  });
}

export function useDeleteAviso() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/avisos/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["avisos"] }),
  });
}

// ==================
// IDEIAS
// ==================

export function useIdeias() {
  return useQuery({
    queryKey: ["ideias"],
    queryFn: async () => {
      return api.get("/ideias?order=created_at DESC");
    },
  });
}

export function useCreateIdeia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ideia: { titulo: string; descricao?: string }) => {
      return api.post("/ideias", ideia);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ideias"] }),
  });
}

export function useUpdateIdeia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; titulo?: string; descricao?: string }) => {
      return api.put(`/ideias/${id}`, updates);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ideias"] }),
  });
}

export function useDeleteIdeia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/ideias/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ideias"] }),
  });
}

// ==================
// STATS (Relatório)
// ==================

export function useOrganizacaoStats() {
  return useQuery({
    queryKey: ["organizacao-stats"],
    queryFn: async () => {
      const [turmas, catequizandos, encontros, materiais] = await Promise.all([
        api.get("/turmas"),
        api.get("/catequizandos"),
        api.get("/encontros_realizados"),
        api.get("/materiais_favoritos"),
      ]);

      return {
        totalTurmas: (turmas || []).length,
        totalCatequizandos: (catequizandos || []).length,
        totalEncontros: (encontros || []).length,
        totalMateriais: (materiais || []).length,
      };
    },
  });
}
