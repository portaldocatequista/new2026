-- =====================================================
-- PORTAL DO CATEQUISTA — Schema PostgreSQL (Full)
-- =====================================================

-- Enable UUID support (optional now, as we generate IDs in Node)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users & Profiles
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  nome TEXT,
  role TEXT DEFAULT 'user',
  plan_type TEXT DEFAULT 'none',
  plan_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  nome TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Gestão da Turma
CREATE TABLE IF NOT EXISTS turmas (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  nome TEXT NOT NULL,
  tipo_catequese TEXT NOT NULL DEFAULT 'infantil',
  faixa_etaria TEXT,
  sacramento TEXT,
  dia_semana TEXT,
  horario TIME,
  observacoes TEXT,
  status TEXT DEFAULT 'ativa',
  data_sacramento DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS catequizandos (
  id UUID PRIMARY KEY,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  nome TEXT NOT NULL,
  data_nascimento DATE,
  nome_responsavel TEXT,
  telefone_responsavel TEXT,
  email_responsavel TEXT,
  foto_url TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS presenca (
  id UUID PRIMARY KEY,
  catequizando_id UUID REFERENCES catequizandos(id) ON DELETE CASCADE NOT NULL,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  data DATE NOT NULL,
  presente BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS participacao (
  id UUID PRIMARY KEY,
  catequizando_id UUID REFERENCES catequizandos(id) ON DELETE CASCADE NOT NULL,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  data DATE NOT NULL,
  observacao TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sacramentos (
  id UUID PRIMARY KEY,
  catequizando_id UUID REFERENCES catequizandos(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  tipo TEXT NOT NULL,
  data DATE,
  observacao TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Materiais & Encontros
CREATE TABLE IF NOT EXISTS materiais (
  id UUID PRIMARY KEY,
  titulo TEXT NOT NULL,
  descricao TEXT,
  categoria TEXT NOT NULL,
  subcategoria TEXT,
  tema TEXT,
  faixa_etaria TEXT,
  tipo_catequese TEXT,
  tempo_liturgico TEXT,
  capa_url TEXT,
  arquivo_url TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS materiais_favoritos (
  id UUID PRIMARY KEY,
  material_id UUID REFERENCES materiais(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(material_id, user_id)
);

CREATE TABLE IF NOT EXISTS encontros (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  titulo TEXT NOT NULL,
  tema TEXT,
  objetivo TEXT,
  faixa_etaria TEXT,
  tipo_catequese TEXT,
  tempo_liturgico TEXT,
  passagem_biblica TEXT,
  explicacao TEXT,
  dinamica TEXT,
  atividade TEXT,
  oracao_final TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS encontros_realizados (
  id UUID PRIMARY KEY,
  encontro_id UUID REFERENCES encontros(id) ON DELETE SET NULL,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  data DATE NOT NULL,
  tema_trabalhado TEXT,
  materiais_utilizados TEXT,
  funcionou_bem TEXT,
  dificuldades TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Organização & Planejamento
CREATE TABLE IF NOT EXISTS agenda (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  data DATE NOT NULL,
  horario TIME,
  turma_id UUID REFERENCES turmas(id) ON DELETE SET NULL,
  tipo TEXT NOT NULL DEFAULT 'compromisso',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS anotacoes (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  conteudo TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS avisos (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  conteudo TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS checklist_items (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  descricao TEXT NOT NULL,
  concluido BOOLEAN DEFAULT false,
  data_conclusao DATE,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ideias (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Comunidade
CREATE TABLE IF NOT EXISTS posts_comunidade (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  conteudo TEXT NOT NULL,
  categoria TEXT NOT NULL,
  imagem_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS comentarios (
  id UUID PRIMARY KEY,
  post_id UUID REFERENCES posts_comunidade(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  conteudo TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS curtidas (
  id UUID PRIMARY KEY,
  post_id UUID REFERENCES posts_comunidade(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(post_id, user_id)
);

-- 6. Notificações & Coleções
CREATE TABLE IF NOT EXISTS notificacoes (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  tipo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  mensagem TEXT,
  lida BOOLEAN DEFAULT false,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS colecoes (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  nome TEXT NOT NULL,
  descricao TEXT,
  cor TEXT DEFAULT '#7C6AA6',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS colecoes_materiais (
  id UUID PRIMARY KEY,
  colecao_id UUID REFERENCES colecoes(id) ON DELETE CASCADE NOT NULL,
  material_id UUID REFERENCES materiais(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(colecao_id, material_id)
);

-- 7. Roles & Permissions (Admin helper)
CREATE TABLE IF NOT EXISTS user_roles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, role)
);
