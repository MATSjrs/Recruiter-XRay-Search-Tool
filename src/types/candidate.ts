export interface SearchFilters {
  jobTitles: string[];
  skills: string[];
  includeUniversities: string[];
  excludeUniversities: string[];
  excludeKeywords: string[];
  location: string;
  limit: number;
}

export interface CandidateResult {
  id: string;
  name: string;
  headline: string;
  snippet: string;
  linkedinUrl: string;
}

export interface SearchPreset {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: string;
}

export interface SearchApiResponse {
  query: string;
  total: number;
  candidates: CandidateResult[];
}
