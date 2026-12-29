export type AccuracyLabel =
  | "官方年报"
  | "官方年报推算"
  | "公开披露/媒体估算"
  | "公开招聘/职场参考"
  | "职场公开反馈"
  | "未公开"
  | "反馈不足"
  | string;

export type NodeType = "parent" | "internal" | "company" | "mixed" | "group";
export type NodeConf = "official" | "public";
export type NodeCategory = "business" | "function" | "china" | "governance" | "region" | string;

export interface SourceRef {
  title: string;
  url?: string;
}

export interface OrgNode {
  id: string;
  name: string;
  type: NodeType;
  level: number;
  conf?: NodeConf;
  category?: NodeCategory;
  biz?: boolean;
  plain?: string;
  scale?: string[];
  roles?: string[];
  source?: SourceRef[] | string[];
  children?: OrgNode[];
}

export interface NodeHeadcount {
  v: string;
  acc: AccuracyLabel;
  src: string;
  n?: number;
}

export interface NodeIntensity {
  r: string;
  why: string;
  unit?: string;
}

export interface UserNote {
  note: string;
  verified: string;
}

export interface CompareFields {
  industry: string;
  hq: string;
  own: string;
  rev: string;
  fy: string;
  margin: string;
  global: string;
  globalAcc: AccuracyLabel;
  china: string;
  chinaAcc: AccuracyLabel;
  pay: string;
  wi: string;
  cities: string;
  careers: string;
  careers_label: string;
}

export interface Company {
  id: string;
  name_zh: string;
  name_en: string;
  nav_label: string;
  nav_sub: string;
  sort: number;
  country_hq: string;
  industry: string;
  ownership: string;
  listed: boolean;
  one_liner: string;
  careers_url: string;
  careers_url_user_provided?: string;
  careers_label?: string;
  user_notes?: UserNote[];
  org_tree: OrgNode;
  financials: Record<string, unknown>;
  headcount: Record<string, unknown>;
  compensation: Record<string, unknown>;
  work_intensity: Record<string, unknown>;
  china_footprint?: Record<string, unknown>;
  benefits?: string[];
  sources?: SourceRef[];
  filter_mode: "huawei" | "category";
  filters?: { id: string; label: string }[];
  search_placeholder?: string;
  header_layout: "huawei" | "foreign";
  finance_layout: "huawei" | "foreign";
  people_layout: "huawei" | "foreign";
  hero?: {
    eyebrow: string;
    title: string;
    kpis: { value: string; unit: string; label: string }[];
    note_html: string;
  };
  node_headcount?: Record<string, NodeHeadcount>;
  node_intensity?: Record<string, NodeIntensity>;
  pay_root?: string;
  pay_campus?: string;
  compare?: CompareFields;
  footer?: {
    reading: string;
    sources?: SourceRef[];
    careers?: boolean;
  };
  /** 缺省视为原 7 家图谱。新增行业时填写行业 id，例如 wig。 */
  atlas_group?: string;
  chain?: {
    industry_id: string;
    position: string;
    stages: string[];
    cluster?: string;
    legal_entity?: string;
    legal_note?: string;
  };
}

export const COMPANY_SLUGS = [
  "huawei",
  "kuoni-tumlare",
  "ricoh",
  "airbnb",
  "karla-otto",
  "wiley",
  "dnv",
] as const;

export type CompanySlug = (typeof COMPANY_SLUGS)[number];

const REQUIRED: (keyof Company)[] = [
  "id",
  "name_zh",
  "name_en",
  "nav_label",
  "nav_sub",
  "sort",
  "org_tree",
  "financials",
  "headcount",
  "compensation",
  "work_intensity",
  "careers_url",
];

export function assertCompany(data: unknown, file: string): Company {
  if (!data || typeof data !== "object") {
    throw new Error(`${file}: company JSON must be an object`);
  }
  const rec = data as Record<string, unknown>;
  for (const key of REQUIRED) {
    if (rec[key] == null) throw new Error(`${file}: missing required field ${key}`);
  }
  const tree = rec.org_tree as OrgNode;
  if (!tree.id || !tree.name) throw new Error(`${file}: org_tree needs id and name`);
  return data as Company;
}
