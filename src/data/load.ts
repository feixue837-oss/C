import { assertCompany, type Company } from "./schema";
import site from "./site.json";
import wig from "./industries/wig.json";

const modules = import.meta.glob<{ default: unknown }>("./companies/*.json", { eager: true });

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

export function loadWigIndustry() {
  return wig;
}
