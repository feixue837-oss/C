export function withBase(path = ""): string {
  const base = import.meta.env.BASE_URL || "/";
  const clean = path.replace(/^\//, "");
  if (!clean) return base.endsWith("/") ? base : `${base}/`;
  return `${base.endsWith("/") ? base : `${base}/`}${clean}`;
}

export function companyHref(slug: string): string {
  return withBase(`${slug}/`);
}

export function compareHref(): string {
  return withBase("compare/");
}

export function industryHref(id: string, hash = ""): string {
  return withBase(`${id}/`) + hash;
}

export function wigHref(hash = ""): string {
  return industryHref("wig", hash);
}
