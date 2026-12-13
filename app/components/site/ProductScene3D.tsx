import { Canvas, useFrame } from "@react-three/fiber";
import { Component, type ReactNode, type RefObject, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { useT } from "@/lib/i18n";

type Species = "sesame" | "niger" | "lentil" | "chickpea" | "spice" | "coffee" | "generic";

type Ctl = {
  x: number;
  y: number;
  vy: number;
  zoom: number;
  auto: boolean;
  dragging: boolean;
  last: { x: number; y: number } | null;
  goal: { x: number; y: number } | null;
};

const PALETTE: Record<Species, { seed: string; size: [number, number, number]; count: number }> = {
  sesame: { seed: "#ece0c0", size: [0.15, 0.09, 0.07], count: 340 },
  niger: { seed: "#24211d", size: [0.1, 0.07, 0.06], count: 420 },
  lentil: { seed: "#d9733f", size: [0.16, 0.1, 0.16], count: 300 },
  chickpea: { seed: "#c99a5b", size: [0.2, 0.17, 0.17], count: 240 },
  spice: { seed: "#8c2e1b", size: [0.12, 0.1, 0.1], count: 320 },
  coffee: { seed: "#7f966e", size: [0.22, 0.13, 0.16], count: 240 },
  generic: { seed: "#b89968", size: [0.14, 0.12, 0.12], count: 280 },
};

// Capitalized aliases keep the dev-only Agent Native provenance plugin from adding DOM data attributes to R3F intrinsics.
const Group = "group";
const Mesh = "mesh";
const InstancedMesh = "instancedMesh";
const SphereGeometry = "sphereGeometry";
const CircleGeometry = "circleGeometry";
const MeshStandardMaterial = "meshStandardMaterial";
const AmbientLight = "ambientLight";
const DirectionalLight = "directionalLight";
const HemisphereLight = "hemisphereLight";
const PointLight = "pointLight";

const CYCLE = 14;

const win = (t: number, start: number, dur: number) => Math.min(1, Math.max(0, (t - start) / dur));
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function speciesOf(name: string): Species {
  const n = name.toLowerCase();
  if (n.includes("niger")) return "niger";
  if (n.includes("sesame")) return "sesame";
  if (n.includes("lentil")) return "lentil";
  if (n.includes("chickpea")) return "chickpea";
  if (n.includes("coffee")) return "coffee";
  if (n.includes("spice") || n.includes("blend") || n.includes("cumin") || n.includes("ginger")) return "spice";
  return "generic";
}

function Seeds({ species }: { species: Species }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const { seed, size, count } = PALETTE[species];
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, () => {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 2.1;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const top = 0.25 + Math.max(0, 1 - (r / 2.3) ** 2) * 1.1 + Math.random() * 0.12;
        return {
          from: new THREE.Vector3(x * 1.4, 5 + Math.random() * 2.5, z * 1.4),
          to: new THREE.Vector3(x, top, z),
          delay: Math.random() * 1.6,
          spin: new THREE.Vector3(Math.random() * 7, Math.random() * 7, Math.random() * 7),
          scale: 0.85 + Math.random() * 0.3,
          tint: Math.random() - 0.5,
        };
      }),
    [count],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const base = new THREE.Color(seed);
    seeds.forEach((s, i) => m.setColorAt(i, base.clone().offsetHSL(0, 0, s.tint * 0.08)));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [seeds, seed]);

  useFrame((state) => {
    const m = mesh.current;
    if (!m) return;
    const t = state.clock.elapsedTime % CYCLE;
    const shrink = 1 - easeOut(win(t, 12.4, 1.4));
    seeds.forEach((s, i) => {
      const u = win(t, s.delay, 1.4);
      pos.lerpVectors(s.from, s.to, u * u);
      dummy.position.copy(pos);
      dummy.rotation.set(s.spin.x * (1 - u), s.spin.y * (1 - u), s.spin.z * (1 - u));
      dummy.scale.set(size[0] * s.scale * shrink, size[1] * s.scale * shrink, size[2] * s.scale * shrink);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <InstancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <SphereGeometry args={[1, 14, 10]} />
      <MeshStandardMaterial roughness={0.5} />
    </InstancedMesh>
  );
}

function netelaTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (!g) return new THREE.Texture();
  g.fillStyle = "#f4efe4";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#b5462c";
  g.fillRect(0, 0, 256, 34);
  g.fillRect(0, 222, 256, 34);
  g.fillStyle = "#d6a64a";
  g.fillRect(0, 40, 256, 6);
  g.fillRect(0, 210, 256, 6);
  g.fillStyle = "#1f5f4a";
  g.fillRect(0, 52, 256, 4);
  g.fillRect(0, 200, 256, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Fabric() {
  const geo = useMemo(() => new THREE.PlaneGeometry(4.6, 5.2, 48, 48), []);
  const tex = useMemo(() => netelaTexture(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setZ(i, Math.sin(pos.getX(i) * 1.4 + t * 1.1) * 0.22 + Math.sin(pos.getY(i) * 1.8 + t * 0.8) * 0.12);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <Mesh geometry={geo} position={[0, 2.6, 0]}>
      <MeshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} />
    </Mesh>
  );
}

function Scene({ ctl, species }: { ctl: RefObject<Ctl>; species: Species }) {
  const group = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    const c = ctl.current;
    const g = group.current;
    if (!g) return;
    if (!c.dragging) {
      if (c.goal) {
        const dy = wrap(c.goal.y - c.y);
        const dx = c.goal.x - c.x;
        c.y += dy * 0.1;
        c.x += dx * 0.1;
        if (Math.abs(dy) < 0.002 && Math.abs(dx) < 0.002) c.goal = null;
      } else if (c.auto) {
        c.y += dt * 0.35;
      } else {
        c.y += c.vy;
        c.vy *= 0.92;
      }
    }
    g.rotation.set(c.x, c.y, 0, "YXZ");
    g.scale.setScalar(c.zoom);
  });

  return (
    <>
      <AmbientLight intensity={0.6} />
      <DirectionalLight position={[4, 8, 5]} intensity={1.2} />
      <HemisphereLight args={["#d9e6cf", "#1a1410", 0.6]} />
      <PointLight position={[-4, 3, 4]} intensity={0.6} color="#e8a25a" />
      <Group ref={group}>
        <Mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <CircleGeometry args={[4, 64]} />
          <MeshStandardMaterial color="#15191a" roughness={0.9} />
        </Mesh>
        <Seeds species={species} />
      </Group>
    </>
  );
}

const DRESS_BODY = [
  new THREE.Vector2(1.25, 0),
  new THREE.Vector2(1.2, 0.3),
  new THREE.Vector2(1.0, 1.0),
  new THREE.Vector2(0.78, 1.9),
  new THREE.Vector2(0.7, 2.4),
  new THREE.Vector2(0.78, 2.9),
  new THREE.Vector2(0.7, 3.4),
  new THREE.Vector2(0.6, 3.7),
  new THREE.Vector2(0.45, 3.95),
  new THREE.Vector2(0.3, 4.1),
];

const JEBENA_PROFILE = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(0.9, 0.02),
  new THREE.Vector2(1.15, 0.7),
  new THREE.Vector2(1.1, 1.4),
  new THREE.Vector2(0.7, 1.9),
  new THREE.Vector2(0.42, 2.2),
  new THREE.Vector2(0.4, 2.4),
  new THREE.Vector2(0.2, 2.85),
  new THREE.Vector2(0, 3.25),
];

