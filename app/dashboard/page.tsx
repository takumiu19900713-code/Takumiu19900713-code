import { Header } from "@/components/layout/header";
import { MOCK_TASKS, MOCK_CUSTOMERS, MOCK_STRATEGY, MOCK_MEETINGS } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2, Circle, MapPin, TrendingUp, Zap,
  AlertCircle, ChevronRight, Star, Megaphone,
  FileText, BarChart3, Clock, Target, Bell, Rocket,
  Database, Link2, Bot, Users, Lock,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { MarketTrendChart } from "@/components/dashboard/MarketTrendChart";

const priorityColor = {
  high: "bg-red-100 text-red-700 border-red-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-slate-100 text-slate-600 border-slate-200",
};

const taskTypeIcon: Record<string, string> = {
  call: "📞", visit: "🏪", prepare: "📋", "follow-up": "💬", admin: "📝",
};

const dealStatusConfig = {
  positive: { label: "前向き", color: "bg-green-100 text-green-700 border-green-200", dot: "bg-green-500" },
  pending: { label: "保留", color: "bg-amber-100 text-amber-700 border-amber-200", dot: "bg-amber-400" },
  "re-proposal": { label: "再提案必要", color: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500" },
  lost: { label: "失注", color: "bg-slate-100 text-slate-500 border-slate-200", dot: "bg-slate-400" },
};

const upcomingVisits = MOCK_CUSTOMERS
  .filter((c) => {
    const d = new Date(c.nextVisit);
    const today = new Date("2026-04-06");
    const diff = (d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 10;
  })
  .sort((a, b) => new Date(a.nextVisit).getTime() - new Date(b.nextVisit).getTime());

const openTasks = MOCK_TASKS.filter((t) => !t.done);

const requiredMaterials = [
  { item: "冷凍パスタ什器仕様書", for: "西友 池袋駅前店", due: "4/7", critical: true },
  { item: "価格回答書（スパ王 280円可否）", for: "西友 池袋駅前店", due: "4/7", critical: true },
  { item: "ギリシャヨーグルト試食サンプル×5", for: "西友 池袋駅前店", due: "4/8", critical: true },
  { item: "ライフ向け棚割見直し提案書", for: "ライフ 渋谷東店", due: "4/9", critical: false },
  { item: "明治R-1 春の健康フェア提案書", for: "マルエツ 大宮宮原店", due: "4/12", critical: false },
];

// 能動的AIアラート（市場データ連動型）
const proactiveAlerts = [
  {
    icon: "📈",
    type: "market",
    typeLabel: "市場シグナル",
    typeColor: "bg-orange-100 text-orange-700 border-orange-200",
    title: "ギリシャYG市場が急拡大中（前年比+86%）",
    detail: "日経POSデータで3月単月の急伸を確認。4/8のイオン田中バイヤー訪問で明治ギリシャヨーグルト（NPD）の先行採用を打診するベストタイミングです。",
    action: "提案を生成する",
    href: "/proposal",
    urgency: "high",
  },
  {
    icon: "❄️",
    type: "market",
    typeLabel: "市場シグナル",
    typeColor: "bg-cyan-100 text-cyan-700 border-cyan-200",
    title: "冷凍パスタ週次+22%。西友の価格交渉に活用を",
    detail: "スパ王プレミアムの週次POSが前年比+22%で好調推移中。280円値引き交渉で「市場自体が伸びている」データを提示することで、リベート条件での合意が取りやすくなります。",
    action: "類似事例を検索",
    href: "/search",
    urgency: "high",
  },
  {
    icon: "🥛",
    type: "opportunity",
    typeLabel: "商機アラート",
    typeColor: "bg-blue-100 text-blue-700 border-blue-200",
    title: "ライフ山田バイヤーへの棚割増量が好機",
    detail: "乳製品カテゴリーが3月前年比+18%で好調。ガセリ菌YGとギリシャYGのセット提案で棚面積を確保し、売場構成変更を提案できます。4/10訪問までに提案書を準備してください。",
    action: "提案書を作成",
    href: "/proposal",
    urgency: "medium",
  },
];

// 将来ロードマップ
const roadmapItems = [
  {
    phase: "現在 ✅",
    color: "bg-green-500",
    lineColor: "bg-green-200",
    items: ["AI提案書自動生成", "商談解析・アクション抽出", "ナレッジ検索（社内資料）", "本部戦略設定・反映"],
  },
  {
    phase: "次フェーズ 🔜",
    color: "bg-blue-500",
    lineColor: "bg-blue-200",
    items: ["日経POS APIリアルタイム連携", "全顧客×全商品 市場シグナル自動配信", "競合POSデータ比較分析"],
  },
  {
    phase: "将来 🔮",
    color: "bg-purple-500",
    lineColor: "bg-purple-200",
    items: ["AI「片腕」：能動的提案生成", "「この時期この商品が売れています」自動通知", "営業スキル平準化・育成AI支援"],
  },
];

const { monthlyKpi } = MOCK_STRATEGY;
const progressPct = Math.round((monthlyKpi.currentRevenue / monthlyKpi.targetRevenue) * 100);

export default function DashboardPage() {
  return (
    <div className="flex flex-col flex-1">
      <Header title="おはようございます、田中さん" subtitle="今日の営業コックピット" />

      {/* KPI Strip */}
      <div className="bg-[#0f2744] text-white px-6 py-2.5 flex items-center gap-6 text-xs">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-3.5 h-3.5 text-green-400" />
          <span className="text-slate-400">今月売上：</span>
          <span className="font-bold text-green-400">{monthlyKpi.currentRevenue.toLocaleString()}万円</span>
          <span className="text-slate-500">/ {monthlyKpi.targetRevenue.toLocaleString()}万円</span>
          <span className="text-green-400 font-bold">（{progressPct}%）</span>
        </div>
        <Separator orientation="vertical" className="h-3 bg-slate-700" />
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">未対応タスク：</span>
          <span className="font-bold text-amber-400">{openTasks.length}件</span>
        </div>
        <Separator orientation="vertical" className="h-3 bg-slate-700" />
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">今月提案採用率：</span>
          <span className="font-bold text-blue-300">{monthlyKpi.proposalAdoptedCount}/{monthlyKpi.proposalCreatedCount}件</span>
        </div>
        <Separator orientation="vertical" className="h-3 bg-slate-700" />
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">本部施策反映率：</span>
          <span className="font-bold text-[#f97316]">{monthlyKpi.hqStrategyReflectionRate}%</span>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <Bell className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span className="text-amber-400 font-semibold">市場アラート 3件</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 p-5 space-y-4 overflow-y-auto">

        {/* Row 1: 3 columns */}
        <div className="grid grid-cols-12 gap-4">

          {/* Col 1-4: Tasks + Materials */}
          <div className="col-span-4 space-y-4">

            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Clock, label: "提案作成時間", value: "15分", sub: "従来2時間→80%削減", color: "text-blue-600", bg: "bg-blue-50" },
                { icon: BarChart3, label: "問い合わせ削減", value: "80%", sub: "ベテラン依存を解消", color: "text-green-600", bg: "bg-green-50" },
                { icon: Target, label: "未対応タスク", value: `${openTasks.length}件`, sub: "本日中に処理を", color: "text-amber-600", bg: "bg-amber-50" },
                { icon: Zap, label: "本部施策反映率", value: `${monthlyKpi.hqStrategyReflectionRate}%`, sub: "目標100%", color: "text-orange-500", bg: "bg-orange-50" },
              ].map((kpi) => (
                <Card key={kpi.label} className="border-slate-200">
                  <CardContent className="p-3">
                    <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center mb-2", kpi.bg)}>
                      <kpi.icon className={cn("w-3.5 h-3.5", kpi.color)} />
                    </div>
                    <p className={cn("text-xl font-bold", kpi.color)}>{kpi.value}</p>
                    <p className="text-[10px] font-medium text-slate-700 leading-tight">{kpi.label}</p>
                    <p className="text-[10px] text-slate-400">{kpi.sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Today's Tasks */}
            <Card className="border-slate-200">
              <CardHeader className="pb-2 pt-3 px-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs font-bold text-slate-800">今日のタスク</CardTitle>
                  <Badge variant="secondary" className="text-[10px]">{openTasks.length}件未完了</Badge>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-3 space-y-1.5">
                {MOCK_TASKS.slice(0, 6).map((task) => (
                  <div key={task.id} className={cn(
                    "flex items-start gap-2 p-2 rounded-lg border text-xs transition-colors",
                    task.done ? "bg-slate-50 border-slate-100 opacity-50" : "bg-white border-slate-200 hover:border-blue-200"
                  )}>
                    {task.done
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500 mt-0.5 shrink-0" />
                      : <Circle className="w-3.5 h-3.5 text-slate-300 mt-0.5 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className={cn("font-medium leading-snug text-[11px]", task.done ? "line-through text-slate-400" : "text-slate-700")}>
                        {taskTypeIcon[task.type]} {task.title}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {task.customerName && <span className="text-[10px] text-slate-400 truncate">{task.customerName}</span>}
                        <span className="text-slate-300">·</span>
                        <span className="text-[10px] text-slate-400">{task.dueDate}</span>
                      </div>
                    </div>
                    {!task.done && (
                      <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 shrink-0", priorityColor[task.priority])}>
                        {task.priority === "high" ? "高" : task.priority === "medium" ? "中" : "低"}
                      </Badge>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Required Materials */}
            <Card className="border-slate-200">
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  持参必須資料
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3 space-y-1.5">
                {requiredMaterials.map((m, i) => (
                  <div key={i} className={cn(
                    "flex items-start gap-2 p-2 rounded-md border text-xs",
                    m.critical ? "border-amber-200 bg-amber-50" : "border-slate-100"
                  )}>
                    {m.critical
                      ? <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5 shrink-0" />
                      : <Circle className="w-3 h-3 text-slate-300 mt-0.5 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-700 leading-snug">{m.item}</p>
                      <p className="text-[10px] text-slate-400">→ {m.for}　期限 {m.due}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Col 5-8: Visits + Proactive Alerts */}
          <div className="col-span-4 space-y-4">

            {/* Upcoming Visits */}
            <Card className="border-slate-200">
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  今週の予定訪問
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3 space-y-2.5">
                {upcomingVisits.map((customer) => {
                  const d = new Date(customer.nextVisit);
                  const day = d.toLocaleDateString("ja-JP", { month: "numeric", day: "numeric", weekday: "short" });
                  const statusCfg = dealStatusConfig[customer.dealStatus];
                  return (
                    <div key={customer.id} className="p-3 rounded-lg border border-slate-200 bg-white hover:border-blue-200 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <div className={cn("w-2 h-2 rounded-full shrink-0", statusCfg.dot)} />
                            <p className="text-xs font-bold text-slate-800 truncate">{customer.chainName}</p>
                          </div>
                          <p className="text-[10px] text-slate-500">{customer.storeName.replace(customer.chainName + " ", "")}</p>
                          <p className="text-[10px] font-semibold text-blue-600 mt-0.5">{day}</p>
                        </div>
                        <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 shrink-0", statusCfg.color)}>
                          {statusCfg.label}
                        </Badge>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed line-clamp-2">
                        {customer.notes.slice(0, 90)}…
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">{customer.buyerName} · {customer.location}</p>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Proactive AI Alerts – Market Data Driven */}
            <Card className="border-amber-200 bg-gradient-to-b from-amber-50/40 to-white">
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-amber-500" />
                  能動的AIアラート
                  <Badge className="text-[9px] px-1.5 py-0 bg-amber-100 text-amber-700 border border-amber-200">
                    市場データ連動
                  </Badge>
                  <Badge className="text-[9px] px-1.5 py-0 bg-slate-100 text-slate-500 border border-slate-200 font-normal">
                    日経POSベース
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3 space-y-2">
                {proactiveAlerts.map((alert, i) => (
                  <div key={i} className={cn(
                    "p-3 rounded-lg border bg-white",
                    alert.urgency === "high" ? "border-amber-200 shadow-sm shadow-amber-50" : "border-slate-200"
                  )}>
                    <div className="flex items-start gap-2">
                      <span className="text-sm shrink-0">{alert.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Badge variant="outline" className={cn("text-[9px] px-1.5 py-0 border", alert.typeColor)}>
                            {alert.typeLabel}
                          </Badge>
                          {alert.urgency === "high" && (
                            <Badge className="text-[9px] px-1.5 py-0 bg-red-100 text-red-600 border border-red-200">
                              今すぐ対応
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-slate-800 leading-snug">{alert.title}</p>
                        <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{alert.detail}</p>
                        <Link href={alert.href} className="inline-flex items-center gap-0.5 mt-1.5 text-[10px] font-semibold text-blue-600 hover:text-blue-700">
                          {alert.action} <ChevronRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Col 9-12: HQ Announcement + Roadmap */}
          <div className="col-span-4 space-y-4">

            {/* HQ Announcement */}
            <Card className="border-orange-200 bg-orange-50/60">
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5 text-[#f97316]" />
                  本部アナウンス
                  <Badge className="text-[10px] bg-[#f97316] hover:bg-[#f97316] px-1.5">全社方針</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3 space-y-2">
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  {MOCK_STRATEGY.proposalBiasMessage}
                </p>
                <div className="pt-2 border-t border-orange-200 space-y-1.5">
                  <p className="text-[10px] font-semibold text-slate-600">今月の重点メーカー</p>
                  <div className="flex flex-wrap gap-1">
                    {MOCK_STRATEGY.focusManufacturers.map((m) => (
                      <span key={m} className="text-[10px] px-1.5 py-0.5 rounded-sm bg-orange-100 text-orange-700 border border-orange-200">
                        {m.replace("株式会社 ", "").replace("株式会社", "")}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t border-orange-200 space-y-1.5">
                  <p className="text-[10px] font-semibold text-slate-600">今月の重点商品</p>
                  {["明治R-1 ドリンクタイプ", "明治ギリシャヨーグルト（NPD）", "日清スパ王プレミアム"].map((p) => (
                    <div key={p} className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#f97316] shrink-0" />
                      <span className="text-[10px] text-slate-700">{p}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Roadmap Card */}
            <Card className="border-purple-200 bg-gradient-to-b from-purple-50/40 to-white">
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Rocket className="w-3.5 h-3.5 text-purple-500" />
                  AIコパイロット ロードマップ
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                {roadmapItems.map((phase, pi) => (
                  <div key={pi} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={cn("w-3 h-3 rounded-full shrink-0 mt-0.5", phase.color)} />
                      {pi < roadmapItems.length - 1 && (
                        <div className={cn("w-0.5 flex-1 mt-1 min-h-[16px]", phase.lineColor)} />
                      )}
                    </div>
                    <div className="pb-1">
                      <p className="text-[10px] font-bold text-slate-700 mb-1">{phase.phase}</p>
                      <div className="space-y-0.5">
                        {phase.items.map((item, ii) => (
                          <div key={ii} className="flex items-start gap-1">
                            {pi === 0
                              ? <CheckCircle2 className="w-2.5 h-2.5 text-green-500 mt-0.5 shrink-0" />
                              : pi === 1
                              ? <Database className="w-2.5 h-2.5 text-blue-400 mt-0.5 shrink-0" />
                              : <Lock className="w-2.5 h-2.5 text-purple-400 mt-0.5 shrink-0" />
                            }
                            <span className="text-[10px] text-slate-600 leading-snug">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                <div className="pt-2 border-t border-purple-100 flex items-start gap-1.5">
                  <Bot className="w-3 h-3 text-purple-400 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    目標：「この時期この商品が売れています。大丈夫ですか？」と<strong className="text-slate-700">AIが先回りして提案</strong>する片腕営業AIへ
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-slate-200">
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-xs font-bold text-slate-800">クイックアクション</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3 grid grid-cols-2 gap-1.5">
                {[
                  { label: "新規提案を作成", href: "/proposal", color: "bg-[#0f2744] text-white hover:bg-[#1a3a5c]" },
                  { label: "ナレッジ検索", href: "/search", color: "bg-slate-100 text-slate-700 hover:bg-slate-200" },
                  { label: "商談を分析", href: "/meeting", color: "bg-slate-100 text-slate-700 hover:bg-slate-200" },
                  { label: "本部設定を確認", href: "/admin-strategy", color: "bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200" },
                ].map((a) => (
                  <Link key={a.href} href={a.href}
                    className={cn("flex items-center justify-center p-2 rounded-lg text-[11px] font-medium transition-colors text-center", a.color)}>
                    {a.label}
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Row 2: Market Trend Chart full width */}
        <MarketTrendChart />

      </div>
    </div>
  );
}
