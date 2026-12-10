// Pages du site vitrine (épique FE-B). Une seule liste pour l'en-tête et le menu mobile.
export const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/a-propos", key: "about" },
  { href: "/ecosysteme", key: "ecosystem" },
  { href: "/diaspora-id", key: "diasporaId" },
  { href: "/evenements", key: "events" },
  { href: "/contact", key: "contact" },
] as const;

export type NavKey = (typeof NAV_ITEMS)[number]["key"];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
