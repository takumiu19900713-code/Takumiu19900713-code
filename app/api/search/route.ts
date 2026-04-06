import { NextRequest, NextResponse } from "next/server";
import { searchKnowledge } from "@/lib/services/searchService";
import type { RagSearchRequest } from "@/lib/adapters/ragAdapter";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query, filters } = body as { query: string; filters?: RagSearchRequest["filters"] };

    if (!query?.trim()) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const result = await searchKnowledge(query, filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json({ error: "Failed to process search" }, { status: 500 });
  }
}
