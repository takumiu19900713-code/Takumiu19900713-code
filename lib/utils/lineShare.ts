/**
 * LINE Share utility
 * Opens LINE app (mobile) or LINE web (desktop) with pre-filled text.
 * URL scheme: https://line.me/R/msg/text/?{encodeURIComponent(text)}
 */

export function shareToLine(text: string): void {
  const url = `https://line.me/R/msg/text/?${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

/** Build LINE message text for a proposal */
export function buildProposalLineText(params: {
  title: string;
  customerName: string;
  buyerName: string;
  executiveSummary: string;
  products: { name: string; reason: string; marginPercent: number }[];
  talkTrack: string;
  campaignTies: string;
  nextVisitMaterials?: string[];
  nextActions?: string[];
}): string {
  const lines: string[] = [
    `【日本アクセス AI提案書】`,
    `📋 ${params.title}`,
    ``,
    `▼ 対象顧客`,
    `${params.customerName}（${params.buyerName}）`,
    ``,
    `▼ 提案サマリー`,
    params.executiveSummary,
    ``,
    `▼ 推奨商品（${params.products.length}件）`,
    ...params.products.map((p, i) => `${i + 1}. ${p.name}\n   → ${p.reason}（マージン${p.marginPercent}%）`),
    ``,
    `▼ 想定トーク`,
    `「${params.talkTrack}」`,
  ];

  if (params.campaignTies) {
    lines.push(``, `▼ キャンペーン紐付け`, params.campaignTies);
  }

  if (params.nextVisitMaterials && params.nextVisitMaterials.length > 0) {
    lines.push(``, `▼ 次回持参物`);
    params.nextVisitMaterials.forEach((m, i) => lines.push(`${i + 1}. ${m}`));
  }

  if (params.nextActions && params.nextActions.length > 0) {
    lines.push(``, `▼ 次回アクション`);
    params.nextActions.forEach((a, i) => lines.push(`${i + 1}. ${a}`));
  }

  lines.push(``, `─────────────────`, `営業AIコパイロット | 日本アクセス`);

  return lines.join("\n");
}

/** Build LINE message text for a meeting analysis */
export function buildMeetingLineText(params: {
  customerName: string;
  summary: string;
  sentiment: string;
  actionItems: { owner: string; action: string; dueDate?: string | null; priority: string }[];
  promisedMaterials: string[];
  nextVisitTasks: string[];
  keyInsights: string[];
  buyerTendency?: string;
}): string {
  const sentimentEmoji: Record<string, string> = {
    positive: "✅ 良好",
    neutral: "➡️ 普通",
    "needs-attention": "⚠️ 要注意",
  };

  const lines: string[] = [
    `【日本アクセス 商談解析レポート】`,
    `📊 ${params.customerName}`,
    `商談温度：${sentimentEmoji[params.sentiment] ?? params.sentiment}`,
    ``,
    `▼ サマリー`,
    params.summary,
  ];

  if (params.buyerTendency) {
    lines.push(``, `▼ バイヤー傾向`, params.buyerTendency);
  }

  if (params.actionItems.length > 0) {
    lines.push(``, `▼ アクションアイテム（${params.actionItems.length}件）`);
    params.actionItems.forEach((item) => {
      const due = item.dueDate ? `（期限：${item.dueDate}）` : "";
      lines.push(`・[${item.owner}] ${item.action}${due}`);
    });
  }

  if (params.promisedMaterials.length > 0) {
    lines.push(``, `▼ 次回持参・送付物`);
    params.promisedMaterials.forEach((m) => lines.push(`・${m}`));
  }

  if (params.keyInsights.length > 0) {
    lines.push(``, `▼ キーインサイト`);
    params.keyInsights.forEach((ins) => lines.push(`・${ins}`));
  }

  if (params.nextVisitTasks.length > 0) {
    lines.push(``, `▼ 次回訪問準備`);
    params.nextVisitTasks.forEach((t, i) => lines.push(`${i + 1}. ${t}`));
  }

  lines.push(``, `─────────────────`, `営業AIコパイロット | 日本アクセス`);

  return lines.join("\n");
}
