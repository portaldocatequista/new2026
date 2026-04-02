// Calendário Litúrgico 2025-2027 com datas móveis calculadas
// Baseado no calendário católico romano brasileiro

import { addDays, isWithinInterval, startOfDay } from "date-fns";

export interface EventoLiturgico {
  nome: string;
  data: Date;
  tipo: "solenidade" | "festa" | "memorial" | "tempo";
  cor: "roxo" | "branco" | "verde" | "vermelho" | "rosa";
  descricao?: string;
}

export interface TempoLiturgico {
  nome: string;
  inicio: Date;
  fim: Date;
  cor: "roxo" | "branco" | "verde" | "vermelho" | "rosa";
}

// Cálculo da Páscoa (algoritmo de Meeus/Jones/Butcher)
function calcularPascoa(ano: number): Date {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, month - 1, day);
}

export function getEventosLiturgicos(ano: number): EventoLiturgico[] {
  const pascoa = calcularPascoa(ano);
  
  const eventos: EventoLiturgico[] = [
    // === SOLENIDADES E FESTAS DO SENHOR ===
    { nome: "Maria, Mãe de Deus", data: new Date(ano, 0, 1), tipo: "solenidade", cor: "branco" },
    { nome: "Epifania do Senhor", data: new Date(ano, 0, 6), tipo: "solenidade", cor: "branco", descricao: "Visita dos Reis Magos" },
    { nome: "Batismo do Senhor", data: new Date(ano, 0, 13), tipo: "festa", cor: "branco", descricao: "Encerramento do Tempo do Natal" },
    { nome: "Apresentação do Senhor", data: new Date(ano, 1, 2), tipo: "festa", cor: "branco", descricao: "Dia da Vida Consagrada" },
    { nome: "São José", data: new Date(ano, 2, 19), tipo: "solenidade", cor: "branco", descricao: "Esposo de Maria, patrono da Igreja" },
    { nome: "Anunciação do Senhor", data: new Date(ano, 2, 25), tipo: "solenidade", cor: "branco", descricao: "O anjo Gabriel anuncia a Maria" },
    { nome: "Transfiguração do Senhor", data: new Date(ano, 7, 6), tipo: "festa", cor: "branco" },
    { nome: "Exaltação da Santa Cruz", data: new Date(ano, 8, 14), tipo: "festa", cor: "vermelho" },
    { nome: "Natal do Senhor", data: new Date(ano, 11, 25), tipo: "solenidade", cor: "branco", descricao: "Nascimento de Jesus Cristo 🎄" },
    { nome: "Sagrada Família", data: new Date(ano, 11, 28), tipo: "festa", cor: "branco", descricao: "Jesus, Maria e José" },

    // === FESTAS MARIANAS ===
    { nome: "Nossa Senhora de Lourdes", data: new Date(ano, 1, 11), tipo: "memorial", cor: "branco", descricao: "Dia Mundial do Enfermo" },
    { nome: "Nossa Senhora de Fátima", data: new Date(ano, 4, 13), tipo: "memorial", cor: "branco", descricao: "Aparição em Fátima, Portugal" },
    { nome: "Visitação de Maria", data: new Date(ano, 4, 31), tipo: "festa", cor: "branco", descricao: "Maria visita Isabel" },
    { nome: "Imaculado Coração de Maria", data: new Date(ano, 5, 28), tipo: "memorial", cor: "branco" },
    { nome: "Nossa Senhora do Carmo", data: new Date(ano, 6, 16), tipo: "memorial", cor: "branco" },
    { nome: "Assunção de Maria", data: new Date(ano, 7, 15), tipo: "solenidade", cor: "branco", descricao: "Maria elevada ao céu em corpo e alma" },
    { nome: "Nossa Senhora das Dores", data: new Date(ano, 8, 15), tipo: "memorial", cor: "branco" },
    { nome: "Nossa Senhora do Rosário", data: new Date(ano, 9, 7), tipo: "memorial", cor: "branco" },
    { nome: "Nossa Senhora Aparecida", data: new Date(ano, 9, 12), tipo: "solenidade", cor: "branco", descricao: "Padroeira do Brasil 🇧🇷" },
    { nome: "Imaculada Conceição", data: new Date(ano, 11, 8), tipo: "solenidade", cor: "branco" },
    { nome: "Nossa Senhora de Guadalupe", data: new Date(ano, 11, 12), tipo: "memorial", cor: "branco", descricao: "Padroeira da América Latina" },

    // === APÓSTOLOS E SANTOS PADROEIROS ===
    { nome: "Conversão de São Paulo", data: new Date(ano, 0, 25), tipo: "festa", cor: "branco" },
    { nome: "São Tomás de Aquino", data: new Date(ano, 0, 28), tipo: "memorial", cor: "branco", descricao: "Doutor da Igreja, patrono dos estudantes" },
    { nome: "São João Bosco", data: new Date(ano, 0, 31), tipo: "memorial", cor: "branco", descricao: "Patrono da juventude" },
    { nome: "Santos Cirilo e Metódio", data: new Date(ano, 1, 14), tipo: "memorial", cor: "branco", descricao: "Patronos da Europa" },
    { nome: "São Patrício", data: new Date(ano, 2, 17), tipo: "memorial", cor: "branco" },
    { nome: "São Marcos", data: new Date(ano, 3, 25), tipo: "festa", cor: "vermelho", descricao: "Evangelista" },
    { nome: "Santa Catarina de Sena", data: new Date(ano, 3, 29), tipo: "memorial", cor: "branco", descricao: "Doutora da Igreja" },
    { nome: "São Filipe e São Tiago", data: new Date(ano, 4, 3), tipo: "festa", cor: "vermelho", descricao: "Apóstolos" },
    { nome: "Santo Antônio de Pádua", data: new Date(ano, 5, 13), tipo: "memorial", cor: "branco", descricao: "Padroeiro dos pobres e das coisas perdidas" },
    { nome: "São João Batista", data: new Date(ano, 5, 24), tipo: "solenidade", cor: "branco", descricao: "Nascimento do precursor de Jesus" },
    { nome: "São Pedro e São Paulo", data: new Date(ano, 5, 29), tipo: "solenidade", cor: "vermelho", descricao: "Príncipes dos Apóstolos" },
    { nome: "São Tomé", data: new Date(ano, 6, 3), tipo: "festa", cor: "vermelho", descricao: "Apóstolo" },
    { nome: "São Bento", data: new Date(ano, 6, 11), tipo: "memorial", cor: "branco", descricao: "Patrono da Europa" },
    { nome: "São Tiago", data: new Date(ano, 6, 25), tipo: "festa", cor: "vermelho", descricao: "Apóstolo" },
    { nome: "Santa Ana e São Joaquim", data: new Date(ano, 6, 26), tipo: "memorial", cor: "branco", descricao: "Avós de Jesus" },
    { nome: "São Bartolomeu", data: new Date(ano, 7, 24), tipo: "festa", cor: "vermelho", descricao: "Apóstolo" },
    { nome: "Santa Mônica", data: new Date(ano, 7, 27), tipo: "memorial", cor: "branco", descricao: "Mãe de Santo Agostinho" },
    { nome: "Santo Agostinho", data: new Date(ano, 7, 28), tipo: "memorial", cor: "branco", descricao: "Doutor da Igreja" },
    { nome: "São Mateus", data: new Date(ano, 8, 21), tipo: "festa", cor: "vermelho", descricao: "Apóstolo e Evangelista" },
    { nome: "São Francisco de Assis", data: new Date(ano, 9, 4), tipo: "memorial", cor: "branco", descricao: "Patrono da ecologia" },
    { nome: "Santa Teresa de Lisieux", data: new Date(ano, 9, 1), tipo: "memorial", cor: "branco", descricao: "Doutora da Igreja, patrona das missões" },
    { nome: "São Lucas", data: new Date(ano, 9, 18), tipo: "festa", cor: "vermelho", descricao: "Evangelista" },
    { nome: "Santos Simão e Judas", data: new Date(ano, 9, 28), tipo: "festa", cor: "vermelho", descricao: "Apóstolos" },
    { nome: "Todos os Santos", data: new Date(ano, 10, 1), tipo: "solenidade", cor: "branco" },
    { nome: "Finados", data: new Date(ano, 10, 2), tipo: "memorial", cor: "roxo", descricao: "Comemoração dos fiéis defuntos" },
    { nome: "Santo André", data: new Date(ano, 10, 30), tipo: "festa", cor: "vermelho", descricao: "Apóstolo" },
    { nome: "Santa Luzia", data: new Date(ano, 11, 13), tipo: "memorial", cor: "vermelho", descricao: "Patrona dos olhos e da visão" },
    { nome: "São João", data: new Date(ano, 11, 27), tipo: "festa", cor: "branco", descricao: "Apóstolo e Evangelista" },

    // === DATAS ESPECIAIS BRASILEIRAS ===
    { nome: "Dia do Catequista", data: new Date(ano, 7, 30), tipo: "memorial", cor: "branco", descricao: "Parabéns, catequista! 🎉 Seu trabalho transforma vidas" },
    { nome: "Dia da Bíblia", data: new Date(ano, 8, 30), tipo: "memorial", cor: "branco", descricao: "Celebração da Palavra de Deus 📖" },
    { nome: "Dia das Missões", data: new Date(ano, 9, 19), tipo: "memorial", cor: "vermelho", descricao: "Domingo Missionário (Domund)" },
    { nome: "Cristo Rei", data: new Date(ano, 10, 23), tipo: "solenidade", cor: "branco", descricao: "Último domingo do Ano Litúrgico" },
    { nome: "Dia do Diácono", data: new Date(ano, 7, 10), tipo: "memorial", cor: "branco", descricao: "São Lourenço, patrono dos diáconos" },
    { nome: "Dia do Padre", data: new Date(ano, 7, 4), tipo: "memorial", cor: "branco", descricao: "São João Maria Vianney, patrono dos párocos" },
    { nome: "Dia do Seminarista", data: new Date(ano, 1, 2), tipo: "memorial", cor: "branco" },

    // === DATAS MÓVEIS (baseadas na Páscoa) ===
    { nome: "Quarta-feira de Cinzas", data: addDays(pascoa, -46), tipo: "tempo", cor: "roxo", descricao: "Início da Quaresma" },
    { nome: "1º Domingo da Quaresma", data: addDays(pascoa, -42), tipo: "tempo", cor: "roxo" },
    { nome: "Domingo de Ramos", data: addDays(pascoa, -7), tipo: "solenidade", cor: "vermelho", descricao: "Entrada de Jesus em Jerusalém" },
    { nome: "Quinta-feira Santa", data: addDays(pascoa, -3), tipo: "solenidade", cor: "branco", descricao: "Última Ceia" },
    { nome: "Sexta-feira Santa", data: addDays(pascoa, -2), tipo: "solenidade", cor: "vermelho", descricao: "Paixão e Morte de Jesus" },
    { nome: "Sábado Santo", data: addDays(pascoa, -1), tipo: "solenidade", cor: "branco", descricao: "Vigília Pascal" },
    { nome: "Páscoa", data: pascoa, tipo: "solenidade", cor: "branco", descricao: "Ressurreição do Senhor 🕊️" },
    { nome: "Ascensão do Senhor", data: addDays(pascoa, 39), tipo: "solenidade", cor: "branco" },
    { nome: "Pentecostes", data: addDays(pascoa, 49), tipo: "solenidade", cor: "vermelho", descricao: "Vinda do Espírito Santo 🔥" },
    { nome: "Santíssima Trindade", data: addDays(pascoa, 56), tipo: "solenidade", cor: "branco" },
    { nome: "Corpus Christi", data: addDays(pascoa, 60), tipo: "solenidade", cor: "branco", descricao: "Corpo e Sangue de Cristo" },
    { nome: "Sagrado Coração de Jesus", data: addDays(pascoa, 68), tipo: "solenidade", cor: "branco" },
  ];

  return eventos.sort((a, b) => a.data.getTime() - b.data.getTime());
}

