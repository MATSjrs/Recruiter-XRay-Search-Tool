"use client";

import { useState } from "react";
import { BookmarkPlus, Copy, Check, Search, RotateCcw } from "lucide-react";
import type { SearchFilters } from "@/types/candidate";
import { buildLinkedInXRayQuery } from "@/lib/boolean-query";
import { TagInput } from "./TagInput";

interface SearchBuilderProps {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  onSearch: () => void;
  onReset: () => void;
  onSavePreset: (name: string) => void;
  isLoading: boolean;
}

export function SearchBuilder({
  filters,
  onChange,
  onSearch,
  onReset,
  onSavePreset,
  isLoading,
}: SearchBuilderProps) {
  const [copied, setCopied] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [showPresetInput, setShowPresetInput] = useState(false);

  const previewQuery = buildLinkedInXRayQuery(filters);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(previewQuery);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSavePreset = () => {
    if (!presetName.trim()) return;
    onSavePreset(presetName.trim());
    setPresetName("");
    setShowPresetInput(false);
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TagInput
          label="Keyword Pekerjaan / Posisi *"
          placeholder="Contoh: HR Recruiter, Talent Acquisition"
          hint="Tekan Enter"
          values={filters.jobTitles}
          onChange={(jobTitles) => onChange({ ...filters, jobTitles })}
          tone="blue"
        />
        <TagInput
          label="Skills / Kompetensi"
          placeholder="Contoh: Recruitment, Employer Branding, SAP"
          hint="OR group"
          values={filters.skills}
          onChange={(skills) => onChange({ ...filters, skills })}
          tone="neutral"
        />
        <TagInput
          label="Preferensi Universitas (Include)"
          placeholder="Contoh: UI, ITB, UGM, Binus"
          hint="Opsional"
          values={filters.includeUniversities}
          onChange={(includeUniversities) =>
            onChange({ ...filters, includeUniversities })
          }
          tone="blue"
        />
        <TagInput
          label="Exclude Universitas"
          placeholder="Contoh: Nama kampus yang dihindari"
          hint="Otomatis -"
          values={filters.excludeUniversities}
          onChange={(excludeUniversities) =>
            onChange({ ...filters, excludeUniversities })
          }
          tone="rose"
        />
        <TagInput
          label="Exclude Keyword / Status"
          placeholder="Contoh: Intern, Freelance, Open to work"
          hint="Otomatis -"
          values={filters.excludeKeywords}
          onChange={(excludeKeywords) =>
            onChange({ ...filters, excludeKeywords })
          }
          tone="rose"
        />
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
              Lokasi
            </label>
            <input
              type="text"
              value={filters.location}
              onChange={(e) =>
                onChange({ ...filters, location: e.target.value })
              }
              placeholder="Indonesia"
              className="w-full h-[42px] rounded-xl border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none transition"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
              Jumlah Hasil
            </label>
            <select
              value={filters.limit}
              onChange={(e) =>
                onChange({ ...filters, limit: Number(e.target.value) })
              }
              className="w-full h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none transition"
            >
              <option value={10}>10 kandidat</option>
              <option value={15}>15 kandidat</option>
              <option value={20}>20 kandidat</option>
            </select>
          </div>
        </div>
      </div>

      {/* Query Preview */}
      <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
            Live X-Ray Query Preview
          </p>
          <p className="text-xs font-mono text-slate-700 break-words">
            {previewQuery}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              Disalin
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Salin
            </>
          )}
        </button>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          {!showPresetInput ? (
            <button
              type="button"
              onClick={() => setShowPresetInput(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Simpan Preset
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSavePreset()}
                placeholder="Nama preset..."
                className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs focus:border-blue-500 focus:outline-none"
                autoFocus
              />
              <button
                type="button"
                onClick={handleSavePreset}
                className="h-8 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white hover:bg-slate-800"
              >
                Simpan
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onSearch}
          disabled={isLoading || filters.jobTitles.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          <Search className="h-4 w-4" />
          {isLoading ? "Mencari Kandidat..." : "Cari Kandidat"}
        </button>
      </div>
    </section>
  );
}
