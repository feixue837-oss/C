import { assertCompany, type Company } from "./schema";
import site from "./site.json";

const modules = import.meta.glob<{ default: unknown }>("./companies/*.json", { eager: true });
const industryModules = import.meta.glob<{ default: Industry }>("./industries/*.json", { eager: true });

export interface IndustryMeta {
  id: string;
  title: string;
  nav_label: string;
  home_title: string;
  home_blurb: string;
  companies_heading: string;
  companies_lead: string;
  preparedOn: string;
  notes: string[];
}

export interface IndustrySource {
  id: string;
  title: string;
  publisher: string;
  date: string;
  url: string;
  precision: string;
}

export interface IndustryStage {
  id: string;
  level: string;
  name: string;
  summary: string;
  items: {
    name: string;
    detail: string;
    precision: string;
    sources?: string[];
  }[];
  companyLinks?: { name: string; slug?: string }[];
}

export interface Industry {
  meta: IndustryMeta;
  sources: IndustrySource[];
  stages: IndustryStage[];
  [key: string]: unknown;
}

function fileSlug(path: string): string {
  return path.split("/").pop()!.replace(/\.json$/, "");
}

export function loadCompanies(): Company[] {
  const companies = Object.entries(modules).map(([path, mod]) => {
    const company = assertCompany(mod.default ?? mod, path);
    const slug = fileSlug(path);
    if (company.id !== slug) {
      throw new Error(`${path}: id "${company.id}" must match filename "${slug}.json"`);
    }
    return company;
  });
  companies.sort((a, b) => a.sort - b.sort);
  if (!companies.length) throw new Error("No company JSON files found under src/data/companies/");
  return companies;
}

export function loadCompany(slug: string): Company | undefined {
  return loadCompanies().find((c) => c.id === slug);
}

export function loadSite() {
  return site;
}

export function companyGroup(company: Company): string {
  return company.atlas_group || "core";
}

export function loadCoreCompanies(): Company[] {
  return loadCompanies().filter((c) => companyGroup(c) === "core");
}

export function loadGroupCompanies(group: string): Company[] {
  return loadCompanies().filter((c) => companyGroup(c) === group);
}

export function loadIndustries(): Industry[] {
  const industries = Object.entries(industryModules).map(([path, mod]) => {
    const industry = (mod.default ?? mod) as Industry;
    const slug = fileSlug(path);
    if (!industry?.meta?.id) throw new Error(`${path}: industry JSON needs meta.id`);
    if (industry.meta.id !== slug) {
      throw new Error(`${path}: meta.id "${industry.meta.id}" must match filename "${slug}.json"`);
    }
    return industry;
  });
  const order = ["wig", "food", "edu"];
  industries.sort((a, b) => {
    const ai = order.indexOf(a.meta.id);
    const bi = order.indexOf(b.meta.id);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
  return industries;
}

export function loadIndustry(id: string): Industry {
  const industry = loadIndustries().find((item) => item.meta.id === id);
  if (!industry) throw new Error(`Industry "${id}" not found under src/data/industries/`);
  return industry;
}

export function loadWigIndustry() {
  return loadIndustry("wig");
}

export function stageName(industry: Industry, id: string): string {
  return industry.stages.find((s) => s.id === id)?.name || id;
}
