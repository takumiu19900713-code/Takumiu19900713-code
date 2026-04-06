/**
 * Strategy Service – reads HQ strategy settings and injects them into proposals.
 */

import { MOCK_STRATEGY, type StrategySettings } from "@/lib/mock-data";
import { MOCK_PRODUCTS, MOCK_CAMPAIGNS } from "@/lib/mock-data";

// In production, this would read from a database / CMS.
let currentStrategy: StrategySettings = { ...MOCK_STRATEGY };

export function getStrategy(): StrategySettings {
  return currentStrategy;
}

export function updateStrategy(partial: Partial<StrategySettings>): StrategySettings {
  currentStrategy = { ...currentStrategy, ...partial };
  return currentStrategy;
}

export function getStrategyContextForProposal(): string {
  const strategy = getStrategy();

  const promotedProducts = MOCK_PRODUCTS.filter((p) =>
    strategy.promotedProductIds.includes(p.id)
  );

  const activeCampaigns = MOCK_CAMPAIGNS.filter((c) =>
    strategy.currentCampaignIds.includes(c.id) && c.isActive
  );

  return `【本部重点方針】
${strategy.proposalBiasMessage}

【今月の重点商品】
${promotedProducts.map((p) => `- ${p.name}（${p.maker}・マージン${p.marginPercent}%）`).join("\n")}

【強化メーカー】
${strategy.focusManufacturers.join("、")}

【強化カテゴリー】
${strategy.focusCategories.join("、")}

【実施中のキャンペーン】
${activeCampaigns.map((c) => `- ${c.name}：${c.incentive}`).join("\n")}`;
}
