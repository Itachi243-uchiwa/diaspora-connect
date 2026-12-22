import { DIASPORA_CITIES, type CityId } from "@/features/home/diaspora-cities";

/**
 * Le globe du voyage, en points et en aplats, sur un canvas 2D : terres, Afrique en jaune, RDC en
 * rouge, et des avions qui relient les villes de la diaspora à Kinshasa. Aucun dégradé, aucune
 * bibliothèque. Couleurs littérales : le globe garde celles du drapeau dans les deux thèmes.
 */
const COLORS = { ocean: "#081d48", land: "#8fb8f0", africa: "#f7d618", drc: "#ce1021", route: "#ffffff" };
const SUN = "#f7d618";

type Vector = [number, number, number];
/** Position et taille en part du canvas (r : part de la hauteur), centre en degrés. */
export type GlobeView = { x: number; y: number; r: number; lat: number; lon: number; sun?: boolean };

export const KINSHASA = { lat: -4.32, lon: 15.31 };
const RADIAN = Math.PI / 180;
export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const span = (progress: number, from: number, to: number) => clamp((progress - from) / (to - from));
export const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

const PLANE = "M13 0 6-2.4.5-11h-3l2.4 8h-5.4l-2.4-3.2h-2L-8.7 0l-1.200 6.200h2l2.400-3.200h5.400l-2.400 8h3L6 2.400z";
const STEPS = 60;

function toVector(lat: number, lon: number): Vector {
  const a = lat * RADIAN;
  const b = lon * RADIAN;
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
}

/** Arc de grand cercle, soulevé au milieu comme une trajectoire d'avion. */
function route(lat: number, lon: number): Vector[] {
  const from = toVector(lat, lon);
  const to = toVector(KINSHASA.lat, KINSHASA.lon);
  const angle = Math.acos(clamp(from[0] * to[0] + from[1] * to[1] + from[2] * to[2], -1, 1));
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = step / STEPS;
    const p = Math.sin((1 - t) * angle) / Math.sin(angle);
    const q = Math.sin(t * angle) / Math.sin(angle);
    const lift = 1 + Math.sin(Math.PI * t) * angle * 0.24;
    return [0, 1, 2].map((axis) => (from[axis] * p + to[axis] * q) * lift) as Vector;
  });
}

const ROUTES = DIASPORA_CITIES.map((city, index) => ({ id: city.id, index, path: route(city.lat, city.lon) }));

