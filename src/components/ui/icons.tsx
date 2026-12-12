import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Pictogrammes de l'espace membre, au trait, sur une grille de 24. Les clés sont les codes du back-end
 * (options du questionnaire, éléments de complétude) : une option ajoutée depuis l'administration et
 * inconnue ici prend le losange.
 */
const P = {
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20c.9-3.7 3.9-5.5 7.5-5.5s6.6 1.8 7.5 5.5",
  cap: "M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5ZM6.5 11.6V16c1.4 1.5 3.3 2.3 5.5 2.3s4.1-.8 5.5-2.3v-4.4M21.5 9.5V15",
  case: "M3.5 8h17v11.5h-17zM8.5 8V5.8c0-.7.6-1.3 1.3-1.3h4.4c.7 0 1.3.6 1.3 1.3V8M3.5 13h17M12 12v2",
  rocket:
    "M9 15c-1-5 2-10 9.5-11.5C18.5 11 14 15 9 15ZM9 15l-2.5-2.5H4l2.5-4h4M9 15l2.5 2.5V20l4-2.5v-4M14 8.5h.01M6.5 17.5 4 20",
  chart: "M3.5 20h17M6.5 16.5l4-5 3.5 3L20 7M15.5 7H20v4.5",
  institution: "M3.5 9 12 4l8.5 5M4.5 9h15M6.5 9v8M10.2 9v8M13.8 9v8M17.5 9v8M4 20h16M5 17h14",
  home: "M3.5 11.5 12 4.5l8.5 7M5.5 10v9.5h13V10M10 19.5v-5h4v5",
  bag: "M5 8.5h14l1 11H4l1-11ZM8.5 8.5V8a3.5 3.5 0 0 1 7 0v.5",
  shop: "M4 10 5.5 4.5h13L20 10M4 10h16M4 10c0 2 3 2 4 0 1 2 3 2 4 0 1 2 3 2 4 0 1 2 4 2 4 0M5.5 12v7.5h13V12M10 19.5V15h4v4.5",
  people:
    "M9 11.5a3.2 3.2 0 1 0 0-6.5 3.2 3.2 0 0 0 0 6.5ZM3 19c.5-3 2.8-4.8 6-4.8s5.5 1.8 6 4.8M15.5 5.3a3.2 3.2 0 0 1 0 6M17.5 14.6c1.9.6 3.2 2.2 3.5 4.4",
  bulb: "M12 3.5a6 6 0 0 0-3.5 10.9V17h7v-2.6A6 6 0 0 0 12 3.5ZM9.5 20h5M12 13.5V10",
  money: "M3 7h18v10.5H3zM12 14.7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 10v.01M18 14.5v.01",
  leaf: "M5 19c0-9 5-14 15-14 0 10-5 14.5-13 13M5 19c2-5 5-7.5 9-9.5",
  pot: "M8 4.5h8M9 4.5c0 2-4 3.5-4 8 0 4 3 7 7 7s7-3 7-7c0-4.5-4-6-4-8M5.3 11h13.4M5.5 14.5h13",
  bank: "M12 4v16M16.5 8c0-1.8-2-2.8-4.5-2.8S7.5 6.2 7.5 8.2c0 4.2 9 2.4 9 6.8 0 2-2 3-4.5 3s-4.5-1-4.5-3",
  crane: "M6 20V4l12 3.5M6 7.5h12V12M4 20h6M6 4 3.5 7.5H6M16.5 12h3v3h-3z",
  chat: "M4 5h16v11h-9l-4 3.5V16H4zM8 9h8M8 12h5",
  music: "M9 17.5V6l10-2v11.5M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",
  scales: "M12 4v16M7 20h10M5 7h14M5 7l-2.5 6.5h5L5 7ZM19 7l-2.5 6.5h5L19 7Z",
  bolt: "M13 3 5.5 13.5H11L10 21l8-11h-5.5L13 3Z",
  globe: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17",
  building: "M5 20V4h9v16M14 9h5v11M3 20h18M8 8h3M8 12h3M8 16h3M16.5 13v.01M16.5 16.5v.01",
  factory: "M3.5 20V10l5.5 3.5V10l5.5 3.5V4.5h4L20.5 20zM7.5 17v.01M11.5 17v.01M15.5 17v.01",
  gem: "M7 4.5h10l4 5.5-9 10L3 10l4-5.5ZM3 10h18M9 10l3 10 3-10-2-5.5h-2L9 10Z",
  code: "M3.5 5h17v11h-17zM9 20h6M12 16v4M10 8.5 8 10.5l2 2M14 8.5l2 2-2 2",
  hands:
    "M12 10.5 9 7.7A2.5 2.5 0 0 1 12 4a2.5 2.5 0 0 1 3 3.7l-3 2.8ZM3 13h3l4 2h3.5M6 19l3 1.5 9-3.5 2.5-3.5c-1-1-2-.8-3 0L14 15.5",
  flask: "M9.5 4h5M10.5 4v6L5 18.5c-.5 1 .1 2 1.2 2h11.6c1.1 0 1.7-1 1.2-2L13.5 10V4M7.5 15h9",
  health: "M12 20 4.8 12.8A4.5 4.5 0 0 1 12 7.5a4.5 4.5 0 0 1 7.2 5.3L12 20ZM12 10.5v5M9.5 13h5",
  ball: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4L12 8ZM12 8V3.5M15.8 10.8l4.4-1.4M14.3 15.2l2.7 3.7M9.7 15.2 7 18.9M8.2 10.8 3.8 9.4",
  antenna:
    "M12 12v8.5M9 20.5h6M12 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM8.5 14.5a5 5 0 0 1 0-7M15.5 7.5a5 5 0 0 1 0 7M6 17a8.5 8.5 0 0 1 0-12M18 5a8.5 8.5 0 0 1 0 12",
  sun: "M12 9a4 4 0 0 1 4 4H8a4 4 0 0 1 4-4ZM12 3.5V6M5 6.5 6.8 8.3M19 6.5l-1.8 1.8M3 13h2.5M18.5 13H21M3.5 16.5h17M6.5 20h11",
  truck:
    "M2.5 6h11v10.5h-11zM13.5 10h4l4 3.5v3h-8M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  mail: "M3.5 5.5h17v13h-17zM3.5 6.5 12 13l8.5-6.5",
  phone: "M7.5 3h9v18h-9zM11 18h2",
  bellOff:
    "M6.5 10c0-3.5 2-5.5 5.5-5.5s5.5 2 5.5 5.5c0 5 2 6 2 6.5h-15c0-.5 2-1.5 2-6.5ZM10 19.5c.8 1 3.2 1 4 0M4 4l16 16",
  heart: "M12 20 4.8 12.8A4.5 4.5 0 0 1 12 7.5a4.5 4.5 0 0 1 7.2 5.3L12 20Z",
  calendar: "M4.5 6h15v13.5h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4M9 15h6",
  camera: "M3.5 7.5h4L9.5 5h5l2 2.5h4v11.5h-17zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  pin: "M12 21c5-5.5 7-8.5 7-11.5a7 7 0 1 0-14 0C5 12.5 7 15.5 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  pen: "M4 20l1-4.5L16 4.5l3.5 3.5-11 11L4 20ZM13.5 7l3.5 3.5",
  card: "M3 5.5h18v13H3zM6.5 13.5c.4-1.5 1.5-2.2 2.7-2.2s2.3.7 2.7 2.2M9.2 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM15 9.5h3M15 13h3",
  compass: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM15.5 8.5l-2 5-5 2 2-5 5-2Z",
  grid: "M12 3.5 16 7.5l-4 4-4-4 4-4ZM6.5 9l4 4-4 4-4-4 4-4ZM17.5 9l4 4-4 4-4-4 4-4ZM12 14.5l4 4-2.5 2.5h-3L8 18.5l4-4Z",
  check: "M5 12.5 10 17.5 19.5 7",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20.5 20.5",
  exit: "M10 4.5H4.5v15H10M14.5 8l4 4-4 4M18.5 12H9",
  diamond: "M12 4l8 8-8 8-8-8 8-8Z",
} as const;

