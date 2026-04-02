import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

// Fetch posts
export function usePosts(categoria?: string) {
  return useQuery({
    queryKey: ["posts", categoria],
    retry: false,
    queryFn: async () => {
      let queryStr = "?order=created_at DESC";
      if (categoria && categoria !== "Todas") {
        queryStr += `&categoria=${categoria.toLowerCase()}`;
      }

      const posts = await api.get(`/posts_comunidade${queryStr}`);
      if (!posts || posts.length === 0) return [];

      // Fetch profiles for unique user_ids
      const userIds = [...new Set(posts.map((p: any) => p.user_id))];
      const profiles = await api.get("/profiles"); // Simplified
      const profileMap = new Map((profiles || []).map((p: any) => [p.id, p]));

      return posts.map((post: any) => ({
        ...post,
        profiles: profileMap.get(post.user_id) || { nome: "Usuário", avatar_url: null },
        curtidas: { count: post.curtidas_count || 0 },
        comentarios: { count: post.comentarios_count || 0 }
      }));
    },
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (post: { conteudo: string; categoria?: string; file?: File }) => {
      let imagem_url: string | undefined;
      // Mocking image upload for now
      if (post.file) {
        imagem_url = "https://github.com/shadcn.png";
      }

      const { file, ...rest } = post;
      return api.post("/posts_comunidade", { ...rest, imagem_url });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}

export function useUpdatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, conteudo, categoria }: { id: string; conteudo: string; categoria?: string }) => {
      return api.put(`/posts_comunidade/${id}`, { conteudo, categoria });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/posts_comunidade/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}

// Comentários
export function useComentarios(postId: string) {
  return useQuery({
    queryKey: ["comentarios", postId],
    enabled: !!postId,
    retry: false,
    queryFn: async () => {
      const comments = await api.get(`/comentarios?post_id=${postId}&order=created_at ASC`);
      if (!comments || comments.length === 0) return [];

      const profiles = await api.get("/profiles");
      const profileMap = new Map((profiles || []).map((p: any) => [p.id, p]));

      return comments.map((c: any) => ({
        ...c,
        profiles: profileMap.get(c.user_id) || { nome: "Usuário", avatar_url: null },
      }));
    },
  });
}

export function useCreateComentario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ postId, conteudo }: { postId: string; conteudo: string }) => {
      return api.post("/comentarios", { post_id: postId, conteudo });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["comentarios", vars.postId] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useDeleteComentario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, postId }: { id: string; postId: string }) => {
      await api.delete(`/comentarios/${id}`);
      return { postId };
    },
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ["comentarios", result.postId] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

// Curtidas
export function useUserCurtidas() {
  return useQuery({
    queryKey: ["user-curtidas"],
    retry: false,
    queryFn: async () => {
      const data = await api.get("/curtidas");
      return (data || []).map((c: any) => c.post_id);
    },
  });
}

export function useToggleCurtida() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string) => {
      const existing = await api.get(`/curtidas?post_id=${postId}`);
      if (existing && existing.length > 0) {
        await api.delete(`/curtidas/${existing[0].id}`);
        return { action: "removed", postId };
      } else {
        await api.post("/curtidas", { post_id: postId });
        return { action: "added", postId };
      }
    },
    onMutate: async (postId) => {
      await qc.cancelQueries({ queryKey: ["user-curtidas"] });
      const prev = qc.getQueryData<string[]>(["user-curtidas"]) || [];
      const isLiked = prev.includes(postId);
      qc.setQueryData(["user-curtidas"], isLiked ? prev.filter((id) => id !== postId) : [...prev, postId]);
      return { prev };
    },
    onError: (_err, _postId, context) => {
      if (context?.prev) qc.setQueryData(["user-curtidas"], context.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["user-curtidas"] });
    },
  });
}