export class Globe {
  private readonly context: CanvasRenderingContext2D;
  private readonly points: { at: Vector; kind: number }[] = [];
  private readonly plane = new Path2D(PLANE);
  private readonly observer: ResizeObserver;
  private width = 0;
  private height = 0;
  private born = 0;
  private turn = 0;
  private spin = 0;
  private grabbed: number | null = null;
  private last?: [number, GlobeView, CityId?];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    land: Int16Array,
    private readonly calm: boolean,
  ) {
    this.context = canvas.getContext("2d")!;
    for (let i = 0; i < land.length; i += 3)
      this.points.push({ at: toVector(land[i] / 10, land[i + 1] / 10), kind: land[i + 2] });
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    canvas.addEventListener("pointerdown", this.grab);
    canvas.addEventListener("pointermove", this.drag);
    canvas.addEventListener("pointerup", this.release);
    canvas.addEventListener("pointercancel", this.release);
  }

  destroy() {
    this.observer.disconnect();
    this.canvas.removeEventListener("pointerdown", this.grab);
    this.canvas.removeEventListener("pointermove", this.drag);
    this.canvas.removeEventListener("pointerup", this.release);
    this.canvas.removeEventListener("pointercancel", this.release);
  }

  private grab = (event: PointerEvent) => {
    this.grabbed = event.clientX;
    this.canvas.setPointerCapture(event.pointerId);
  };
  private drag = (event: PointerEvent) => {
    if (this.grabbed === null) return;
    this.spin = (this.grabbed - event.clientX) * 0.2;
    this.turn += this.spin;
    this.grabbed = event.clientX;
  };
  private release = () => {
    this.grabbed = null;
  };

  private resize() {
    const ratio = Math.min(window.devicePixelRatio, 2);
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.canvas.width = this.width * ratio;
    this.canvas.height = this.height * ratio;
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Redimensionner efface le canvas ; immobile, personne d'autre ne le redessinerait.
    if (this.calm && this.last) this.draw(...this.last);
  }

  draw(now: number, view: GlobeView, focus?: CityId) {
    this.last = [now, view, focus];
    const { context: c, width, height, calm } = this;
    if (!width) return;
    this.born ||= now;
    if (this.grabbed === null) {
      this.spin *= 0.94;
      this.turn += this.spin * 0.3;
    }
    const age = calm ? 9 : (now - this.born) / 1000;
    const radius = view.r * height;
    const x = view.x * width;
    const y = view.y * height;
    const lat = view.lat * RADIAN;
    const lon = (view.lon + this.turn) * RADIAN;
    const [sinLon, cosLon, sinLat, cosLat] = [Math.sin(lon), Math.cos(lon), Math.sin(lat), Math.cos(lat)];
    const project = ([px, py, pz]: Vector): Vector => {
      const depth = px * sinLon + pz * cosLon;
      return [
        x + (px * cosLon - pz * sinLon) * radius,
        y - (py * cosLat - depth * sinLat) * radius,
        py * sinLat + depth * cosLat,
      ];
    };
    const visible = (p: Vector) => p[2] > 0 || Math.hypot(p[0] - x, p[1] - y) > radius;
    const disc = (cx: number, cy: number, r: number) => {
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();
    };

    c.clearRect(0, 0, width, height);
    if (view.sun) {
      const rise = calm ? 1 : ease(clamp(age / 1.6));
      c.fillStyle = SUN;
      disc(x + radius * 0.62, y - radius * mix(0.1, 0.6, rise), radius * 0.68);
    }
    c.fillStyle = COLORS.ocean;
    disc(x, y, radius);

    const size = radius * 0.0088;
    for (const { at, kind } of this.points) {
      const p = project(at);
      if (p[2] < 0.03 || p[0] < -20 || p[0] > width + 20 || p[1] < -20 || p[1] > height + 20) continue;
      // Les terres apparaissent du centre vers le bord, une fois.
      const shown = clamp(age * 1.6 - (1 - p[2]) * 1.4);
      if (shown === 0) continue;
      const beat = kind === 2 && !calm ? 1 + 0.14 * Math.sin(now / 420 + at[1] * 60) : 1;
      c.fillStyle = kind === 2 ? COLORS.drc : kind === 1 ? COLORS.africa : COLORS.land;
      disc(p[0], p[1], size * (kind === 2 ? 1.55 : kind === 1 ? 1.12 : 0.85) * (0.4 + 0.6 * p[2]) * shown * beat);
    }

    c.lineCap = "round";
    for (const { id, index, path } of ROUTES) {
      const chosen = focus === id;
      const muted = focus !== undefined && !chosen;
      const points = path.map(project);
      const drawn = Math.floor(ease(span(age, 0.8 + index * 0.15, 2.3 + index * 0.15)) * STEPS);
      c.globalAlpha = muted ? 0.28 : 1;
      c.strokeStyle = COLORS.route;
      c.lineWidth = Math.max(1.4, radius * (chosen ? 0.011 : 0.0048));
      c.beginPath();
      let down = false;
      for (let i = 0; i <= drawn; i++) {
        const seen = visible(points[i]);
        if (seen && down) c.lineTo(points[i][0], points[i][1]);
        else if (seen) c.moveTo(points[i][0], points[i][1]);
        down = seen;
      }
      c.stroke();
      c.fillStyle = COLORS.route;
      if (points[0][2] > 0) disc(points[0][0], points[0][1], Math.max(2.4, radius * 0.011));
      if (drawn < STEPS || muted) continue;
      const step = calm ? STEPS * 0.55 : ((now / 3800 + index * 0.37) % 1) * (STEPS - 1);
      const from = points[Math.floor(step)];
      const to = points[Math.floor(step) + 1];
      if (!visible(from)) continue;
      const scale = Math.max(0.75, Math.min(radius / 330, 3.4)) * (chosen ? 1.4 : 1);
      c.save();
      c.translate(mix(from[0], to[0], step % 1), mix(from[1], to[1], step % 1));
      c.rotate(Math.atan2(to[1] - from[1], to[0] - from[0]));
      c.scale(scale, scale);
      c.fill(this.plane);
      c.restore();
    }
    c.globalAlpha = 1;

    const home = project(toVector(KINSHASA.lat, KINSHASA.lon));
    if (home[2] > 0) {
      const t = calm ? 0.5 : (now / 1700) % 1;
      c.strokeStyle = COLORS.route;
      c.lineWidth = Math.max(1.5, radius * 0.007 * (1 - t));
      c.beginPath();
      c.arc(home[0], home[1], radius * 0.09 * t, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = COLORS.route;
      disc(home[0], home[1], Math.max(3, radius * 0.015));
    }
  }
}