const CLAY = "#9b5a2f";

function tubeOf(points: THREE.Vector3[], radius: number) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, radius, 12, false);
}

function Dress() {
  const sway = useRef<THREE.Group>(null);
  const body = useMemo(() => new THREE.LatheGeometry(DRESS_BODY, 64), []);
  const hem = useMemo(() => new THREE.LatheGeometry([new THREE.Vector2(1.3, 0), new THREE.Vector2(1.26, 0.26)], 64), []);
  const yoke = useMemo(() => new THREE.LatheGeometry([new THREE.Vector2(0.73, 3.4), new THREE.Vector2(0.62, 3.72)], 64), []);

  useFrame((state) => {
    const g = sway.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.rotation.z = Math.sin(t * 0.9) * 0.025;
    const breath = 1 + Math.sin(t * 1.3) * 0.015;
    g.scale.set(breath, 1, breath);
  });

  return (
    <Group ref={sway}>
      <Mesh geometry={body}>
        <MeshStandardMaterial color="#f1ecdf" roughness={0.85} side={THREE.DoubleSide} />
      </Mesh>
      <Mesh geometry={hem}>
        <MeshStandardMaterial color="#b5462c" roughness={0.8} side={THREE.DoubleSide} />
      </Mesh>
      <Mesh geometry={yoke}>
        <MeshStandardMaterial color="#1f5f4a" roughness={0.8} side={THREE.DoubleSide} />
      </Mesh>
    </Group>
  );
}

