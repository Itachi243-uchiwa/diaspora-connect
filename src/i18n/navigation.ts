import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Toujours passer par ces Link / useRouter : ils conservent la langue courante dans l'URL.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
