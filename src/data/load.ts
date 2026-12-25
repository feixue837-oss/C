import { assertCompany, type Company } from "./schema";
import site from "./site.json";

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
