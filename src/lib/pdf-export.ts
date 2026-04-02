import jsPDF from "jspdf";
import "jspdf-autotable";

declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
    lastAutoTable: { finalY: number };
  }
}

const COLORS = {
  primary: [123, 79, 184] as [number, number, number],     // #7B4FB8
  primaryDark: [62, 36, 92] as [number, number, number],    // deep purple
  secondary: [201, 163, 74] as [number, number, number],    // #C9A34A gold
  accent: [88, 163, 136] as [number, number, number],       // #58A388 sage
  text: [59, 59, 68] as [number, number, number],           // #3B3B44
  textLight: [119, 119, 128] as [number, number, number],   // #777780
  lightBg: [250, 248, 245] as [number, number, number],     // #FAF8F5
  border: [234, 229, 220] as [number, number, number],      // #EAE5DC
  white: [255, 255, 255] as [number, number, number],
};

function drawCrossWatermark(doc: jsPDF) {
  const w = doc.internal.pageSize.width;
  const h = doc.internal.pageSize.height;
  doc.setDrawColor(200, 190, 220);
  doc.setLineWidth(0.3);
  doc.setLineDashPattern([4, 4], 0);
  // Subtle cross at bottom-right
  const cx = w - 25;
  const cy = h - 35;
  doc.line(cx, cy - 12, cx, cy + 12); // vertical
  doc.line(cx - 8, cy - 3, cx + 8, cy - 3); // horizontal
  doc.setLineDashPattern([], 0);
}

function addHeader(doc: jsPDF, titulo: string, subtitulo?: string) {
  const w = doc.internal.pageSize.width;

  // Gradient-like header with two-tone
  doc.setFillColor(...COLORS.primaryDark);
  doc.rect(0, 0, w, 32, "F");
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, w, 28, "F");

  // Gold accent line
  doc.setFillColor(...COLORS.secondary);
  doc.rect(0, 28, w, 2, "F");

  // Cross symbol
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("✝", 14, 14);

  // Title
  doc.setFontSize(15);
  doc.text(titulo, 28, 13);

  if (subtitulo) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(255, 255, 255);
    doc.text(subtitulo, 28, 21);
  }

  // Date
  doc.setFontSize(7.5);
  doc.setTextColor(220, 210, 240);
  doc.text(
    `Gerado em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`,
    w - 14, 21, { align: "right" }
  );

  doc.setTextColor(...COLORS.text);
  return 38;
}

function addFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  const w = doc.internal.pageSize.width;
  const h = doc.internal.pageSize.height;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    // Footer line
    doc.setDrawColor(...COLORS.secondary);
    doc.setLineWidth(0.5);
    doc.line(14, h - 18, w - 14, h - 18);

    // Footer text
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.textLight);
    doc.text("Portal do Catequista", 14, h - 12);
    doc.text(`✝ Página ${i} de ${pageCount}`, w - 14, h - 12, { align: "right" });

    drawCrossWatermark(doc);
  }
}

function addSectionTitle(doc: jsPDF, y: number, title: string): number {
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...COLORS.primary);
  doc.text(title, 14, y);
  y += 2;
  doc.setDrawColor(...COLORS.secondary);
  doc.setLineWidth(0.8);
  doc.line(14, y, 14 + doc.getTextWidth(title) + 4, y);
  doc.setTextColor(...COLORS.text);
  return y + 6;
}

// ─── Relatório de Presença ─────────────────────

interface PresencaData {
  turma: string;
  data: string;
  catequizandos: { nome: string; presente: boolean }[];
}

