import { z } from "zod";

const cleanTerm = z
  .string()
  .trim()
  .min(1, "Istilah tidak boleh kosong")
  .max(60, "Maksimal 60 karakter")
  .transform((val) => val.replace(/["\\]/g, ""));

export const searchFiltersSchema = z.object({
  jobTitles: z
    .array(cleanTerm)
    .min(1, "Minimal isi 1 keyword pekerjaan/posisi")
    .max(10, "Maksimal 10 keyword pekerjaan"),
  skills: z.array(cleanTerm).max(15, "Maksimal 15 skill").default([]),
  includeUniversities: z
    .array(cleanTerm)
    .max(10, "Maksimal 10 universitas preferensi")
    .default([]),
  excludeUniversities: z
    .array(cleanTerm)
    .max(10, "Maksimal 10 universitas exclude")
    .default([]),
  excludeKeywords: z
    .array(cleanTerm)
    .max(10, "Maksimal 10 keyword exclude")
    .default([]),
  location: z
    .string()
    .trim()
    .max(50, "Maksimal 50 karakter")
    .transform((val) => val.replace(/["\\]/g, ""))
    .default("Indonesia"),
  limit: z.number().int().min(5).max(20).default(20),
});

export type ValidatedSearchFilters = z.infer<typeof searchFiltersSchema>;
