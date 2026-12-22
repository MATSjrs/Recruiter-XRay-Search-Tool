"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search, Trash2, Users } from "lucide-react";
import type { CandidateResult, SearchFilters } from "@/types/candidate";
import { ExportPdfButton } from "./ExportPdfButton";

interface CandidateTableProps {
  candidates: CandidateResult[];
  filters: SearchFilters;
  isLoading: boolean;
  onRemove: (id: string) => void;
}

export function CandidateTable({
  candidates,
  filters,
  isLoading,
  onRemove,
}: CandidateTableProps) {
  const [tableSearch, setTableSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Buang pilihan yang sudah tidak ada saat hasil pencarian atau daftar berubah.
  useEffect(() => {
    const validIds = new Set(candidates.map((c) => c.id));
    setSelectedIds((prev) => {
      const next = new Set<string>();
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id);
      });
      return next.size === prev.size ? prev : next;
    });
  }, [candidates]);

  const filtered = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.headline.toLowerCase().includes(q) ||
        c.snippet.toLowerCase().includes(q)
    );
  }, [candidates, tableSearch]);

  const visibleSelectedCount = filtered.filter((c) =>
    selectedIds.has(c.id)
  ).length;
  const allVisibleSelected =
    filtered.length > 0 && visibleSelectedCount === filtered.length;

  const toggleAll = () => {
    const next = new Set(selectedIds);
    if (allVisibleSelected) {
      filtered.forEach((c) => next.delete(c.id));
    } else {
      filtered.forEach((c) => next.add(c.id));
    }
    setSelectedIds(next);
  };

  const toggleOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const exportTarget =
    selectedIds.size > 0
      ? candidates.filter((c) => selectedIds.has(c.id))
      : filtered;

  if (isLoading) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-3">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="h-10 w-full rounded-lg bg-slate-100 animate-pulse"
          />
        ))}
      </section>
    );
  }

  if (candidates.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-12 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Users className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-slate-800">
          Belum ada hasil kandidat
        </h3>
        <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
          Masukkan minimal satu keyword pekerjaan di atas, tambahkan filter
          skill atau kampus bila perlu, lalu klik <strong>Cari Kandidat</strong>.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Kandidat ({filtered.length})
          </h2>
          {selectedIds.size > 0 && (
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
              {selectedIds.size} dipilih
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Saring tabel..."
              className="h-9 rounded-xl border border-slate-200 pl-8 pr-3 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <ExportPdfButton candidates={exportTarget} filters={filters} />
        </div>
      </div>

      <div className="overflow-x-auto max-h-[600px]">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleAll}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  aria-label="Pilih semua kandidat"
                />
              </th>
              <th className="w-12 px-2 py-3 text-center">No</th>
              <th className="min-w-[180px] px-3 py-3">Nama Kandidat</th>
              <th className="min-w-[260px] px-3 py-3">
                Posisi Terakhir / Headline
              </th>
              <th className="min-w-[170px] px-3 py-3">Profil LinkedIn</th>
              <th className="w-14 px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.map((candidate, idx) => (
              <tr
                key={candidate.id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="px-4 py-3 align-top">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(candidate.id)}
                    onChange={() => toggleOne(candidate.id)}
                    className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    aria-label={`Pilih ${candidate.name}`}
                  />
                </td>
                <td className="px-2 py-3 text-center text-xs font-medium text-slate-500 align-top">
                  {idx + 1}
                </td>
                <td className="px-3 py-3 align-top font-semibold text-slate-900">
                  {candidate.name}
                </td>
                <td className="px-3 py-3 align-top">
                  <p className="text-slate-800 text-xs font-medium leading-relaxed">
                    {candidate.headline}
                  </p>
                  <p className="text-slate-500 text-[11px] line-clamp-2 mt-0.5">
                    {candidate.snippet}
                  </p>
                </td>
                <td className="px-3 py-3 align-top">
                  <a
                    href={candidate.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition"
                  >
                    Buka Profil
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </td>
                <td className="px-3 py-3 text-right align-top">
                  <button
                    type="button"
                    onClick={() => onRemove(candidate.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                    title="Hapus dari daftar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
