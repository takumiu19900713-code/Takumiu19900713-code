// HQ Strategy Settings – editable from /admin-strategy page
// These settings influence the Proposal Generator

export interface StrategySettings {
  promotedProductIds: string[];
  focusManufacturers: string[];
  focusCategories: string[];
  currentCampaignIds: string[];
  proposalBiasMessage: string;
  proposalBiasMode: "aggressive" | "balanced" | "relationship";
  monthlyKpi: {
    targetRevenue: number;      // 万円
    currentRevenue: number;     // 万円
    proposalCreatedCount: number;
    proposalAdoptedCount: number;
    pendingTaskCount: number;
    hqStrategyReflectionRate: number; // %
  };
}

export let MOCK_STRATEGY: StrategySettings = {
  promotedProductIds: ["p001", "p006", "p004", "p008"],
  focusManufacturers: ["株式会社 明治", "雪印メグミルク株式会社", "日清食品冷凍株式会社"],
  focusCategories: ["dairy", "frozen"],
  currentCampaignIds: ["camp001", "camp002", "camp003"],
  proposalBiasMessage:
    "今月は乳製品プレミアム化と春の棚替え冷凍パスタ推進が最優先です。明治ギリシャヨーグルト（NPD）の初回導入率を高めてください。すべての提案に本部重点商品を必ず含めること。",
  proposalBiasMode: "balanced",
  monthlyKpi: {
    targetRevenue: 7030,
    currentRevenue: 6124,
    proposalCreatedCount: 18,
    proposalAdoptedCount: 11,
    pendingTaskCount: 6,
    hqStrategyReflectionRate: 72,
  },
};
