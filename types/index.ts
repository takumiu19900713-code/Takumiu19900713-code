// ─── Domain Types ────────────────────────────────────────────────────────────

export type ProductCategory =
  | "dairy"        // 乳製品
  | "frozen"       // 冷凍食品
  | "seasonings"   // 調味料・加工食品
  | "beverages"    // 飲料
  | "snacks"       // 菓子・スナック
  | "daily"        // 日配品
  | "processed";   // 加工食品

export type DocumentType =
  | "proposal"       // 提案書
  | "product-info"   // 商品情報
  | "pricing-sheet"  // 価格表
  | "campaign-brief" // 販促企画書
  | "training-doc"   // トレーニング資料
  | "case-study"     // 成功事例
  | "market-research"; // 市場データ

export type CustomerSegment = "key-account" | "regional" | "independent";

export type CampaignType = "tana-gae" | "chirashi" | "new-launch" | "seasonal" | "hq-push";

export type TaskPriority = "high" | "medium" | "low";

export type StrategyMode = "aggressive" | "balanced" | "relationship";

export type DealStatus = "positive" | "pending" | "re-proposal" | "lost";

// ─── Core Entities ───────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  sku: string;
  maker: string;        // メーカー名
  category: ProductCategory;
  description: string;
  unitPrice: number;    // 円
  caseSize: number;
  marginPercent: number;
  inPromotion: boolean;
  promotionDetails?: string;
  tags: string[];
  isStrategic: boolean; // 本部重点商品
  isNPD: boolean;       // 新商品フラグ
}

export interface Customer {
  id: string;
  chainName: string;       // チェーン名（例：イオン）
  storeName: string;       // 店舗名
  buyerName: string;       // バイヤー名
  buyerTitle: string;      // バイヤー役職
  buyerEmail: string;
  buyerPhone: string;
  segment: CustomerSegment;
  lastVisit: string;
  nextVisit: string;
  annualRevenue: number;   // 円
  mainCategories: ProductCategory[];
  notes: string;
  location: string;        // 所在地
  dealStatus: DealStatus;  // 商談ステータス
}

export interface Document {
  id: string;
  title: string;
  type: DocumentType;
  excerpt: string;
  content: string;
  lastUpdated: string;
  tags: string[];
  author: string;
}

export interface Campaign {
  id: string;
  name: string;
  type: CampaignType;
  startDate: string;
  endDate: string;
  targetCategories: ProductCategory[];
  incentive: string;
  keyMessage: string;
  featuredProductIds: string[];
  targetSegments: CustomerSegment[];
  isActive: boolean;
}

export interface Meeting {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  duration: number; // 分
  attendees: string[];
  transcript: string;
  status: "completed" | "upcoming";
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: TaskPriority;
  type: "call" | "visit" | "prepare" | "follow-up" | "admin";
  customerId?: string;
  customerName?: string;
  done: boolean;
}

// ─── API Request / Response Types ────────────────────────────────────────────

export interface SearchRequest {
  query: string;
}

export interface SearchResult {
  document: Document;
  relevanceScore: number;
  matchedSnippet: string;
}

export interface SearchResponse {
  answer: string;
  sources: Document[];
  results: SearchResult[];
}

export interface ProposalRequest {
  customerId: string;
  category: ProductCategory;
  objective: string;
  strategyMode: StrategyMode;
}

export interface ProposalProduct {
  product: Product;
  reason: string;
  suggestedOrderQty: number;
  estimatedRevenue: number;
}

export interface ProposalResponse {
  title: string;
  executiveSummary: string;
  recommendedProducts: ProposalProduct[];
  talkTrack: string;
  campaignTies: string;
  referencedDocs: Document[];
}

export interface MeetingAnalysisRequest {
  transcript: string;
  customerId?: string;
}

export interface ActionItem {
  owner: string;
  action: string;
  dueDate?: string;
  priority: TaskPriority;
}

export interface MeetingAnalysisResponse {
  summary: string;
  actionItems: ActionItem[];
  promisedMaterials: string[];
  nextVisitTasks: string[];
  sentiment: "positive" | "neutral" | "needs-attention";
  keyInsights: string[];
  buyerTendency?: string; // バイヤー傾向
}
