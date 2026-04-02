-- Make turma_id nullable and change ON DELETE CASCADE to ON DELETE SET NULL
-- This preserves catequizandos when a turma is deleted

-- Drop the existing foreign key constraint
ALTER TABLE public.catequizandos DROP CONSTRAINT IF EXISTS catequizandos_turma_id_fkey;

-- Make the column nullable
ALTER TABLE public.catequizandos ALTER COLUMN turma_id DROP NOT NULL;

-- Re-add foreign key with ON DELETE SET NULL
ALTER TABLE public.catequizandos 
  ADD CONSTRAINT catequizandos_turma_id_fkey 
  FOREIGN KEY (turma_id) REFERENCES public.turmas(id) ON DELETE SET NULL;

-- Also update presenca to SET NULL on turma deletion (preserve history)
ALTER TABLE public.presenca DROP CONSTRAINT IF EXISTS presenca_turma_id_fkey;
ALTER TABLE public.presenca ALTER COLUMN turma_id DROP NOT NULL;
ALTER TABLE public.presenca 
  ADD CONSTRAINT presenca_turma_id_fkey 
  FOREIGN KEY (turma_id) REFERENCES public.turmas(id) ON DELETE SET NULL;