export type IconName = keyof typeof P;

const BY_CODE: Record<string, IconName> = {
  // Profil
  STUDENT: "cap",
  PROFESSIONAL: "case",
  ENTREPRENEUR: "rocket",
  INVESTOR: "chart",
  INSTITUTION: "institution",
  OTHER: "person",
  // Objectifs
  FIND_JOB: "case",
  START_BUSINESS: "rocket",
  INVEST: "chart",
  FIND_HOUSING: "home",
  BUY_SELL: "bag",
  TRAIN: "cap",
  MEET: "people",
  SUPPORT_PROJECT: "bulb",
  TRANSFER_MONEY: "money",
  // Secteurs
  ADMINISTRATION: "institution",
  AGRICULTURE: "leaf",
  ARTISANAT: "pot",
  FINANCE: "bank",
  BTP: "crane",
  COMMERCE: "shop",
  CONSEIL: "chat",
  CULTURE: "music",
  JURIDIQUE: "scales",
  EDUCATION: "cap",
  ENERGIE: "bolt",
  ENVIRONNEMENT: "globe",
  IMMOBILIER: "building",
  INDUSTRIE: "factory",
  MINES: "gem",
  NUMERIQUE: "code",
  ONG: "hands",
  RECHERCHE: "flask",
  SANTE: "health",
  SPORT: "ball",
  TELECOM: "antenna",
  TOURISME: "sun",
  TRANSPORT: "truck",
  // Services
  TALENT: "person",
  BUSINESS: "case",
  MARKETPLACE: "shop",
  HOUSING: "home",
  PROJECTS: "bulb",
  TRAINING: "cap",
  EVENTS: "calendar",
  NETWORK: "people",
  SUNGA: "heart",
  // Échéance
  NOW: "bolt",
  SIX_MONTHS: "calendar",
  ONE_TWO_YEARS: "leaf",
  EXPLORING: "compass",
  // Alertes
  EMAIL: "mail",
  SMS: "phone",
  NO: "bellOff",
  // Complétude
  ACCOUNT: "mail",
  RESIDENCE: "pin",
  PHOTO: "camera",
  MOTIVATIONS: "compass",
  SECTOR: "case",
  HEADLINE: "card",
  BIO: "pen",
  CITY: "building",
  LANGUAGES: "chat",
  PHONE: "phone",
};

export const iconFor = (code: string): IconName => BY_CODE[code] ?? "diamond";

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-6 shrink-0", className)}
    >
      <path d={P[name]} />
    </svg>
  );
}

/** Le losange des velours du Kasaï, support de tous les pictogrammes de l'espace membre. */
export function Losange({
  children,
  active = false,
  className,
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={cn("relative grid size-12 shrink-0 place-items-center", className)}>
      <span
        className={cn(
          "absolute inset-[14%] rounded-[22%] transition-[background-color,rotate] duration-500 ease-luxe",
          active ? "rotate-[135deg] bg-gold" : "rotate-45 bg-gold/15 group-hover:bg-gold/30",
        )}
      />
      <span className={cn("relative transition-colors duration-300", active ? "text-navy-950" : "text-accent")}>
        {children}
      </span>
    </span>
  );
}
