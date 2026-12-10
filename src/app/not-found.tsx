"use client";

import NextError from "next/error";

// Atteint seulement hors du proxy i18n (fichier statique introuvable, par exemple) :
// aucune langue n'est connue, d'où la page d'erreur minimale de Next.
export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body>
        <NextError statusCode={404} />
      </body>
    </html>
  );
}
