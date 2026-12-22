import type { CandidateResult } from "@/types/candidate";

interface SerperOrganicItem {
  title?: string;
  link?: string;
  snippet?: string;
}

export function isValidLinkedInProfileUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "linkedin.com" ||
        parsed.hostname.endsWith(".linkedin.com")) &&
      parsed.pathname.startsWith("/in/")
    );
  } catch {
    return false;
  }
}

function parseTitle(rawTitle: string): { name: string; headline: string } {
  const cleaned = rawTitle
    .replace(/\s*\|\s*LinkedIn\s*$/i, "")
    .replace(/\s*-\s*LinkedIn\s*$/i, "")
    .trim();

  const segments = cleaned.split(/\s+[-–—]\s+/);
  const name = segments[0]?.trim() || "Nama tidak terdeteksi";
  const headline =
    segments.slice(1).join(" - ").trim() || "Lihat profil untuk detail posisi";

  return { name, headline };
}

export function parseSerperResults(
  items: SerperOrganicItem[]
): CandidateResult[] {
  const seenUrls = new Set<string>();
  const results: CandidateResult[] = [];

  items.forEach((item, index) => {
    const link = item.link?.trim() || "";
    if (!isValidLinkedInProfileUrl(link)) return;

    const normalizedUrl = link.split("?")[0].replace(/\/$/, "");
    if (seenUrls.has(normalizedUrl)) return;
    seenUrls.add(normalizedUrl);

    const { name, headline } = parseTitle(item.title || "");
    const snippet = (item.snippet || "").replace(/\s+/g, " ").trim();

    results.push({
      id: `${index + 1}-${normalizedUrl}`,
      name,
      headline,
      snippet: snippet || "-",
      linkedinUrl: normalizedUrl,
    });
  });

  return results;
}
