"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { apiDelete, apiPut } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { photoUrl, type Profile } from "./types";
import { goToLogin } from "./use-member-data";

const OUTPUT = 1024;
const MAX_SOURCE_BYTES = 25 * 1024 * 1024;
const MIN_SIDE = 200;
type PhotoError = "format" | "weight" | "small" | "unavailable" | "failed";

const SERVER_ERRORS: Record<string, PhotoError> = {
  PHOTO_FORMAT_UNSUPPORTED: "format",
  PHOTO_REJECTED: "format",
  PHOTO_TOO_LARGE: "weight",
  UPLOAD_TOO_LARGE: "weight",
  PHOTO_TOO_SMALL: "small",
  PHOTO_SCAN_UNAVAILABLE: "unavailable",
};

/**
 * FE-F03 — photo : choix ou glisser-déposer, recadrage carré, aperçu, suppression. Le recadrage se
 * fait ici : ce qui part est un JPEG d'environ 200 Ko, même depuis une photo de téléphone de 12 Mo.
 */
export function PhotoEditor({ profile, onChange }: { profile: Profile; onChange: (profile: Profile) => void }) {
  const t = useTranslations("Member.profile.photo");
  const input = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<ImageBitmap | null>(null);
  const [error, setError] = useState<PhotoError | null>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  async function open(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (file.size > MAX_SOURCE_BYTES) return setError("weight");
    try {
      // L'orientation enregistrée par le téléphone est appliquée ici.
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (Math.min(bitmap.width, bitmap.height) < MIN_SIDE) return setError("small");
      setSource(bitmap);
    } catch {
      setError("format");
    }
  }

  async function run(call: () => ReturnType<typeof apiDelete<Profile>>) {
    setBusy(true);
    setError(null);
    const result = await call();
    setBusy(false);
    setSource(null);
    if (result.ok) onChange(result.data);
    else if (result.error.status === 401) goToLogin();
    else setError(SERVER_ERRORS[result.error.code] ?? "failed");
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    void open(event.dataTransfer.files[0]);
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
      className={cn(
        "flex flex-wrap items-center gap-6 rounded-card border border-dashed p-5 transition-colors",
        over ? "border-gold bg-gold/10" : "border-line",
      )}
    >
      {profile.photoRevision ? (
        // eslint-disable-next-line @next/next/no-img-element -- image privée : ni optimiseur, ni cache partagé
        <img
          src={photoUrl("medium", profile.photoRevision)}
          alt={t("alt")}
          width={112}
          height={112}
          className="size-28 rounded-2xl object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-28 place-items-center rounded-2xl bg-navy-700 font-display text-3xl text-gold-soft"
        >
          {[...profile.identity.firstName][0]}
          {[...profile.identity.lastName][0]}
        </span>
      )}
      <div className="grid min-w-[160px] flex-1 gap-3">
        <p className="m-0 text-sm text-fg-soft">{t("hint")}</p>
        <div className="flex flex-wrap gap-3">
          <Button type="button" size="sm" disabled={busy} onClick={() => input.current?.click()}>
            {profile.photoRevision ? t("replace") : t("add")}
          </Button>
          {profile.photoRevision ? (
            <Button
              type="button"
              size="sm"
              variant="quiet"
              disabled={busy}
              onClick={() => void run(() => apiDelete<Profile>("/v1/members/me/photo"))}
            >
              {t("delete")}
            </Button>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="m-0 text-sm font-medium text-danger">
            {t(`errors.${error}`)}
          </p>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        data-testid="photo-input"
        onChange={(event) => {
          void open(event.target.files?.[0]);
          // Rechoisir le même fichier doit rouvrir le recadrage.
          event.target.value = "";
        }}
      />
      <Dialog open={source !== null} onClose={() => setSource(null)} title={t("cropTitle")} closeLabel={t("cancel")}>
        {source ? (
          <Cropper
            source={source}
            busy={busy}
            onSave={(blob) => {
              const form = new FormData();
              form.append("file", blob, "photo.jpg");
              void run(() => apiPut<Profile>("/v1/members/me/photo", form));
            }}
          />
        ) : null}
      </Dialog>
    </div>
  );
}

type Frame = { x: number; y: number; zoom: number };

/** Partie de l'image visible dans le carré, en pixels de la source. */
function visible(source: ImageBitmap, { x, y, zoom }: Frame) {
  const side = Math.min(source.width, source.height) / zoom;
  return {
    side,
    left: Math.min(Math.max(x - side / 2, 0), source.width - side),
    top: Math.min(Math.max(y - side / 2, 0), source.height - side),
  };
}

function Cropper({ source, busy, onSave }: { source: ImageBitmap; busy: boolean; onSave: (blob: Blob) => void }) {
  const t = useTranslations("Member.profile.photo");
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [frame, setFrame] = useState<Frame>({ x: source.width / 2, y: source.height / 2, zoom: 1 });

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const { side, left, top } = visible(source, frame);
    // Fond blanc : une image transparente devient un JPEG, sans transparence.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, OUTPUT, OUTPUT);
    context.imageSmoothingQuality = "high";
    context.drawImage(source, left, top, side, side, 0, 0, OUTPUT, OUTPUT);
  }, [source, frame]);

  /** Déplace le cadre d'une fraction de sa largeur, sans sortir de l'image. */
  function move(dx: number, dy: number) {
    setFrame((now) => {
      const { side, left, top } = visible(source, now);
      const x = Math.min(Math.max(left + dx * side, 0), source.width - side) + side / 2;
      const y = Math.min(Math.max(top + dy * side, 0), source.height - side) + side / 2;
      return { ...now, x, y };
    });
  }

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!drag.current) return;
    const width = event.currentTarget.getBoundingClientRect().width;
    move((drag.current.x - event.clientX) / width, (drag.current.y - event.clientY) / width);
    drag.current = { x: event.clientX, y: event.clientY };
  }

  function onKeyDown(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-0.05, 0],
      ArrowRight: [0.05, 0],
      ArrowUp: [0, -0.05],
      ArrowDown: [0, 0.05],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    move(...step);
  }

  return (
    <div className="grid gap-5">
      <canvas
        ref={canvas}
        width={OUTPUT}
        height={OUTPUT}
        tabIndex={0}
        role="application"
        aria-label={t("cropLabel")}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={onKeyDown}
        className="mx-auto block aspect-square w-full max-w-[320px] cursor-grab touch-none rounded-2xl focus:ring-2 focus:ring-gold focus:outline-none active:cursor-grabbing"
      />
      <label className="grid gap-2 text-sm font-semibold">
        {t("zoom")}
        <input
          type="range"
          min={1}
          max={4}
          step={0.05}
          value={frame.zoom}
          onChange={(event) => setFrame((now) => ({ ...now, zoom: Number(event.target.value) }))}
          className="accent-[var(--color-gold)]"
        />
      </label>
      <Button
        type="button"
        disabled={busy}
        onClick={() => canvas.current?.toBlob((blob) => blob && onSave(blob), "image/jpeg", 0.9)}
      >
        {busy ? t("sending") : t("save")}
      </Button>
    </div>
  );
}
