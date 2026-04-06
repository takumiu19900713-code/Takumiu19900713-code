/**
 * Meeting Analysis Service
 */

import { anthropic, MODEL } from "@/lib/anthropic";
import { MOCK_CUSTOMERS } from "@/lib/mock-data";
import type { MeetingAnalysisRequest, MeetingAnalysisResponse } from "@/types";

export async function analyzeMeeting(req: MeetingAnalysisRequest): Promise<MeetingAnalysisResponse> {
  const { transcript, customerId } = req;

  const customer = customerId ? MOCK_CUSTOMERS.find((c) => c.id === customerId) : null;
  const customerContext = customer
    ? `顧客：${customer.chainName} ${customer.storeName}\nバイヤー：${customer.buyerName}（${customer.buyerTitle}）\n`
    : "";

  const prompt = `あなたは日本の食品卸売会社の営業支援AIです。
以下の商談トランスクリプトを分析し、構造化された情報を抽出してください。

${customerContext}
【商談トランスクリプト】
${transcript}

以下のJSON形式で返答してください（マークダウン不要、JSONのみ）：
{
  "summary": "商談全体のサマリー（100字以内）",
  "discussedItems": ["議論された商品・施策1", "議論された商品・施策2"],
  "customerReactions": [
    { "item": "商品・施策名", "reaction": "採用" | "保留" | "却下", "detail": "反応の詳細（40字以内）" }
  ],
  "actionItems": [
    { "owner": "担当者名または「自社」「顧客」", "action": "アクション内容", "dueDate": "期限（例：4/10）またはnull", "priority": "high" | "medium" | "low" }
  ],
  "promisedMaterials": ["持参・送付を約束した資料・サンプル1", "..."],
  "nextVisitTasks": ["次回訪問までに準備すること1", "..."],
  "sentiment": "positive" | "neutral" | "needs-attention",
  "keyInsights": ["重要な気づき・示唆1", "重要な気づき・示唆2"],
  "buyerTendency": "このバイヤーの傾向・特徴（60字以内）"
}

sentiment判定基準：
- positive：採用・前向き・具体的な次アクションが多い
- neutral：標準的な商談、特別な進展なし
- needs-attention：保留・却下・懸念・再提案が必要`;

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1200,
    messages: [{ role: "user", content: prompt }],
  });

  const rawText = message.content[0].type === "text" ? message.content[0].text : "{}";

  let analysis: MeetingAnalysisResponse & {
    discussedItems?: string[];
    customerReactions?: { item: string; reaction: string; detail: string }[];
  };

  try {
    analysis = JSON.parse(rawText);
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    analysis = match
      ? JSON.parse(match[0])
      : {
          summary: "分析に失敗しました。",
          actionItems: [],
          promisedMaterials: [],
          nextVisitTasks: [],
          sentiment: "neutral" as const,
          keyInsights: [],
        };
  }

  return analysis;
}
