import { NextRequest, NextResponse } from "next/server";
import { generateProposal } from "@/lib/services/proposalService";
import type { ProposalRequest } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body: ProposalRequest = await req.json();

    if (!body.customerId || !body.category || !body.objective) {
      return NextResponse.json({ error: "customerId, category, and objective are required" }, { status: 400 });
    }

    const result = await generateProposal(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Proposal API error:", error);
    const message = error instanceof Error ? error.message : "Failed to generate proposal";
    const status = message === "Customer not found" ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