function Jebena() {
  const bob = useRef<THREE.Group>(null);
  useFrame((state) => {
    const g = bob.current;
    if (!g) return;
    g.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.06;
    g.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.12;
  });
  const body = useMemo(() => new THREE.LatheGeometry(JEBENA_PROFILE, 64), []);
  const spout = useMemo(
    () => tubeOf([new THREE.Vector3(0.95, 0.9, 0), new THREE.Vector3(1.5, 1.1, 0), new THREE.Vector3(1.85, 1.7, 0), new THREE.Vector3(2.05, 2.2, 0)], 0.11),
    [],
  );
  const handle = useMemo(
    () => tubeOf([new THREE.Vector3(-0.38, 2.3, 0), new THREE.Vector3(-1.2, 2.25, 0), new THREE.Vector3(-1.35, 1.5, 0), new THREE.Vector3(-1.0, 0.9, 0)], 0.08),
    [],
  );
  return (
    <Group ref={bob}>
      <Mesh geometry={body}>
        <MeshStandardMaterial color={CLAY} roughness={0.85} side={THREE.DoubleSide} />
      </Mesh>
      <Mesh geometry={spout}>
        <MeshStandardMaterial color={CLAY} roughness={0.85} />
      </Mesh>
      <Mesh geometry={handle}>
        <MeshStandardMaterial color={CLAY} roughness={0.85} />
      </Mesh>
    </Group>
  );
}

class ViewerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full items-center justify-center p-8 text-center text-sage">
          3D preview is unavailable in this browser. Product details are listed below.
        </div>
      );
    }
    return this.props.children;
  }
}

export function ProductScene3D({ name }: { name: string }) {
  const { t } = useT();
  const species = speciesOf(name);
  const ctl = useRef<Ctl>({ x: -0.12, y: -0.5, vy: 0, zoom: 1, auto: true, dragging: false, last: null, goal: null });
  const [auto, setAuto] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ctl.current.auto = false;
      setAuto(false);
    }
  }, []);

  const setAutoMode = (on: boolean) => {
    ctl.current.auto = on;
    setAuto(on);
  };

  const goTo = (x: number, y: number) => {
    setAutoMode(false);
    ctl.current.goal = { x, y: ctl.current.y + wrap(y - ctl.current.y) };
  };

  const zoom = (delta: number) => {
    ctl.current.zoom = Math.min(1.6, Math.max(0.7, ctl.current.zoom + delta));
  };

  return (
    <div>
      <div
        className="relative h-[420px] touch-pan-y select-none overflow-hidden rounded-md border border-line bg-obsidian cursor-grab active:cursor-grabbing md:h-[560px]"
        onPointerDown={(e) => {
          const c = ctl.current;
          c.dragging = true;
          c.last = { x: e.clientX, y: e.clientY };
          c.goal = null;
          c.vy = 0;
          setAutoMode(false);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const c = ctl.current;
          if (!c.dragging || !c.last) return;
          const dx = e.clientX - c.last.x;
          const dy = e.clientY - c.last.y;
          c.last = { x: e.clientX, y: e.clientY };
          c.vy = dx * 0.008;
          c.y += dx * 0.008;
          c.x = Math.max(-0.6, Math.min(0.6, c.x + dy * 0.004));
        }}
        onPointerUp={() => {
          ctl.current.dragging = false;
          ctl.current.last = null;
        }}
        onPointerCancel={() => {
          ctl.current.dragging = false;
          ctl.current.last = null;
        }}
      >
        {ready ? (
          <ViewerBoundary>
            <Canvas
              camera={{ position: [0, 1.5, 10.5], fov: 34 }}
              dpr={[1, 2]}
              onCreated={({ camera }) => camera.lookAt(0, 1.5, 0)}
            >
              <Scene ctl={ctl} species={species} />
            </Canvas>
          </ViewerBoundary>
        ) : null}
      </div>
      <div className="mt-3 grid grid-cols-6 gap-2">
        <button type="button" aria-label="Zoom out" onClick={() => zoom(-0.15)} className="min-h-11 rounded-md border border-line text-lg hover:border-copper">−</button>
        <button type="button" aria-label="Zoom in" onClick={() => zoom(0.15)} className="min-h-11 rounded-md border border-line text-lg hover:border-copper">+</button>
        <button type="button" onClick={() => goTo(-0.12, 0)} className="meta min-h-11 rounded-md border border-line hover:border-copper">{t("view.front")}</button>
        <button type="button" onClick={() => goTo(-0.12, Math.PI / 2)} className="meta min-h-11 rounded-md border border-line hover:border-copper">{t("view.side")}</button>
        <button type="button" onClick={() => goTo(1.2, ctl.current.y)} className="meta min-h-11 rounded-md border border-line hover:border-copper">Top</button>
        <button type="button" onClick={() => setAutoMode(!auto)} aria-pressed={auto} className={`meta min-h-11 rounded-md border ${auto ? "border-copper text-copper" : "border-line"}`}>Auto</button>
      </div>
      <p className="meta mt-3 normal-case tracking-normal">{t("view.drag")}. {t("view.note")}</p>
    </div>
  );
}
