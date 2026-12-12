"use client";

/* eslint-disable react-hooks/immutability -- Three.js se pilote par mutation : uniforms, géométries et
   matériaux sont modifiés image par image dans useFrame, hors du cycle de rendu React. C'est le modèle
   de React Three Fiber, pas un état React. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { DIASPORA_CITIES } from "../diaspora-cities";
import { LAND_POINTS } from "./land-points";

/**
 * Le globe de l'accueil : les terres en points, l'Afrique plus présente, la RDC en or, et des
 * fils d'or qui partent des villes de la diaspora pour se poser à Kinshasa — la traînée de
 * l'avion du logo, rendue à l'échelle du monde.
 *
 * Chargé à part (dynamic import) : ni Three.js ni ce fichier ne pèsent sur le premier affichage.
 */

export type GlobePalette = {
  land: string;
  africa: string;
  gold: string;
  sphere: string;
  rim: string;
};

const KINSHASA: [number, number] = [-4.32, 15.31];
const CITIES = DIASPORA_CITIES.map((city) => [city.lat, city.lon] as const);

const D2R = Math.PI / 180;
const ARC_SEGMENTS = 72;

function toVector(lat: number, lon: number, radius = 1) {
  const phi = (90 - lat) * D2R;
  const theta = (lon + 180) * D2R;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

const pointsVertex = /* glsl */ `
  attribute float kind;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vKind;
  varying float vFacing;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    // Orientation vers la caméra, en espace monde : 1 face à nous, négative de l'autre côté.
    vec3 worldNormal = normalize(mat3(modelMatrix) * position);
    vFacing = dot(worldNormal, normalize(cameraPosition));
    vKind = kind;
    float scale = kind > 1.5 ? 1.7 : (kind > 0.5 ? 1.15 : 1.0);
    gl_PointSize = uSize * uPixelRatio * scale / -mv.z;
  }
`;

const pointsFragment = /* glsl */ `
  uniform vec3 uLand;
  uniform vec3 uAfrica;
  uniform vec3 uGold;
  uniform float uReveal;
  varying float vKind;
  varying float vFacing;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = 1.0 - smoothstep(0.38, 0.5, d);
    vec3 color = vKind > 1.5 ? uGold : (vKind > 0.5 ? uAfrica : uLand);
    float base = vKind > 1.5 ? 1.0 : (vKind > 0.5 ? 0.9 : 0.5);
    float facing = smoothstep(-0.15, 0.55, vFacing);
    gl_FragColor = vec4(color, disc * base * facing * uReveal);
    if (gl_FragColor.a < 0.01) discard;
  }
`;

const rimVertex = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Un liseré de lumière sur le bord de la sphère : de la matière, pas un dégradé de décor.
const rimFragment = /* glsl */ `
  uniform vec3 uRim;
  uniform float uReveal;
  varying vec3 vNormal;
  void main() {
    float fresnel = pow(1.0 - abs(vNormal.z), 3.0);
    gl_FragColor = vec4(uRim, fresnel * 0.55 * uReveal);
  }
`;

/**
 * Progression du fondu d'entrée (1,6 s), mesurée à l'horloge murale : l'horloge du moteur
 * n'avance pas tant que l'onglet n'a pas peint, et le fondu resterait bloqué à zéro.
 */
function revealSince(mountedAt: number): number {
  return mountedAt ? Math.min((performance.now() - mountedAt) / 1600, 1) : 0;
}

function LandPoints({ palette, animate }: { palette: GlobePalette; animate: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const count = LAND_POINTS.length / 3;
    const positions = new Float32Array(count * 3);
    const kinds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const v = toVector(LAND_POINTS[i * 3] / 10, LAND_POINTS[i * 3 + 1] / 10, 1.001);
      positions.set([v.x, v.y, v.z], i * 3);
      kinds[i] = LAND_POINTS[i * 3 + 2];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("kind", new THREE.BufferAttribute(kinds, 1));
    return g;
  }, []);

  const uniforms = useMemo(
    () => ({
      uSize: { value: 26 },
      uPixelRatio: { value: 1 },
      uLand: { value: new THREE.Color() },
      uAfrica: { value: new THREE.Color() },
      uGold: { value: new THREE.Color() },
      uReveal: { value: 0 },
    }),
    [],
  );

  useEffect(() => {
    uniforms.uLand.value.set(palette.land);
    uniforms.uAfrica.value.set(palette.africa);
    uniforms.uGold.value.set(palette.gold);
  }, [palette, uniforms]);

  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);

  useFrame(({ gl, size }) => {
    const live = material.current?.uniforms;
    if (!live) return;
    // Les points suivent la taille du globe : sur un téléphone, ils se toucheraient sinon.
    live.uSize.value = Math.min(26, Math.max(13, size.height * 0.0325));
    live.uPixelRatio.value = gl.getPixelRatio();
    live.uReveal.value = animate ? revealSince(mountedAt.current) : 1;
    live.uLand.value.set(palette.land);
    live.uAfrica.value.set(palette.africa);
    live.uGold.value.set(palette.gold);
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={material}
        vertexShader={pointsVertex}
        fragmentShader={pointsFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

type Arc = { line: THREE.Line; head: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; delay: number };

function GoldenArcs({ palette, animate, focus }: { palette: GlobePalette; animate: boolean; focus: number | null }) {
  const group = useRef<THREE.Group>(null);
  const arcs = useMemo<Arc[]>(() => {
    const end = toVector(KINSHASA[0], KINSHASA[1], 1.002);
    return CITIES.map(([lat, lon], index) => {
      const start = toVector(lat, lon, 1.002);
      const lift = 1 + start.distanceTo(end) * 0.32;
      const mid = start.clone().add(end).normalize().multiplyScalar(lift);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(ARC_SEGMENTS));
      geometry.setDrawRange(0, animate ? 0 : ARC_SEGMENTS + 1);
      const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ transparent: true, opacity: 0.85 }));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 12), new THREE.MeshBasicMaterial());
      head.visible = animate;
      return { line, head, curve, delay: index * 0.55 };
    });
  }, [animate]);

  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [focus, invalidate]);

  useEffect(() => {
    for (const arc of arcs) {
      (arc.line.material as THREE.LineBasicMaterial).color.set(palette.gold);
      (arc.head.material as THREE.MeshBasicMaterial).color.set(palette.gold);
    }
  }, [arcs, palette]);

  useEffect(
    () => () => {
      for (const arc of arcs) {
        arc.line.geometry.dispose();
        (arc.line.material as THREE.Material).dispose();
        arc.head.geometry.dispose();
        (arc.head.material as THREE.Material).dispose();
      }
    },
    [arcs],
  );

  useFrame(({ clock }) => {
    // Une ville choisie : son fil reste tendu et une lueur le parcourt ; les autres s'effacent.
    if (focus !== null) {
      arcs.forEach((arc, index) => {
        const chosen = index === focus;
        arc.line.geometry.setDrawRange(0, ARC_SEGMENTS + 1);
        const material = arc.line.material as THREE.LineBasicMaterial;
        const target = chosen ? 1 : 0.1;
        material.opacity = animate ? material.opacity + (target - material.opacity) * 0.12 : target;
        arc.head.visible = chosen;
        if (chosen) arc.head.position.copy(arc.curve.getPoint(animate ? (clock.elapsedTime * 0.28) % 1 : 1));
      });
      return;
    }
    if (!animate) return;
    const cycle = 7.5;
    for (const arc of arcs) {
      const t = (clock.elapsedTime - 1.2 - arc.delay) % cycle;
      const local = t < 0 ? 0 : t;
      // Le fil se tend en 1,8 s, reste posé, puis s'efface avant de repartir.
      const grow = Math.min(local / 1.8, 1);
      const eased = 1 - Math.pow(1 - grow, 3);
      arc.line.geometry.setDrawRange(0, Math.floor(eased * ARC_SEGMENTS) + 1);
      const fade = local > cycle - 1.2 ? (cycle - local) / 1.2 : 1;
      (arc.line.material as THREE.LineBasicMaterial).opacity = 0.85 * fade * (t < 0 ? 0 : 1);
      arc.head.visible = t >= 0 && grow < 1;
      arc.head.position.copy(arc.curve.getPoint(eased));
    }
  });

  return (
    <group ref={group}>
      {arcs.map((arc, i) => (
        <group key={i}>
          <primitive object={arc.line} />
          <primitive object={arc.head} />
        </group>
      ))}
    </group>
  );
}

