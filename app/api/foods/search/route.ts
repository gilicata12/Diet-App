import { NextRequest, NextResponse } from "next/server";

const USDA_ENDPOINT = "https://api.nal.usda.gov/fdc/v1/foods/search";

export async function POST(request: NextRequest) {
  const { query } = (await request.json()) as { query?: string };
  const apiKey = process.env.USDA_API_KEY;

  if (!apiKey) {
    return new NextResponse("Missing USDA_API_KEY", { status: 500 });
  }

  if (!query?.trim()) {
    return NextResponse.json({ foods: [] });
  }

  const upstream = await fetch(`${USDA_ENDPOINT}?api_key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      pageSize: 12,
      dataType: ["Foundation", "SR Legacy", "Survey (FNDDS)"],
    }),
    cache: "no-store",
  });

  if (!upstream.ok) {
    return new NextResponse("USDA search unavailable", { status: 502 });
  }

  const data = await upstream.json();
  return NextResponse.json(data);
}
