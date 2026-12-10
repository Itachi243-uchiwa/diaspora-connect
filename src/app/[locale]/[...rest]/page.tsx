import { notFound } from "next/navigation";

// Toute URL inconnue sous une langue aboutit à la page 404 traduite ([locale]/not-found.tsx).
export default function CatchAll() {
  notFound();
}