export function exportarPresenca(presenca: PresencaData) {
  const doc = new jsPDF();
  const presentes = presenca.catequizandos.filter((c) => c.presente).length;
  const total = presenca.catequizandos.length;
  const freq = total > 0 ? Math.round((presentes / total) * 100) : 0;

  let y = addHeader(doc, "Lista de Presença", `Turma: ${presenca.turma} • Data: ${presenca.data}`);

  // Summary bar
  doc.setFillColor(...COLORS.lightBg);
  doc.roundedRect(14, y, doc.internal.pageSize.width - 28, 18, 3, 3, "F");
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(14, y, doc.internal.pageSize.width - 28, 18, 3, 3, "S");

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...COLORS.primary);
  doc.text(`✓ Presentes: ${presentes}/${total}`, 20, y + 8);
  doc.setTextColor(...COLORS.accent);
  doc.text(`Frequência: ${freq}%`, 95, y + 8);
  doc.setTextColor(201, 124, 124);
  doc.text(`✗ Ausentes: ${total - presentes}`, 160, y + 8);
  y += 24;

  doc.autoTable({
    startY: y,
    head: [["#", "Nome do Catequizando", "Presença"]],
    body: presenca.catequizandos.map((c, i) => [
      String(i + 1),
      c.nome,
      c.presente ? "✓ Presente" : "✗ Ausente",
    ]),
    theme: "grid",
    headStyles: {
      fillColor: COLORS.primary,
      fontSize: 10,
      fontStyle: "bold",
      halign: "center",
    },
    bodyStyles: { fontSize: 10, textColor: COLORS.text },
    alternateRowStyles: { fillColor: COLORS.lightBg },
    columnStyles: {
      0: { cellWidth: 15, halign: "center" },
      2: { cellWidth: 35, halign: "center" },
    },
    didParseCell: (data: any) => {
      if (data.section === "body" && data.column.index === 2) {
        data.cell.styles.textColor = data.cell.raw?.includes("✓")
          ? [80, 160, 122]
          : [201, 124, 124];
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  addFooter(doc);
  doc.save(`presenca-${presenca.turma.replace(/\s/g, "_")}-${presenca.data}.pdf`);
}

// ─── Ficha do Catequizando ─────────────────────

interface CatequizandoData {
  nome: string;
  turma: string;
  data_nascimento?: string;
  nome_responsavel?: string;
  telefone_responsavel?: string;
  email_responsavel?: string;
  observacoes?: string;
  sacramentos?: { tipo: string; data?: string }[];
  frequencia?: number;
}

export function exportarFichaCatequizando(cat: CatequizandoData) {
  const doc = new jsPDF();
  let y = addHeader(doc, "Ficha do Catequizando", `Turma: ${cat.turma}`);

  // Name highlight
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...COLORS.primary);
  doc.text(cat.nome, 14, y + 5);
  y += 14;

  // Info section
  y = addSectionTitle(doc, y, "Informações Pessoais");

  const info = [
    ["Data de Nascimento", cat.data_nascimento || "Não informado"],
    ["Responsável", cat.nome_responsavel || "Não informado"],
    ["Telefone", cat.telefone_responsavel || "Não informado"],
    ["E-mail", cat.email_responsavel || "Não informado"],
    ["Frequência", cat.frequencia !== undefined ? `${cat.frequencia}%` : "Não disponível"],
  ];

  doc.setFontSize(10);
  info.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...COLORS.textLight);
    doc.text(`${label}:`, 14, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...COLORS.text);
    doc.text(value, 65, y);
    y += 7;
  });

  // Sacramentos
  if (cat.sacramentos && cat.sacramentos.length > 0) {
    y += 4;
    y = addSectionTitle(doc, y, "Sacramentos Recebidos");

    doc.autoTable({
      startY: y,
      head: [["Sacramento", "Data"]],
      body: cat.sacramentos.map((s) => [s.tipo, s.data || "Não registrado"]),
      theme: "grid",
      headStyles: { fillColor: COLORS.secondary, fontSize: 10, fontStyle: "bold" },
      bodyStyles: { fontSize: 10, textColor: COLORS.text },
      columnStyles: { 1: { halign: "center" } },
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  // Observações
  if (cat.observacoes) {
    y = addSectionTitle(doc, y, "Observações");
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(cat.observacoes, doc.internal.pageSize.width - 28);
    doc.text(lines, 14, y);
  }

  addFooter(doc);
  doc.save(`ficha-${cat.nome.replace(/\s/g, "_")}.pdf`);
}

// ─── Relatório da Turma ─────────────────────

interface TurmaReportData {
  nome: string;
  tipo: string;
  totalCatequizandos: number;
  catequizandos: { nome: string; frequencia: number; sacramentos: number }[];
  totalEncontros: number;
}

export function exportarRelatorioTurma(turma: TurmaReportData) {
  const doc = new jsPDF();
  let y = addHeader(doc, `Relatório da Turma`, turma.nome);

  // Stats bar
  doc.setFillColor(...COLORS.lightBg);
  doc.roundedRect(14, y, doc.internal.pageSize.width - 28, 18, 3, 3, "F");
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(14, y, doc.internal.pageSize.width - 28, 18, 3, 3, "S");

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...COLORS.primary);
  doc.text(`Catequizandos: ${turma.totalCatequizandos}`, 20, y + 8);
  doc.setTextColor(...COLORS.accent);
  doc.text(`Encontros: ${turma.totalEncontros}`, 95, y + 8);
  doc.setTextColor(...COLORS.secondary);
  doc.text(`Tipo: ${turma.tipo}`, 160, y + 8);
  y += 24;

  doc.autoTable({
    startY: y,
    head: [["#", "Nome do Catequizando", "Frequência", "Sacramentos"]],
    body: turma.catequizandos.map((c, i) => [
      String(i + 1),
      c.nome,
      `${c.frequencia}%`,
      String(c.sacramentos),
    ]),
    theme: "grid",
    headStyles: {
      fillColor: COLORS.primary,
      fontSize: 10,
      fontStyle: "bold",
      halign: "center",
    },
    bodyStyles: { fontSize: 10, textColor: COLORS.text },
    alternateRowStyles: { fillColor: COLORS.lightBg },
    columnStyles: {
      0: { cellWidth: 15, halign: "center" },
      2: { cellWidth: 30, halign: "center" },
      3: { cellWidth: 30, halign: "center" },
    },
    didParseCell: (data: any) => {
      // Color-code frequency
      if (data.section === "body" && data.column.index === 2) {
        const val = parseInt(data.cell.raw);
        if (val >= 80) data.cell.styles.textColor = [80, 160, 122];
        else if (val >= 50) data.cell.styles.textColor = COLORS.secondary;
        else data.cell.styles.textColor = [201, 124, 124];
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  addFooter(doc);
  doc.save(`relatorio-${turma.nome.replace(/\s/g, "_")}.pdf`);
}

// ─── Relatório Geral de Presença por Período ─────────────────

interface PresencaPeriodoData {
  turma: string;
  periodo: string;
  encontros: { data: string; presentes: number; total: number }[];
  mediaFrequencia: number;
}

export function exportarPresencaPeriodo(data: PresencaPeriodoData) {
  const doc = new jsPDF();
  let y = addHeader(doc, "Relatório de Presença", `${data.turma} • ${data.periodo}`);

  // Summary
  doc.setFillColor(...COLORS.lightBg);
  doc.roundedRect(14, y, doc.internal.pageSize.width - 28, 18, 3, 3, "F");
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(14, y, doc.internal.pageSize.width - 28, 18, 3, 3, "S");
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...COLORS.primary);
  doc.text(`Total de encontros: ${data.encontros.length}`, 20, y + 8);
  doc.setTextColor(...COLORS.accent);
  doc.text(`Média de frequência: ${data.mediaFrequencia}%`, 110, y + 8);
  y += 24;

  doc.autoTable({
    startY: y,
    head: [["Data", "Presentes", "Total", "Frequência"]],
    body: data.encontros.map((e) => [
      e.data,
      String(e.presentes),
      String(e.total),
      `${e.total > 0 ? Math.round((e.presentes / e.total) * 100) : 0}%`,
    ]),
    theme: "grid",
    headStyles: { fillColor: COLORS.primary, fontSize: 10, fontStyle: "bold", halign: "center" },
    bodyStyles: { fontSize: 10, textColor: COLORS.text, halign: "center" },
    alternateRowStyles: { fillColor: COLORS.lightBg },
  });

  addFooter(doc);
  doc.save(`presenca-periodo-${data.turma.replace(/\s/g, "_")}.pdf`);
}
