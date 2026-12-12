export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nsue-egypt.org"
).replace(/\/+$/, "");

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}
