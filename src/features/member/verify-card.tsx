"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { apiPost } from "@/lib/api/client";
import { cn } from "@/lib/cn";

type Verification = {
  status: "VALID" | "EXPIRED" | "REVOKED" | "UNKNOWN";
  firstName?: string;
  lastInitial?: string;
};

/**
 * FE-G01 — résultat de la lecture d'un QR, en gros, lisible dehors. Le jeton est dans le fragment de
 * l'adresse : le navigateur ne l'envoie pas au serveur qui sert cette page.
 */
export function VerifyCard() {
  const t = useTranslations("Member.verify");
  const [state, setState] = useState<Verification | "checking" | "limited" | "failed">("checking");

  useEffect(() => {
    const check = async () => {
      const token = window.location.hash.slice(1);
      if (!token) return setState({ status: "UNKNOWN" });
      setState("checking");
      const result = await apiPost<Verification>("/v1/card-verifications", { token });
      if (result.ok) setState(result.data);
      else if (result.error.status === 429) setState("limited");
      // Un jeton trop long ou illisible est un mauvais jeton, pas une panne.
      else if (result.error.status === 400) setState({ status: "UNKNOWN" });
      else setState("failed");
    };
    void check();
    // Une deuxième carte scannée dans le même onglet ne change que le fragment.
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  if (state === "checking") return <p role="status">{t("checking")}</p>;
  if (state === "limited" || state === "failed")
    return (
      <div role="alert">
        <p className="m-0 text-xl">{t(state)}</p>
        <Button type="button" variant="quiet" className="mt-6" onClick={() => window.location.reload()}>
          {t("retry")}
        </Button>
      </div>
    );

  const valid = state.status === "VALID";
  return (
    <div
      role="status"
      className={cn(
        "rounded-[28px] p-8 text-center text-white sm:p-12",
        valid ? "bg-success" : state.status === "EXPIRED" ? "bg-gold-deep" : "bg-danger",
      )}
    >
      <p aria-hidden="true" className="m-0 text-7xl leading-none">
        {valid ? "✓" : state.status === "EXPIRED" ? "!" : "✕"}
      </p>
      <h1 className="mt-6 mb-0 text-[clamp(2.4rem,9vw,4rem)] leading-[1.05] text-white">
        {t(`status.${state.status}.title`)}
      </h1>
      {valid ? (
        <p className="mt-6 mb-0 text-3xl font-semibold">
          {state.firstName} {state.lastInitial ? `${state.lastInitial}.` : ""}
        </p>
      ) : null}
      <p className="mx-auto mt-6 mb-0 max-w-[36ch] text-lg leading-relaxed">{t(`status.${state.status}.body`)}</p>
    </div>
  );
}
