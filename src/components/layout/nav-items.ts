/**
 * Pages du site vitrine, dans l'ordre où l'on s'y intéresse : l'accueil, ce que l'on obtient, ce que
 * cela ouvre, ce qui se passe, puis qui nous sommes. Une seule liste pour l'en-tête, le menu mobile et
 * le pied de page ; « Contact » n'est pas dans l'en-tête, où la place va au compte.
 */
export const HEADER_ITEMS = [
  { href: "/", key: "home" },
  { href: "/diaspora-id", key: "diasporaId" },
  { href: "/ecosysteme", key: "ecosystem" },
  { href: "/evenements", key: "events" },
  { href: "/a-propos", key: "about" },
] as const;
export const SITE_ITEMS = [...HEADER_ITEMS, { href: "/contact", key: "contact" }] as const;

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
