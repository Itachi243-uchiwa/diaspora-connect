import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Tout sauf l'API, les fichiers internes de Next et Vercel, et les fichiers statiques.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
