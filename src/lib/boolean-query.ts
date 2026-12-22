import type { SearchFilters } from "@/types/candidate";

function quote(term: string): string {
  return `"${term.trim().replace(/["\\]/g, "")}"`;
}

function buildOrGroup(items: string[]): string | null {
  const clean = items.map((i) => i.trim()).filter(Boolean);
  if (clean.length === 0) return null;
  if (clean.length === 1) return quote(clean[0]);
  return `(${clean.map(quote).join(" OR ")})`;
}

export function buildLinkedInXRayQuery(filters: SearchFilters): string {
  const parts: string[] = ["site:linkedin.com/in/"];

  const roleGroup = buildOrGroup(filters.jobTitles);
  if (roleGroup) parts.push(roleGroup);

  const skillGroup = buildOrGroup(filters.skills);
  if (skillGroup) parts.push(skillGroup);

  const univIncludeGroup = buildOrGroup(filters.includeUniversities);
  if (univIncludeGroup) parts.push(univIncludeGroup);

  if (filters.location.trim()) {
    parts.push(quote(filters.location));
  }

  for (const univ of filters.excludeUniversities) {
    if (univ.trim()) parts.push(`-${quote(univ)}`);
  }

  for (const kw of filters.excludeKeywords) {
    if (kw.trim()) parts.push(`-${quote(kw)}`);
  }

  return parts.join(" ");
}
