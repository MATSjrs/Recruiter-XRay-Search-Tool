"use client";

import { FileDown } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { CandidateResult, SearchFilters } from "@/types/candidate";

interface ExportPdfButtonProps {
  candidates: CandidateResult[];
  filters: SearchFilters;
  disabled?: boolean;
}

export function ExportPdfButton({
  candidates,
  filters,
  disabled,
}: ExportPdfButtonProps) {
  const handleExport = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const today = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
    }).format(new Date());

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Daftar Kandidat LinkedIn (X-Ray Search)", 14, 15);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(80, 90, 105);
    doc.text(`Tanggal: ${today}  |  Total: ${candidates.length} kandidat`, 14, 21);

    const roleSummary = `Posisi: ${filters.jobTitles.join(", ") || "-"}  |  Lokasi: ${filters.location || "-"}`;
    const skillSummary = filters.skills.length
      ? `Skills: ${filters.skills.join(", ")}`
      : "Skills: Semua";
    doc.text(`${roleSummary}  |  ${skillSummary}`, 14, 26);

    const bodyRows = candidates.map((c, idx) => [
      String(idx + 1),
      c.name,
      c.headline,
      c.linkedinUrl,
    ]);

    autoTable(doc, {
      startY: 32,
      head: [["No", "Nama Kandidat", "Posisi Terakhir / Headline", "Profil LinkedIn"]],
      body: bodyRows,
      styles: {
        fontSize: 8.5,
        cellPadding: 3,
        valign: "middle",
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 12, halign: "center" },
        1: { cellWidth: 55, fontStyle: "bold" },
        2: { cellWidth: 105 },
        3: { cellWidth: 97, textColor: [37, 99, 235] },
      },
      didDrawCell: (data) => {
        if (data.section === "body" && data.column.index === 3) {
          const url = candidates[data.row.index]?.linkedinUrl;
          if (url) {
            doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, {
              url,
            });
          }
        }
      },
    });

    const slug = (filters.jobTitles[0] || "kandidat")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    doc.save(`linkedin-shortlist-${slug}.pdf`);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={disabled || candidates.length === 0}
      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
    >
      <FileDown className="h-3.5 w-3.5" />
      Export PDF ({candidates.length})
    </button>
  );
}
