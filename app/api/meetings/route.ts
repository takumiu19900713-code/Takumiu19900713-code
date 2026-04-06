import { NextRequest, NextResponse } from "next/server";
import { analyzeMeeting } from "@/lib/services/meetingAnalysisService";
import type { MeetingAnalysisRequest } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body: MeetingAnalysisRequest = await req.json();

    if (!body.transcript?.trim()) {
      return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
    }

    const result = await analyzeMeeting(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Meeting analysis API error:", error);
    return NextResponse.json({ error: "Failed to analyze meeting" }, { status: 500 });
  }
}
