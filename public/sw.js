/*
 * FE-A07 — service worker de Diaspora Connect.
 *
 * Objectif : relire hors ligne les pages publiques déjà consultées. Rien de plus.
 *
 * Règle de sécurité, avant toute autre : AUCUNE donnée personnelle en cache. Le cache d'un
 * service worker survit à la déconnexion et se lit sur un appareil partagé (cybercafé,
 * téléphone familial). Sont donc exclus : l'espace membre, le back-office, les parcours de
 * connexion, d'inscription et de consentement, tout appel d'API, toute requête vers une autre
 * origine, et toute réponse marquée no-store ou private.
 *
 * Stratégies :
 *   - pages : réseau d'abord (le contenu reste à jour), cache en secours, puis page hors ligne ;
 *   - /_next/static, /icons, /og : cache d'abord — fichiers à empreinte, donc immuables.
 */
const VERSION = "v1";
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const MAX_PAGES = 40;

const PRIVATE_PREFIXES = [
  "/espace",
  "/admin",
  "/connexion",
  "/mot-de-passe-oublie",
  "/reinitialisation",
  "/inscription",
  "/verification-email",
  "/verification-carte",
  "/bienvenue",
  "/autorisation",
  "/api",
];

function isPrivate(pathname) {
  const path = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  return PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

function isCacheable(response) {
  if (!response || !response.ok || response.type !== "basic") return false;
  const cacheControl = response.headers.get("Cache-Control") || "";
  return !/no-store|private/i.test(cacheControl);
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(PAGES).then((cache) => cache.add(OFFLINE_URL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => ![PAGES, ASSETS].includes(key)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimPages() {
  const cache = await caches.open(PAGES);
  const keys = await cache.keys();
  const pages = keys.filter((request) => new URL(request.url).pathname !== OFFLINE_URL);
  for (const request of pages.slice(0, Math.max(0, pages.length - MAX_PAGES))) await cache.delete(request);
}

async function networkFirst(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (isCacheable(response)) {
      await cache.put(request, response.clone());
      trimPages();
    }
    return response;
  } catch {
    return (await cache.match(request)) || (await cache.match(OFFLINE_URL)) || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (isCacheable(response)) await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isPrivate(url.pathname)) {
    // Jamais mise en cache ; hors ligne, la page d'information plutôt que l'erreur du navigateur.
    if (request.mode === "navigate") {
      event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE_URL)) || Response.error()));
    }
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/og/")
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
  }
});
