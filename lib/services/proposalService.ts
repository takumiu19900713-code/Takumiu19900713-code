/**
 * Proposal Service – generates AI proposal drafts with HQ strategy bias.
 */

import { anthropic, MODEL } from "@/lib/anthropic";
import { getStrategyContextForProposal } from "./strategyService";
import { MOCK_CUSTOMERS, MOCK_PRODUCTS, MOCK_DOCUMENTS } from "@/lib/mock-data";
import { ragAdapter } from "@/lib/adapters/ragAdapter";
import type { ProposalRequest, ProposalResponse, ProposalProduct } from "@/types";

const STRATEGY_LABEL: Record<string, string> = {
  aggressive: "攻め（ボリューム最大化・確約を取りに行く）",
  balanced: "バランス（データと関係性を両立）",
  relationship: "守り（関係性優先・押しつけない提案）",
};

export async function generateProposal(req: ProposalRequest): Promise<ProposalResponse> {
  const { customerId, category, objective, strategyMode } = req;

  const customer = MOCK_CUSTOMERS.find((c) => c.id === customerId);
  if (!customer) throw new Error("Customer not found");

  // Get relevant past cases
  const { results: relatedDocs } = await ragAdapter.searchDocuments({
    query: `${customer.chainName} ${category} ${objective}`,
    topK: 3,
  });

  const categoryProducts = MOCK_PRODUCTS.filter((p) => p.category === category);
  const strategyContext = getStrategyContextForProposal();

  const productsText = categoryProducts
    .map(
      (p) =>
        `- ID:${p.id} 「${p.name}」 メーカー:${p.maker} 卸価格:${(p.unitPrice * p.caseSize).toLocaleString()}円/cs マージン:${p.marginPercent}% 本部重点:${p.isStrategic} NPD:${p.isNPD} プロモ:${p.inPromotion ? p.promotionDetails : "なし"}`
    )
    .join("\n");

  const pastCasesText =
    relatedDocs.length > 0
      ? relatedDocs
          .map((r) => `- 「${r.document.title}」：${r.matchedSnippet}`)
          .join("\n")
      : "関連事例なし";

  const prompt = `あなたは日本の食品卸売会社のベテラン営業です。
以下の情報をもとに、具体的で使える提案書の草案をJSONで生成してください。

【顧客情報】
チェーン：${customer.chainName}（${customer.storeName}）
バイヤー：${customer.buyerName}（${customer.buyerTitle}）
セグメント：${customer.segment}
バイヤーメモ：${customer.notes}

【提案条件】
カテゴリー：${category}
目的：${objective}
戦略モード：${STRATEGY_LABEL[strategyMode]}

【商品一覧（このカテゴリー）】
${productsText}

${strategyContext}

【類似成功事例】
${pastCasesText}

以下のJSON形式で返答してください（マークダウン不要、JSONのみ）：
{
  "title": "提案タイトル（20字以内）",
  "executiveSummary": "提案サマリー（100字以内）",
  "recommendedProducts": [
    {
      "productId": "商品ID",
      "reason": "この顧客・目的に推奨する理由（60字以内）",
      "suggestedOrderQty": ケース数（整数）,
      "estimatedRevenue": 想定売上金額（円・整数）
    }
  ],
  "talkTrack": "バイヤーに話す想定トーク（150字以内・自然な会話口調）",
  "nextVisitMaterials": ["次回持参物1", "次回持参物2"],
  "nextActions": ["次回アクション1", "次回アクション2"],
  "campaignTies": "キャンペーン・本部施策との紐付き（80字以内）",
  "referencedDocIds": ["関連資料ID（d001〜d007）"]
}

ルール：
- 推奨商品は2〜3件
- 本部重点商品（isStrategic:true）を必ず1件以上含める
- 戦略モードに応じてトーンを変える
- NPD商品がある場合は積極的に推奨する`;

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1200,
    messages: [{ role: "user", content: prompt }],
  });

  const rawText =
    message.content[0].type === "text" ? message.content[0].text : "{}";

  let aiResult: {
    title: string;
    executiveSummary: string;
    recommendedProducts: { productId: string; reason: string; suggestedOrderQty: number; estimatedRevenue: number }[];
    talkTrack: string;
    nextVisitMaterials: string[];
    nextActions: string[];
    campaignTies: string;
    referencedDocIds: string[];
  };

  try {
    aiResult = JSON.parse(rawText);
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    aiResult = match ? JSON.parse(match[0]) : ({} as typeof aiResult);
  }

  const recommendedProducts: ProposalProduct[] = (aiResult.recommendedProducts ?? [])
    .map((rp) => {
      const product = MOCK_PRODUCTS.find((p) => p.id === rp.productId);
      if (!product) return null;
      return { product, reason: rp.reason, suggestedOrderQty: rp.suggestedOrderQty, estimatedRevenue: rp.estimatedRevenue };
    })
    .filter(Boolean) as ProposalProduct[];

  const referencedDocs = (aiResult.referencedDocIds ?? [])
    .map((id) => MOCK_DOCUMENTS.find((d) => d.id === id))
    .filter(Boolean) as typeof MOCK_DOCUMENTS;

  return {
    title: aiResult.title ?? "提案書",
    executiveSummary: aiResult.executiveSummary ?? "",
    recommendedProducts,
    talkTrack: aiResult.talkTrack ?? "",
    campaignTies: aiResult.campaignTies ?? "",
    referencedDocs,
    nextVisitMaterials: aiResult.nextVisitMaterials ?? [],
    nextActions: aiResult.nextActions ?? [],
  } as ProposalResponse & { nextVisitMaterials: string[]; nextActions: string[] };
}