export function getTemposLiturgicos(ano: number): TempoLiturgico[] {
  const pascoa = calcularPascoa(ano);
  const cinzas = addDays(pascoa, -46);
  const pentecostes = addDays(pascoa, 49);
  
  // Advento: 4 domingos antes do Natal (aprox. 30 nov - 3 dez)
  const natal = new Date(ano, 11, 25);
  const diasAteNatal = natal.getDay(); // dia da semana do natal
  const inicioAdvento = addDays(natal, -(diasAteNatal + 21 + (diasAteNatal === 0 ? 7 : 0)));
  
  return [
    { nome: "Tempo Comum (início)", inicio: new Date(ano, 0, 7), fim: addDays(cinzas, -1), cor: "verde" },
    { nome: "Quaresma", inicio: cinzas, fim: addDays(pascoa, -4), cor: "roxo" },
    { nome: "Tríduo Pascal", inicio: addDays(pascoa, -3), fim: addDays(pascoa, -1), cor: "vermelho" },
    { nome: "Tempo Pascal", inicio: pascoa, fim: pentecostes, cor: "branco" },
    { nome: "Tempo Comum", inicio: addDays(pentecostes, 1), fim: addDays(inicioAdvento, -1), cor: "verde" },
    { nome: "Advento", inicio: inicioAdvento, fim: new Date(ano, 11, 24), cor: "roxo" },
    { nome: "Natal", inicio: new Date(ano, 11, 25), fim: new Date(ano, 11, 31), cor: "branco" },
  ];
}