function KinshasaPulse({ palette, animate }: { palette: GlobePalette; animate: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const position = useMemo(() => toVector(KINSHASA[0], KINSHASA[1], 1.004), []);
  const quaternion = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), position.clone().normalize()),
    [position],
  );

  useFrame(({ clock }) => {
    if (!ring.current) return;
    const p = animate ? (clock.elapsedTime % 2.4) / 2.4 : 0.4;
    ring.current.scale.setScalar(0.6 + p * 2.2);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - p);
  });

  return (
    <group position={position} quaternion={quaternion}>
      <mesh>
        <circleGeometry args={[0.014, 24]} />
        <meshBasicMaterial color={palette.gold} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.016, 0.02, 40]} />
        <meshBasicMaterial color={palette.gold} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Globe({ palette, animate, focus }: { palette: GlobePalette; animate: boolean; focus: number | null }) {
  const group = useRef<THREE.Group>(null);
  const reveal = useRef(animate ? 0 : 1);
  const rimMaterial = useRef<THREE.ShaderMaterial>(null);
  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);
  const pointer = useRef({ x: 0, y: 0 });

  // Kinshasa face au regard, le globe légèrement incliné pour laisser voir l'Europe.
  const baseRotation = useMemo(() => {
    const k = toVector(KINSHASA[0], KINSHASA[1]);
    return Math.atan2(-k.x, k.z);
  }, []);

  const rimUniforms = useMemo(() => ({ uRim: { value: new THREE.Color() }, uReveal: { value: 0 } }), []);
  useEffect(() => {
    rimUniforms.uRim.value.set(palette.rim);
  }, [palette, rimUniforms]);

  useEffect(() => {
    if (!animate) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = event.clientX / window.innerWidth - 0.5;
      pointer.current.y = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [animate]);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const t = clock.elapsedTime;
    if (animate) reveal.current = revealSince(mountedAt.current);
    const eased = 1 - Math.pow(1 - reveal.current, 3);
    const rimLive = rimMaterial.current?.uniforms;
    if (rimLive) {
      rimLive.uReveal.value = eased;
      rimLive.uRim.value.set(palette.rim);
    }
    const drift = animate ? Math.sin(t * 0.07) * 0.32 : 0;
    const targetY = baseRotation + drift + pointer.current.x * 0.25 - (1 - eased) * 0.6;
    const targetX = 0.32 + pointer.current.y * 0.12;
    g.rotation.y += (targetY - g.rotation.y) * Math.min(delta * 2.5, 1);
    g.rotation.x += (targetX - g.rotation.x) * Math.min(delta * 2.5, 1);
    g.scale.setScalar(0.94 + eased * 0.06);
  });

  return (
    <group ref={group} rotation={[0.32, baseRotation, 0]}>
      <mesh>
        <sphereGeometry args={[0.995, 64, 64]} />
        <meshBasicMaterial color={palette.sphere} />
      </mesh>
      <mesh scale={1.012}>
        <sphereGeometry args={[1, 64, 64]} />
        <shaderMaterial
          ref={rimMaterial}
          vertexShader={rimVertex}
          fragmentShader={rimFragment}
          uniforms={rimUniforms}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>
      <LandPoints palette={palette} animate={animate} />
      <GoldenArcs palette={palette} animate={animate} focus={focus} />
      <KinshasaPulse palette={palette} animate={animate} />
    </group>
  );
}

export default function GlobeScene({
  palette,
  animate,
  focus = null,
  onDrawn,
  onLost,
}: {
  palette: GlobePalette;
  animate: boolean;
  focus?: number | null;
  onDrawn: () => void;
  onLost: () => void;
}) {
  return (
    <Canvas
      flat
      camera={{ position: [0, 0, 4.3], fov: 34 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={animate ? "always" : "demand"}
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
        // L'image fixe ne s'efface qu'une fois le globe réellement dessiné.
        requestAnimationFrame(() => requestAnimationFrame(onDrawn));
      }}
    >
      <Globe palette={palette} animate={animate} focus={focus} />
    </Canvas>
  );
}
