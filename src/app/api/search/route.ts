import { NextRequest, NextResponse } from "next/server";
import { searchFiltersSchema } from "@/lib/schemas";
import { buildLinkedInXRayQuery } from "@/lib/boolean-query";
import { parseSerperResults } from "@/lib/parser";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = checkRateLimit(ip, 15, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak pencarian. Coba lagi dalam ${rate.retryAfterSec} detik.`,
      },
      { status: 429 }
    );
  }

  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Konfigurasi SERPER_API_KEY belum diatur di server." },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Format request JSON tidak valid." },
      { status: 400 }
    );
  }

  const parsed = searchFiltersSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message || "Parameter pencarian tidak valid.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const query = buildLinkedInXRayQuery(parsed.data);

  try {
    const serperRes = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: query,
        gl: "id",
        hl: "id",
        num: parsed.data.limit,
      }),
      cache: "no-store",
    });

    if (!serperRes.ok) {
      return NextResponse.json(
        { error: "Layanan pencarian sedang bermasalah atau kuota habis." },
        { status: 502 }
      );
    }

    const data = (await serperRes.json()) as {
      organic?: Array<{ title?: string; link?: string; snippet?: string }>;
    };

    const candidates = parseSerperResults(data.organic || []).slice(
      0,
      parsed.data.limit
    );

    return NextResponse.json({
      query,
      total: candidates.length,
      candidates,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal terhubung ke mesin pencari. Silakan coba lagi." },
      { status: 502 }
    );
  }
}
