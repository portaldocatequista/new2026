// Utilitários de validação para formulários do Portal do Catequista

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// Helpers
function required(value: any, field: string, label: string): ValidationError | null {
  if (!value || (typeof value === "string" && !value.trim())) {
    return { field, message: `${label} é obrigatório` };
  }
  return null;
}

function maxLength(value: string | null | undefined, field: string, label: string, max: number): ValidationError | null {
  if (value && value.length > max) {
    return { field, message: `${label} deve ter no máximo ${max} caracteres` };
  }
  return null;
}

function minLength(value: string | null | undefined, field: string, label: string, min: number): ValidationError | null {
  if (value && value.trim().length < min) {
    return { field, message: `${label} deve ter no mínimo ${min} caracteres` };
  }
  return null;
}

function phoneFormat(value: string | null | undefined, field: string): ValidationError | null {
  if (!value || !value.trim()) return null;
  const cleaned = value.replace(/\D/g, "");
  if (cleaned.length < 10 || cleaned.length > 11) {
    return { field, message: "Telefone inválido. Use DDD + número" };
  }
  return null;
}

function emailFormat(value: string | null | undefined, field: string): ValidationError | null {
  if (!value || !value.trim()) return null;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(value)) {
    return { field, message: "E-mail inválido" };
  }
  return null;
}

function dateValid(value: string | null | undefined, field: string, label: string): ValidationError | null {
  if (!value) return null;
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return { field, message: `${label}: data inválida` };
  }
  return null;
}

// ─── Validações por entidade ─────────────────────

export function validateTurma(data: Record<string, any>): ValidationResult {
  const errors: ValidationError[] = [];
  const e = (r: ValidationError | null) => r && errors.push(r);

  e(required(data.nome, "nome", "Nome da turma"));
  e(minLength(data.nome, "nome", "Nome da turma", 2));
  e(maxLength(data.nome, "nome", "Nome da turma", 100));
  e(required(data.tipo_catequese, "tipo_catequese", "Tipo de catequese"));
  e(maxLength(data.observacoes, "observacoes", "Observações", 500));

  return { valid: errors.length === 0, errors };
}

export function validateCatequizando(data: Record<string, any>): ValidationResult {
  const errors: ValidationError[] = [];
  const e = (r: ValidationError | null) => r && errors.push(r);

  e(required(data.nome, "nome", "Nome do catequizando"));
  e(minLength(data.nome, "nome", "Nome", 2));
  e(maxLength(data.nome, "nome", "Nome", 100));
  e(dateValid(data.data_nascimento, "data_nascimento", "Data de nascimento"));
  e(maxLength(data.nome_responsavel, "nome_responsavel", "Nome do responsável", 100));
  e(phoneFormat(data.telefone_responsavel, "telefone_responsavel"));
  e(emailFormat(data.email_responsavel, "email_responsavel"));
  e(maxLength(data.observacoes, "observacoes", "Observações", 500));

  return { valid: errors.length === 0, errors };
}

export function validateEncontro(data: Record<string, any>): ValidationResult {
  const errors: ValidationError[] = [];
  const e = (r: ValidationError | null) => r && errors.push(r);

  e(required(data.titulo, "titulo", "Título do encontro"));
  e(minLength(data.titulo, "titulo", "Título", 3));
  e(maxLength(data.titulo, "titulo", "Título", 150));
  e(maxLength(data.tema, "tema", "Tema", 200));
  e(maxLength(data.objetivo, "objetivo", "Objetivo", 500));
  e(maxLength(data.passagem_biblica, "passagem_biblica", "Passagem bíblica", 200));
  e(maxLength(data.explicacao, "explicacao", "Explicação", 2000));
  e(maxLength(data.dinamica, "dinamica", "Dinâmica", 2000));
  e(maxLength(data.atividade, "atividade", "Atividade", 2000));
  e(maxLength(data.oracao_final, "oracao_final", "Oração final", 1000));
  e(maxLength(data.observacoes, "observacoes", "Observações", 1000));

  return { valid: errors.length === 0, errors };
}

export function validatePost(data: { conteudo: string; categoria: string }): ValidationResult {
  const errors: ValidationError[] = [];
  const e = (r: ValidationError | null) => r && errors.push(r);

  e(required(data.conteudo, "conteudo", "Conteúdo"));
  e(minLength(data.conteudo, "conteudo", "Conteúdo", 3));
  e(maxLength(data.conteudo, "conteudo", "Conteúdo", 1000));
  e(required(data.categoria, "categoria", "Categoria"));

  return { valid: errors.length === 0, errors };
}

export function validateAgenda(data: Record<string, any>): ValidationResult {
  const errors: ValidationError[] = [];
  const e = (r: ValidationError | null) => r && errors.push(r);

  e(required(data.titulo, "titulo", "Título"));
  e(minLength(data.titulo, "titulo", "Título", 2));
  e(maxLength(data.titulo, "titulo", "Título", 150));
  e(required(data.data, "data", "Data"));
  e(dateValid(data.data, "data", "Data"));
  e(maxLength(data.descricao, "descricao", "Descrição", 500));

  return { valid: errors.length === 0, errors };
}

// Helper component for showing field errors
export function getFieldError(errors: ValidationError[], field: string): string | undefined {
  return errors.find((e) => e.field === field)?.message;
}
