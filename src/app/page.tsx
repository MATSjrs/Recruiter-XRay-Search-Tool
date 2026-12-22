"use client";

import { useEffect, useState } from "react";
import { Bookmark, Sparkles, Trash2 } from "lucide-react";
import type {
  CandidateResult,
  SearchApiResponse,
  SearchFilters,
  SearchPreset,
} from "@/types/candidate";
import { SearchBuilder } from "@/components/SearchBuilder";
import { CandidateTable } from "@/components/CandidateTable";

const PRESET_STORAGE_KEY = "flowly_xray_presets_v1";

const DEFAULT_FILTERS: SearchFilters = {
  jobTitles: ["HR Recruiter"],
  skills: [],
  includeUniversities: [],
  excludeUniversities: [],
  excludeKeywords: ["Intern"],
  location: "Indonesia",
  limit: 20,
};

export default function HomePage() {
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [candidates, setCandidates] = useState<CandidateResult[]>([]);
  const [presets, setPresets] = useState<SearchPreset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PRESET_STORAGE_KEY);
      if (raw) setPresets(JSON.parse(raw) as SearchPreset[]);
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  const persistPresets = (next: SearchPreset[]) => {
    setPresets(next);
    try {
      localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan kuota penuh
    }
  };

  const handleSavePreset = (name: string) => {
    const newPreset: SearchPreset = {
      id: crypto.randomUUID(),
      name,
      filters: { ...filters },
      createdAt: new Date().toISOString(),
    };
    persistPresets([newPreset, ...presets]);
  };

  const handleDeletePreset = (id: string) => {
    persistPresets(presets.filter((p) => p.id !== id));
  };

  const handleSearch = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filters),
      });

      const data = (await res.json()) as Partial<SearchApiResponse> & {
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Terjadi kesalahan saat mencari kandidat.");
        setCandidates([]);
        return;
      }

      setCandidates(data.candidates || []);
    } catch {
      setErrorMsg("Gagal terhubung ke server. Periksa koneksi internet Anda.");
      setCandidates([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveCandidate = (id: string) => {
    setCandidates((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar Preset (Flowly Minimal) */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200/80 bg-white p-5 flex flex-col gap-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900">
              Flowly Sourcing
            </h1>
            <p className="text-[11px] text-slate-500">LinkedIn X-Ray Engine</p>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Bookmark className="h-3.5 w-3.5" />
            Preset Filter Lokal
          </div>

          {presets.length === 0 ? (
            <p className="text-xs text-slate-400 leading-relaxed">
              Belum ada preset. Simpan kombinasi filter agar mudah dipakai ulang
              langsung di browser ini.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {presets.map((preset) => (
                <li
                  key={preset.id}
                  className="group flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 hover:border-blue-200 hover:bg-blue-50/40 transition"
                >
                  <button
                    type="button"
                    onClick={() => setFilters(preset.filters)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {preset.name}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">
                      {preset.filters.jobTitles.join(", ")}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePreset(preset.id)}
                    className="ml-2 text-slate-300 hover:text-rose-500 transition"
                    aria-label={`Hapus preset ${preset.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
        <header className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Cari Kandidat LinkedIn Lebih Cepat
          </h2>
          <p className="text-sm text-slate-500">
            Bangun query Boolean otomatis tanpa menyentuh akun LinkedIn, lalu
            ekspor daftar kandidat 1–20 ke PDF.
          </p>
        </header>

        <SearchBuilder
          filters={filters}
          onChange={setFilters}
          onSearch={handleSearch}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          onSavePreset={handleSavePreset}
          isLoading={isLoading}
        />

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        <CandidateTable
          candidates={candidates}
          filters={filters}
          isLoading={isLoading}
          onRemove={handleRemoveCandidate}
        />
      </main>
    </div>
  );
}
