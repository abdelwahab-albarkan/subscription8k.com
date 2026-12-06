import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady, prisma } from "@/lib/db";
import { validateAdminRequest } from "@/lib/security";

export const dynamic = "force-dynamic";

function csvCell(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: NextRequest) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  await ensureDbReady();
  const keywords = await prisma.keyword.findMany({
    orderBy: [{ countryCode: "asc" }, { searchVolume: "desc" }],
    include: {
      cluster: { select: { name: true } },
      assignedPage: { select: { fullPath: true } },
    },
  });

  const headers = [
    "Keyword",
    "Country",
    "Language",
    "Search Intent",
    "Search Volume",
    "Difficulty",
    "Competition",
    "CPC",
    "Cluster",
    "Assigned Page",
    "Research Source",
    "Research Date",
  ];

  const rows = keywords.map((k) =>
    [
      k.keyword,
      k.countryCode,
      k.languageCode,
      k.searchIntent,
      k.searchVolume ?? "",
      k.difficulty ?? "",
      k.competition ?? "",
      k.cpc ?? "",
      k.cluster?.name ?? "",
      k.assignedPage?.fullPath ?? "",
      k.researchSource,
      k.researchDate.toISOString(),
    ]
      .map(csvCell)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="eurostream-keywords-export.csv"',
    },
  });
}
