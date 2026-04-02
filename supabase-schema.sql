-- =====================================================
-- PORTAL DA CATEQUISTA — Schema Completo
-- Execute este SQL no Supabase SQL Editor
-- Dashboard → SQL Editor → New query → Cole e execute
-- =====================================================

-- ==================
-- PILAR 1: GESTÃO DA TURMA
-- ==================

-- Turmas
CREATE TABLE public.turmas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nome TEXT NOT NULL,
  tipo_catequese TEXT NOT NULL DEFAULT 'infantil',
  faixa_etaria TEXT,
  sacramento TEXT,
  dia_semana TEXT,
  horario TIME,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Catequizandos
CREATE TABLE public.catequizandos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id UUID REFERENCES public.turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nome TEXT NOT NULL,
  data_nascimento DATE,
  nome_responsavel TEXT,
  telefone_responsavel TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Presença
CREATE TABLE public.presenca (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  catequizando_id UUID REFERENCES public.catequizandos(id) ON DELETE CASCADE NOT NULL,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  data DATE NOT NULL,
  presente BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Participação
CREATE TABLE public.participacao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  catequizando_id UUID REFERENCES public.catequizandos(id) ON DELETE CASCADE NOT NULL,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  data DATE NOT NULL,
  observacao TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Sacramentos registrados
CREATE TABLE public.sacramentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  catequizando_id UUID REFERENCES public.catequizandos(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tipo TEXT NOT NULL,
  data DATE,
  observacao TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==================
-- PILAR 2: MATERIAIS PRONTOS
-- ==================

CREATE TABLE public.materiais (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- Favoritos de materiais (por usuária)
CREATE TABLE public.materiais_favoritos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id UUID REFERENCES public.materiais(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(material_id, user_id)
);

-- Tags pessoais
CREATE TABLE public.tags_pessoais (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id UUID REFERENCES public.materiais(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tag TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==================
-- PILAR 3: ENCONTROS CATEQUÉTICOS
-- ==================

-- Roteiros de encontro
CREATE TABLE public.encontros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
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

-- Encontros realizados (registro pós-encontro)
CREATE TABLE public.encontros_realizados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  encontro_id UUID REFERENCES public.encontros(id) ON DELETE SET NULL,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  data DATE NOT NULL,
  tema_trabalhado TEXT,
  materiais_utilizados TEXT,
  funcionou_bem TEXT,
  dificuldades TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tarefas para casa
CREATE TABLE public.tarefas_casa (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  encontro_realizado_id UUID REFERENCES public.encontros_realizados(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  descricao TEXT NOT NULL,
  tipo TEXT DEFAULT 'geral',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==================
-- PILAR 5: ORGANIZAÇÃO DA CATEQUISTA
-- ==================

-- Agenda
CREATE TABLE public.agenda (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  data DATE NOT NULL,
  horario TIME,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE SET NULL,
  tipo TEXT DEFAULT 'encontro',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Anotações rápidas
CREATE TABLE public.anotacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  conteudo TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Avisos para pais
CREATE TABLE public.avisos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE SET NULL,
  titulo TEXT NOT NULL,
  conteudo TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Checklist do encontro
CREATE TABLE public.checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  descricao TEXT NOT NULL,
  concluido BOOLEAN DEFAULT false,
  data_conclusao DATE,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Ideias de encontros
CREATE TABLE public.ideias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==================
-- PILAR 6: COMUNIDADE
-- ==================

-- Posts
CREATE TABLE public.posts_comunidade (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  conteudo TEXT NOT NULL,
  categoria TEXT DEFAULT 'geral',
  imagem_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Comentários
CREATE TABLE public.comentarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES public.posts_comunidade(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  conteudo TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Curtidas
CREATE TABLE public.curtidas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES public.posts_comunidade(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(post_id, user_id)
);

-- ==================
-- PERFIL DA USUÁRIA
-- ==================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- User Roles for RBAC
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'moderator', 'user')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, role)
);

-- ==================
-- RLS (Row Level Security)
-- ==================

ALTER TABLE public.turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catequizandos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presenca ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sacramentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materiais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materiais_favoritos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags_pessoais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.encontros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.encontros_realizados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tarefas_casa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agenda ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anotacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.avisos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ideias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts_comunidade ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comentarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curtidas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Políticas: cada usuária vê/edita apenas seus dados
-- Turmas
CREATE POLICY "Users manage own turmas" ON public.turmas FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Catequizandos
CREATE POLICY "Users manage own catequizandos" ON public.catequizandos FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Presença
CREATE POLICY "Users manage own presenca" ON public.presenca FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Participação
CREATE POLICY "Users manage own participacao" ON public.participacao FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Sacramentos
CREATE POLICY "Users manage own sacramentos" ON public.sacramentos FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Materiais: todos autenticados podem ler, admin insere
CREATE POLICY "Authenticated read materiais" ON public.materiais FOR SELECT TO authenticated USING (true);

-- Favoritos
CREATE POLICY "Users manage own favoritos" ON public.materiais_favoritos FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Tags pessoais
CREATE POLICY "Users manage own tags" ON public.tags_pessoais FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Encontros (roteiros)
CREATE POLICY "Users manage own encontros" ON public.encontros FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Encontros realizados
CREATE POLICY "Users manage own encontros realizados" ON public.encontros_realizados FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Tarefas casa
CREATE POLICY "Users manage own tarefas" ON public.tarefas_casa FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Agenda
CREATE POLICY "Users manage own agenda" ON public.agenda FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Anotações
CREATE POLICY "Users manage own anotacoes" ON public.anotacoes FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Avisos
CREATE POLICY "Users manage own avisos" ON public.avisos FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Checklist
CREATE POLICY "Users manage own checklist" ON public.checklist_items FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Ideias
CREATE POLICY "Users manage own ideias" ON public.ideias FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Posts comunidade: todos autenticados leem, cada um gerencia os seus
CREATE POLICY "Read all posts" ON public.posts_comunidade FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users insert own posts" ON public.posts_comunidade FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own posts" ON public.posts_comunidade FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own posts" ON public.posts_comunidade FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Comentários: todos leem, cada um gerencia os seus
CREATE POLICY "Read all comentarios" ON public.comentarios FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users insert own comentarios" ON public.comentarios FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own comentarios" ON public.comentarios FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Curtidas: todos leem, cada um gerencia as suas
CREATE POLICY "Read all curtidas" ON public.curtidas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users manage own curtidas" ON public.curtidas FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own curtidas" ON public.curtidas FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Profiles
CREATE POLICY "Users read all profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- User Roles Policies
CREATE POLICY "Users read all roles" ON public.user_roles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ==================
-- TRIGGER: Auto-criar profile ao signup
-- ==================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nome)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