export function getTempoAtual(data: Date = new Date()): TempoLiturgico | null {
  const ano = data.getFullYear();
  const tempos = getTemposLiturgicos(ano);
  const hoje = startOfDay(data);
  
  return tempos.find((t) =>
    isWithinInterval(hoje, { start: startOfDay(t.inicio), end: startOfDay(t.fim) })
  ) || null;
}

export function getProximosEventos(data: Date = new Date(), quantidade: number = 5): EventoLiturgico[] {
  const ano = data.getFullYear();
  const hoje = startOfDay(data);
  const eventos = [...getEventosLiturgicos(ano), ...getEventosLiturgicos(ano + 1)];
  
  return eventos
    .filter((e) => startOfDay(e.data) >= hoje)
    .slice(0, quantidade);
}

export const COR_LITURGICA: Record<string, { bg: string; text: string; label: string; hex: string }> = {
  roxo: { bg: "bg-primary/15", text: "text-primary", label: "Roxo", hex: "hsl(var(--primary))" },
  branco: { bg: "bg-secondary/15", text: "text-secondary", label: "Branco/Dourado", hex: "hsl(var(--secondary))" },
  verde: { bg: "bg-success/15", text: "text-success", label: "Verde", hex: "hsl(var(--success))" },
  vermelho: { bg: "bg-destructive/15", text: "text-destructive", label: "Vermelho", hex: "hsl(var(--destructive))" },
  rosa: { bg: "bg-pink-500/15", text: "text-pink-600", label: "Rosa", hex: "#ec4899" },
};
