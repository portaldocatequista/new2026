// Tipos TypeScript para o banco de dados do Portal do Catequista

export interface Profile {
  id: string;
  nome: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  nome: string | null;
  role: string;
  plan_type?: string;
  plan_expires_at?: string | null;
}

export interface Session {
  user: User;
  token: string;
}

// PILAR 1: Gestão da Turma

export interface Turma {
  id: string;
  user_id: string;
  nome: string;
  tipo_catequese: string;
  faixa_etaria: string | null;
  sacramento: string | null;
  dia_semana: string | null;
  horario: string | null;
  observacoes: string | null;
  status: string | null;
  data_sacramento: string | null;
  created_at: string;
  updated_at: string;
}

export interface TurmaInsert {
  nome: string;
  tipo_catequese: string;
  faixa_etaria?: string;
  sacramento?: string;
  dia_semana?: string;
  horario?: string;
  observacoes?: string;
  status?: string;
  data_sacramento?: string;
}

export interface Catequizando {
  id: string;
  turma_id: string;
  user_id: string;
  nome: string;
  data_nascimento: string | null;
  nome_responsavel: string | null;
  telefone_responsavel: string | null;
  email_responsavel: string | null;
  foto_url: string | null;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CatequizandoInsert {
  turma_id: string;
  nome: string;
  data_nascimento?: string;
  nome_responsavel?: string;
  telefone_responsavel?: string;
  email_responsavel?: string;
  foto_url?: string;
  observacoes?: string;
}

export interface Presenca {
  id: string;
  catequizando_id: string;
  turma_id: string;
  user_id: string;
  data: string;
  presente: boolean;
  created_at: string;
}

export interface Participacao {
  id: string;
  catequizando_id: string;
  turma_id: string;
  user_id: string;
  data: string;
  observacao: string;
  created_at: string;
}

export interface Sacramento {
  id: string;
  catequizando_id: string;
  user_id: string;
  tipo: string;
  data: string | null;
  observacao: string | null;
  created_at: string;
}

// PILAR 2: Materiais Prontos

export interface Material {
  id: string;
  titulo: string;
  descricao: string | null;
  categoria: string;
  subcategoria: string | null;
  tema: string | null;
  faixa_etaria: string | null;
  tipo_catequese: string | null;
  tempo_liturgico: string | null;
  capa_url: string | null;
  arquivo_url: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface MaterialFavorito {
  id: string;
  material_id: string;
  user_id: string;
  created_at: string;
}

export interface TagPessoal {
  id: string;
  material_id: string;
  user_id: string;
  tag: string;
  created_at: string;
}

// PILAR 3: Encontros Catequéticos

export interface Encontro {
  id: string;
  user_id: string;
  titulo: string;
  tema: string | null;
  objetivo: string | null;
  faixa_etaria: string | null;
  tipo_catequese: string | null;
  tempo_liturgico: string | null;
  passagem_biblica: string | null;
  explicacao: string | null;
  dinamica: string | null;
  atividade: string | null;
  oracao_final: string | null;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
}

export interface EncontroInsert {
  titulo: string;
  tema?: string;
  objetivo?: string;
  faixa_etaria?: string;
  tipo_catequese?: string;
  tempo_liturgico?: string;
  passagem_biblica?: string;
  explicacao?: string;
  dinamica?: string;
  atividade?: string;
  oracao_final?: string;
  observacoes?: string;
}

export interface EncontroRealizado {
  id: string;
  encontro_id: string | null;
  turma_id: string;
  user_id: string;
  data: string;
  tema_trabalhado: string | null;
  materiais_utilizados: string | null;
  funcionou_bem: string | null;
  dificuldades: string | null;
  observacoes: string | null;
  created_at: string;
}

export interface TarefaCasa {
  id: string;
  encontro_realizado_id: string | null;
  turma_id: string;
  user_id: string;
  descricao: string;
  tipo: string;
  concluido: boolean;
  created_at: string;
}

// PILAR 5: Organização

export interface AgendaItem {
  id: string;
  user_id: string;
  titulo: string;
  descricao: string | null;
  data: string;
  horario: string | null;
  turma_id: string | null;
  tipo: string;
  created_at: string;
}

export interface AgendaInsert {
  titulo: string;
  descricao?: string;
  data: string;
  horario?: string;
  turma_id?: string;
  tipo?: string;
}

export interface Anotacao {
  id: string;
  user_id: string;
  conteudo: string;
  created_at: string;
  updated_at: string;
}

export interface Aviso {
  id: string;
  user_id: string;
  turma_id: string | null;
  titulo: string;
  conteudo: string | null;
  created_at: string;
}

export interface ChecklistItem {
  id: string;
  user_id: string;
  descricao: string;
  concluido: boolean;
  data_conclusao: string | null;
  turma_id: string | null;
  created_at: string;
  turmas?: { nome: string } | null;
}

export interface Ideia {
  id: string;
  user_id: string;
  titulo: string;
  descricao: string | null;
  created_at: string;
}

// PILAR 6: Comunidade

export interface PostComunidade {
  id: string;
  user_id: string;
  conteudo: string;
  categoria: string;
  imagem_url: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  profiles?: Profile;
  curtidas?: { count: number }[];
  comentarios?: { count: number }[];
}

export interface Comentario {
  id: string;
  post_id: string;
  user_id: string;
  conteudo: string;
  created_at: string;
  profiles?: Profile;
}

export interface Curtida {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}
