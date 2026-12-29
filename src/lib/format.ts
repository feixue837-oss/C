import type { AccuracyLabel, Company, SourceRef } from "../data/schema";

export const ACC_CLASS: Record<string, string> = {
  官方年报: "official",
  "官方/年报": "official",
  官方年报推算: "derived",
  估算: "derived",
  "公开披露/媒体估算": "media",
  "行业或媒体": "media",
  "公开招聘/职场参考": "ref",
  职场公开反馈: "feedback",
  未公开: "none",
  反馈不足: "feedback",
  official: "official",
  derived: "derived",
  media: "media",
  ref: "ref",
  feedback: "feedback",
  none: "none",
};

export const ACC_LABEL: Record<string, string> = {
  official: "官方年报",
  derived: "官方年报推算",
  media: "公开披露/媒体估算",
  ref: "公开招聘/职场参考",
  feedback: "职场公开反馈",
  none: "未公开",
};

export const TYPE_LABEL: Record<string, string> = {
  parent: "集团母体",
  internal: "内部体系",
  company: "独立公司",
  mixed: "兼有内部体系与独立公司",
  group: "分组",
};

export const CAT_LABEL: Record<string, string> = {
  business: "业务板块",
  function: "职能平台",
  china: "中国区",
  governance: "治理/母公司",
  region: "区域",
};

export const PALETTE = ["#b3261e", "#d9685f", "#3d8b62", "#3d6ea8", "#7a6bb0", "#c9963b", "#b9b4a8", "#6f9e8f"];

export function accClass(label: AccuracyLabel | undefined): string {
  return ACC_CLASS[label || "未公开"] || "none";
}

export function accText(label: AccuracyLabel | undefined): string {
  if (!label) return "未公开";
  return ACC_LABEL[label] || label;
}

export function fmtNum(n: unknown): string {
  return typeof n === "number" ? n.toLocaleString("en-US") : String(n ?? "");
}

export function escapeHtml(s: unknown): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

export function sourceList(arr: unknown): SourceRef[] {
  if (!Array.isArray(arr)) return [];
  return arr.map((s) => (typeof s === "string" ? { title: s } : (s as SourceRef)));
}

export function citiesOf(c: Company): string {
  const f = (c.china_footprint || {}) as { cities?: string[]; offices?: string[] };
  return (f.cities || f.offices || []).join("、") || "未公开";
}

export function noteBadge(v: string): [string, string] {
  v = v || "";
  if (/不是招聘|未在官方页面核实/.test(v) && !/一致|核实”|显示|列出|提到|称|覆盖/.test(v.replace(/未在官方页面核实/g, ""))) {
    return ["no", "未核实 / 需更正"];
  }
  if (/未在官方页面核实|未逐项核实|没有说|不是最新|只给区间|未获官方/.test(v)) {
    return ["part", "部分核实"];
  }
  return ["ok", "已核实"];
}

export function profitText(c: Company) {
  const f = c.financials as {
    status?: string;
    total_revenue?: { display?: string; yoy?: string };
    fiscal_year?: string;
    currency?: string;
    cost_breakdown?: { item: string; pct_of_revenue?: string }[];
  };
  if (f.status === "未公开") return null;
  const rows = f.cost_breakdown || [];
  const pick = (re: RegExp) => rows.filter((r) => re.test(r.item))[0];
  const op = pick(/^营业利润/);
  const np = pick(/^(净利润|本期利润|年度利润)/);
  return {
    rev: (f.total_revenue?.display || "") + (f.total_revenue?.yoy ? "（" + f.total_revenue.yoy + "）" : ""),
    fy: f.fiscal_year || "",
    cur: f.currency || "",
    op: op ? op.pct_of_revenue || "" : "",
    np: np ? np.item.replace(/（.*）/, "") + "率 " + np.pct_of_revenue : "",
  };
}

export function paySummary(c: Company): string {
  const china = (c.compensation as { china?: { bands?: { role: string; range: string }[] } }).china || {};
  const b = china.bands || [];
  if (!b.length) return "未公开";
  return b.slice(0, 3).map((x) => x.role + " " + x.range).join("；") + (b.length > 3 ? " 等 " + b.length + " 条" : "");
}

export function categoryFilters(c: Company): { id: string; label: string }[] {
  if (c.filters?.length) return c.filters;
  const cats: string[] = [];
  const walk = (n: Company["org_tree"], level1Only = false) => {
    (n.children || []).forEach((ch) => {
      if (ch.category && cats.indexOf(ch.category) < 0 && (!level1Only || ch.level === 1)) cats.push(ch.category);
      walk(ch);
    });
  };
  (c.org_tree.children || []).forEach((ch) => {
    if (ch.category && cats.indexOf(ch.category) < 0) cats.push(ch.category);
  });
  walk(c.org_tree);
  return [{ id: "all", label: "全部" }, ...cats.map((k) => ({ id: k, label: CAT_LABEL[k] || k }))];
}
