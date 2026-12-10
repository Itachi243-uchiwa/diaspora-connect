import type { ReactNode } from "react";

// La vraie mise en page est dans [locale]/layout.tsx. Ce fichier n'existe que parce que
// Next exige une racine pour app/not-found.tsx.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
