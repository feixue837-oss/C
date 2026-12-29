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

export function wigHref(hash = ""): string {
  return withBase("wig/") + hash;
}
