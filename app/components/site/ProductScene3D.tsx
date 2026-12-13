import { Canvas, useFrame } from "@react-three/fiber";
import { Component, type ReactNode, type RefObject, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { useT } from "@/lib/i18n";

type Species = "ginger" | "coffee-washed" | "coffee-natural" | "sesame" | "niger" | "cumin" | "spice";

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

// Capitalized aliases keep the dev-only Agent Native provenance plugin from adding DOM data attributes to R3F intrinsics.
const Group = "group";
const Mesh = "mesh";
const MeshStandardMaterial = "meshStandardMaterial";
const AmbientLight = "ambientLight";
const DirectionalLight = "directionalLight";
const HemisphereLight = "hemisphereLight";
const PointLight = "pointLight";

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function speciesOf(name: string): Species {
  const n = name.toLowerCase();
  if (n.includes("ginger")) return "ginger";
  if (n.includes("coffee")) return n.includes("unwashed") || n.includes("natural") ? "coffee-natural" : "coffee-washed";
  if (n.includes("cumin")) return "cumin";
  if (n.includes("niger")) return "niger";
  if (n.includes("sesame")) return "sesame";
  return "spice";
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvasTexture(
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  srgb = true,
  repeat = false,
  size = 512,
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.anisotropy = 4;
  return tex;
}

function makeGrainBump(seed: number, strength = 28): THREE.CanvasTexture {
  return makeCanvasTexture(
    (g, s) => {
      const rand = mulberry32(seed);
      g.fillStyle = "#808080";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 2400; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const r = 0.8 + rand() * 2.8;
        const v = Math.round(128 + (rand() - 0.5) * strength * 2);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    },
    false,
    true,
  );
}

/**
 * Builds a watertight, solid curved mesh with sealed end caps.
 * Material group 0 = outer skin; group 1 = solid start cap (u=0); group 2 = solid end cap (u=1).
 */
function createSolidCurveGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  radialSegments: number,
  radiusAt: (u: number, angle: number) => { rx: number; ry: number },
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const bodyIndices: number[] = [];
  const startCapIndices: number[] = [];
  const endCapIndices: number[] = [];

  const p = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();

  // Rings along the curve
  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, p);
    normal.copy(frames.normals[i]!);
    binormal.copy(frames.binormals[i]!);

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const angle = v * Math.PI * 2;
      const { rx, ry } = radiusAt(u, angle);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      const vx = p.x + rx * cos * normal.x + ry * sin * binormal.x;
      const vy = p.y + rx * cos * normal.y + ry * sin * binormal.y;
      const vz = p.z + rx * cos * normal.z + ry * sin * binormal.z;

      positions.push(vx, vy, vz);
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      // Outward-facing CCW winding: (a->d) x (a->b) = binormal x tangent = +normal
      bodyIndices.push(a, d, b, b, d, c);
    }
  }

  // Solid start cap (u = 0) with planar radial UVs
  const startCenterIdx = positions.length / 3;
  const p0 = curve.getPointAt(0);
  positions.push(p0.x, p0.y, p0.z);
  uvs.push(0.5, 0.5);

  const startRingBase = positions.length / 3;
  for (let j = 0; j <= radialSegments; j++) {
    const v = j / radialSegments;
    const angle = v * Math.PI * 2;
    const src = j * 3;
    positions.push(positions[src]!, positions[src + 1]!, positions[src + 2]!);
    uvs.push(0.5 + 0.48 * Math.cos(angle), 0.5 + 0.48 * Math.sin(angle));
  }
  for (let j = 0; j < radialSegments; j++) {
    startCapIndices.push(startCenterIdx, startRingBase + j + 1, startRingBase + j);
  }

  // Solid end cap (u = 1) with planar radial UVs
  const endCenterIdx = positions.length / 3;
  const p1 = curve.getPointAt(1);
  positions.push(p1.x, p1.y, p1.z);
  uvs.push(0.5, 0.5);

  const endRingSrcOffset = tubularSegments * stride;
  const endRingBase = positions.length / 3;
  for (let j = 0; j <= radialSegments; j++) {
    const v = j / radialSegments;
    const angle = v * Math.PI * 2;
    const src = (endRingSrcOffset + j) * 3;
    positions.push(positions[src]!, positions[src + 1]!, positions[src + 2]!);
    uvs.push(0.5 + 0.48 * Math.cos(angle), 0.5 + 0.48 * Math.sin(angle));
  }
  for (let j = 0; j < radialSegments; j++) {
    endCapIndices.push(endCenterIdx, endRingBase + j, endRingBase + j + 1);
  }

  const allIndices = [...bodyIndices, ...startCapIndices, ...endCapIndices];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(allIndices);

  const bodyCount = bodyIndices.length;
  const startCount = startCapIndices.length;
  const endCount = endCapIndices.length;
  geo.addGroup(0, bodyCount, 0);
  geo.addGroup(bodyCount, startCount, 1);
  geo.addGroup(bodyCount + startCount, endCount, 2);
  geo.computeVertexNormals();
  return geo;
}

/* -------------------------------------------------------------------------- */
/* 1. Single Solid High-Precision Dry Ginger Rhizome                          */
/* -------------------------------------------------------------------------- */

function createGingerTextures() {
  const skinTex = makeCanvasTexture(
    (sg, s) => {
      const rand = mulberry32(4217);
      sg.fillStyle = "#dec394";
      sg.fillRect(0, 0, s, s);

      // Subtle warm ochre & tan mottling
      for (let i = 0; i < 180; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const r = 14 + rand() * 38;
        const grad = sg.createRadialGradient(x, y, 2, x, y, r);
        grad.addColorStop(0, rand() > 0.5 ? "rgba(182, 142, 86, 0.16)" : "rgba(242, 224, 184, 0.18)");
        grad.addColorStop(1, "rgba(222, 195, 148, 0)");
        sg.fillStyle = grad;
        sg.fillRect(x - r, y - r, r * 2, r * 2);
      }

      // Papery internode collars / scale-leaf rings
      for (let x = 14; x < s; x += 36) {
        const w = 4 + rand() * 5;
        const off = (rand() - 0.5) * 6;
        sg.fillStyle = `rgba(128, 94, 52, ${0.28 + rand() * 0.2})`;
        sg.fillRect(x + off, 0, w, s);
        sg.fillStyle = `rgba(244, 226, 186, ${0.28 + rand() * 0.16})`;
        sg.fillRect(x + off + w, 0, 3.5, s);
      }

      // Longitudinal drying shrinkage wrinkles, dark creases & dusty pale-starch flakes
      for (let i = 0; i < 1400; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const len = 18 + rand() * 72;
        sg.fillStyle =
          rand() > 0.42
            ? `rgba(94, 66, 32, ${0.14 + rand() * 0.18})`
            : `rgba(246, 234, 206, ${0.14 + rand() * 0.18})`;
        sg.fillRect(x, y, len, 1.1 + rand() * 2);
      }
      // Fine dusty dry-skin flecks
      for (let i = 0; i < 900; i++) {
        sg.fillStyle = rand() > 0.5 ? "rgba(250, 240, 218, 0.22)" : "rgba(110, 80, 44, 0.16)";
        sg.fillRect(rand() * s, rand() * s, 1.2 + rand() * 2.5, 1.2 + rand() * 2.5);
      }
    },
    true,
    true,
  );

  const bumpTex = makeCanvasTexture(
    (bg, s) => {
      const r2 = mulberry32(4217);
      bg.fillStyle = "#808080";
      bg.fillRect(0, 0, s, s);
      for (let x = 14; x < s; x += 36) {
        const w = 4 + r2() * 5;
        const off = (r2() - 0.5) * 6;
        bg.fillStyle = "rgba(28,28,28,0.68)";
        bg.fillRect(x + off, 0, w, s);
        bg.fillStyle = "rgba(228,228,228,0.58)";
        bg.fillRect(x + off + w, 0, 3.5, s);
      }
      for (let i = 0; i < 1400; i++) {
        const x = r2() * s;
        const y = r2() * s;
        const len = 18 + r2() * 72;
        bg.fillStyle = r2() > 0.45 ? "rgba(32,32,32,0.42)" : "rgba(222,222,222,0.4)";
        bg.fillRect(x, y, len, 1.3 + r2() * 2);
      }
    },
    false,
    true,
  );

  const roughTex = makeCanvasTexture(
    (rg, s) => {
      const r3 = mulberry32(7711);
      rg.fillStyle = "#f2f2f2";
      rg.fillRect(0, 0, s, s);
      for (let i = 0; i < 800; i++) {
        rg.fillStyle = r3() > 0.5 ? "rgba(255,255,255,0.4)" : "rgba(220,220,220,0.35)";
        rg.fillRect(r3() * s, r3() * s, 12 + r3() * 36, 2);
      }
    },
    false,
    true,
  );

  const sliceTex = makeCanvasTexture((cg, s) => {
    const r4 = mulberry32(8813);
    const half = s / 2;
    const grad = cg.createRadialGradient(half, half, 12, half, half, half);
    grad.addColorStop(0, "#f2e5b8");
    grad.addColorStop(0.55, "#e4cd8e");
    grad.addColorStop(0.76, "#cfb06a");
    grad.addColorStop(0.9, "#b89656");
    grad.addColorStop(1, "#947344");
    cg.fillStyle = grad;
    cg.fillRect(0, 0, s, s);

    // Subtle vascular ring
    cg.strokeStyle = "rgba(162, 128, 66, 0.38)";
    cg.lineWidth = 4;
    cg.beginPath();
    cg.arc(half, half, half * 0.68, 0, Math.PI * 2);
    cg.stroke();

    // Fibrous radial grain
    for (let i = 0; i < 900; i++) {
      const a = r4() * Math.PI * 2;
      const dist = r4() * (half - 10);
      cg.fillStyle = r4() > 0.48 ? "rgba(166,132,72,0.22)" : "rgba(252,244,212,0.26)";
      cg.beginPath();
      cg.arc(half + Math.cos(a) * dist, half + Math.sin(a) * dist, 1 + r4() * 2.4, 0, Math.PI * 2);
      cg.fill();
    }
  });

  return { skinTex, bumpTex, roughTex, sliceTex };
}

function makeRhizomeGeo(
  points: THREE.Vector3[],
  baseRadius: number,
  seed: number,
  flattenY = 0.72,
  cutStart = false,
) {
  const curve = new THREE.CatmullRomCurve3(points);
  return createSolidCurveGeometry(curve, 52, 28, (u, angle) => {
    const tStart = cutStart ? 0.88 : 0.22 + 0.78 * Math.pow(Math.sin(Math.min(0.5, u) * Math.PI), 0.45);
    const tEnd = 0.2 + 0.8 * Math.pow(Math.sin(Math.max(0.5, u) * Math.PI), 0.45);
    const taper = u < 0.5 ? tStart : tEnd;
    const nodes = 1 + 0.12 * Math.sin(u * Math.PI * 7 + seed) + 0.05 * Math.cos(u * Math.PI * 14 + seed * 1.5);
    const lump = 1 + 0.08 * Math.sin(angle * 3 + u * 9 + seed * 2.1);
    // Longitudinal dehydration shrinkage ridges characteristic of sun-dried ginger
    const shrivel = 1 - 0.065 * Math.pow(Math.abs(Math.sin(angle * 6 + u * 4 + seed)), 1.35);
    const r = baseRadius * taper * nodes * lump * shrivel;
    return { rx: r, ry: r * flattenY };
  });
}

function SingleGinger() {
  const { skinTex, bumpTex, roughTex, sliceTex } = useMemo(() => createGingerTextures(), []);

  const skinMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: skinTex,
        bumpMap: bumpTex,
        bumpScale: 0.095,
        roughnessMap: roughTex,
        roughness: 0.96,
        metalness: 0,
      }),
    [skinTex, bumpTex, roughTex],
  );

  const cutMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: sliceTex,
        bumpMap: bumpTex,
        bumpScale: 0.042,
        roughnessMap: roughTex,
        roughness: 0.94,
        metalness: 0,
      }),
    [sliceTex, bumpTex, roughTex],
  );

  const segments = useMemo(
    () => [
      // Main curved rhizome body with solid cut cross-section at u=0
      {
        geo: makeRhizomeGeo(
          [
            new THREE.Vector3(-1.18, -0.08, 0.12),
            new THREE.Vector3(-0.48, 0.08, -0.14),
            new THREE.Vector3(0.28, 0.04, 0.1),
            new THREE.Vector3(1.06, -0.1, -0.06),
          ],
          0.4,
          1.3,
          0.72,
          true,
        ),
        cut: true,
      },
      // Primary upper-front finger
      {
        geo: makeRhizomeGeo(
          [
            new THREE.Vector3(-0.34, 0.04, -0.08),
            new THREE.Vector3(-0.08, 0.34, 0.26),
            new THREE.Vector3(0.24, 0.56, 0.54),
          ],
          0.27,
          4.2,
          0.78,
        ),
        cut: false,
      },
      // Secondary back-left lobe
      {
        geo: makeRhizomeGeo(
          [
            new THREE.Vector3(0.16, 0.02, 0.05),
            new THREE.Vector3(0.42, 0.28, -0.34),
            new THREE.Vector3(0.7, 0.42, -0.64),
          ],
          0.25,
          7.9,
          0.76,
        ),
        cut: false,
      },
      // Lower side knob
      {
        geo: makeRhizomeGeo(
          [
            new THREE.Vector3(-0.7, -0.01, 0.02),
            new THREE.Vector3(-0.88, -0.16, -0.28),
            new THREE.Vector3(-1.0, -0.22, -0.52),
          ],
          0.22,
          11.4,
          0.8,
        ),
        cut: false,
      },
      // Small apical bud
      {
        geo: makeRhizomeGeo(
          [
            new THREE.Vector3(0.64, -0.03, 0.01),
            new THREE.Vector3(0.88, 0.14, 0.26),
            new THREE.Vector3(1.06, 0.24, 0.42),
          ],
          0.19,
          15.1,
          0.82,
        ),
        cut: false,
      },
    ],
    [],
  );

  return (
    <Group rotation={[0.16, -0.22, 0.08]} scale={1.22}>
      {segments.map((s, i) => (
        <Mesh key={i} geometry={s.geo} material={s.cut ? [skinMat, cutMat, skinMat] : [skinMat, skinMat, skinMat]} />
      ))}
    </Group>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Single High-Precision Green Coffee Bean                                 */
/* -------------------------------------------------------------------------- */

function createCoffeeSurfaceMaps(natural: boolean) {
  const bump = makeCanvasTexture(
    (g, s) => {
      const rand = mulberry32(natural ? 3109 : 2047);
      g.fillStyle = "#808080";
      g.fillRect(0, 0, s, s);

      // Fine cellular cuticle texture + subtle longitudinal drying micro-lines
      for (let i = 0; i < 3200; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const r = 0.8 + rand() * 2.2;
        const v = Math.round(128 + (rand() - 0.5) * (natural ? 46 : 30));
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
      for (let i = 0; i < 400; i++) {
        const x = rand() * s;
        const y = rand() * s;
        g.fillStyle = rand() > 0.5 ? "rgba(65,65,65,0.22)" : "rgba(190,190,190,0.2)";
        g.fillRect(x, y, 1.2, 8 + rand() * 24);
      }
    },
    false,
    true,
  );

  const rough = makeCanvasTexture(
    (g, s) => {
      const rand = mulberry32(natural ? 4109 : 3047);
      g.fillStyle = natural ? "#989898" : "#787878";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 1400; i++) {
        const v = natural ? 125 + Math.round(rand() * 65) : 95 + Math.round(rand() * 55);
        g.fillStyle = `rgba(${v},${v},${v},0.3)`;
        g.beginPath();
        g.arc(rand() * s, rand() * s, 2 + rand() * 6, 0, Math.PI * 2);
        g.fill();
      }
    },
    false,
    true,
  );

  return { bump, rough };
}

function SingleCoffeeBean({ natural }: { natural: boolean }) {
  const { bump, rough } = useMemo(() => createCoffeeSurfaceMaps(natural), [natural]);

  const beanGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 96, 72);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    const baseCol = new THREE.Color(natural ? "#86844b" : "#6c865b");
    const highlightCol = new THREE.Color(natural ? "#9d985c" : "#809a6d");
    const shadowCol = new THREE.Color(natural ? "#645a33" : "#4d6441");
    const chaffCol = new THREE.Color(natural ? "#c49f60" : "#d9cea8");
    const aoCol = new THREE.Color(natural ? "#3d331b" : "#2f3d26");
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Authentic Arabica green bean silhouette: oval, slightly tapered poles, gentle curve
      const poleTaper = 1 - 0.08 * Math.pow(Math.abs(y), 2.4);
      x = x * 0.82 * poleTaper + 0.035 * Math.sin(y * 1.85);
      y *= 1.18;

      const sCurve = 0.085 * Math.sin(y * 2.4) + 0.035 * Math.sin(y * 1.85);
      const dist = Math.abs(x - sCurve);
      const endFade = Math.max(0, 1 - Math.pow(Math.abs(y) / 1.12, 3.2));

      // Organic surface mottling
      const mottle = 0.5 + 0.5 * Math.sin(x * 6.5 + y * 5.2) * Math.cos(z * 5.8 - y * 3.4);
      c.copy(baseCol).lerp(mottle > 0.5 ? highlightCol : shadowCol, Math.abs(mottle - 0.5) * 0.65);

      if (z > 0) {
        // Nearly flat ventral face with a deep, narrow folded S-cleft (sulcus)
        const flatZ = Math.pow(z, 0.9) * 0.22;
        const groove = Math.exp(-(dist * dist) / 0.0042) * 0.36 * endFade;
        const lip = Math.exp(-Math.pow(dist - 0.105, 2) / 0.0048) * 0.055 * endFade;
        // Slight asymmetric overlap between the two endosperm halves
        const overlap = (x > sCurve ? 0.014 : -0.01) * Math.exp(-(dist * dist) / 0.02) * endFade;
        z = flatZ - groove + lip + overlap;

        // Paint silverskin/chaff & crevice AO directly inside the carved S-fold
        const inCrease = Math.exp(-(dist * dist) / 0.0032) * endFade;
        const deepCrease = Math.exp(-(dist * dist) / 0.0009) * endFade;
        c.lerp(chaffCol, inCrease * (natural ? 0.88 : 0.78));
        c.lerp(aoCol, deepCrease * 0.55);
      } else {
        // Smooth convex dorsal dome with faint central embryo ridge
        const dorsalZ = z * 0.68;
        const ridge = Math.exp(-(x * x) / 0.16) * 0.03 * (1 - y * y * 0.5);
        z = dorsalZ - ridge;
        // Natural (unwashed) beans retain subtle sun-dried amber flecks on the dome
        if (natural && mottle > 0.78) {
          c.lerp(chaffCol, 0.22);
        }
      }

      pos.setXYZ(i, x, y, z);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    pos.needsUpdate = true;
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [natural]);

  return (
    <Group rotation={[0.14, -0.35, 0.14]} scale={1.18}>
      <Mesh geometry={beanGeo}>
        <MeshStandardMaterial
          vertexColors
          bumpMap={bump}
          bumpScale={natural ? 0.022 : 0.015}
          roughnessMap={rough}
          roughness={natural ? 0.58 : 0.44}
          metalness={0.03}
        />
      </Mesh>
    </Group>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Single High-Precision Oil Seeds & Spices                                */
/* -------------------------------------------------------------------------- */

function SingleSesameSeed() {
  const { tex, bump } = useMemo(() => {
    const t = makeCanvasTexture((g, s) => {
      const rand = mulberry32(101);
      g.fillStyle = "#efe0bc";
      g.fillRect(0, 0, s, s);
      // Warm golden-ivory mottling & fine cellular seed coat grain
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = rand() > 0.45 ? "rgba(210,182,126,0.22)" : "rgba(252,245,224,0.2)";
        g.fillRect(rand() * s, rand() * s, 2 + rand() * 5, 6 + rand() * 18);
      }
    });
    const b = makeCanvasTexture(
      (g, s) => {
        const rand = mulberry32(102);
        g.fillStyle = "#808080";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 2400; i++) {
          g.fillStyle = rand() > 0.5 ? "rgba(40,40,40,0.4)" : "rgba(216,216,216,0.38)";
          g.beginPath();
          g.arc(rand() * s, rand() * s, 1 + rand() * 2.5, 0, Math.PI * 2);
          g.fill();
        }
      },
      false,
      true,
    );
    return { tex: t, bump: b };
  }, []);

  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 72, 56);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const base = new THREE.Color("#f3e6c6");
    const rimCol = new THREE.Color("#dfc796");
    const tipCol = new THREE.Color("#b99156");
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Authentic pear/teardrop sesame silhouette: narrow pointed apex (+y), fuller base (-y)
      const taper = 1 - 0.56 * Math.max(0, y) - 0.14 * Math.pow(Math.max(0, -y), 2);
      const edgeProx = Math.exp(-Math.pow(z / 0.18, 2));
      const faceCenter = Math.exp(-(x * x) / 0.12) * (1 - edgeProx);

      // Distinct raised marginal collar around the perimeter + subtle central face ridge
      const collar = edgeProx * 0.065;
      const midRidge = faceCenter * 0.032;

      x = x * 0.74 * taper + Math.sign(x) * collar;
      z = z * 0.36 * taper + Math.sign(z) * (collar * 0.65 + midRidge);
      y *= 1.24;

      pos.setXYZ(i, x, y, z);

      c.copy(base).lerp(rimCol, edgeProx * 0.55);
      // Warm toasted-tan hilum tip at the pointed apex
      if (y > 0.85) c.lerp(tipCol, Math.min(1, (y - 0.85) / 0.38));
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    pos.needsUpdate = true;
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <Mesh geometry={geo} rotation={[0.2, -0.32, 0.24]} scale={1.18}>
      <MeshStandardMaterial
        vertexColors
        map={tex}
        bumpMap={bump}
        bumpScale={0.045}
        roughness={0.84}
        metalness={0.01}
      />
    </Mesh>
  );
}

function SingleNigerSeed() {
  const { tex, bump } = useMemo(() => {
    const t = makeCanvasTexture((g, s) => {
      const rand = mulberry32(202);
      g.fillStyle = "#342f2a";
      g.fillRect(0, 0, s, s);
      // Fine longitudinal bronze-gray & dark-charcoal striations along the achene
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = rand() > 0.45 ? "rgba(78, 70, 60, 0.3)" : "rgba(22, 20, 18, 0.34)";
        g.fillRect(rand() * s, rand() * s, 1.4 + rand() * 2.2, 16 + rand() * 48);
      }
    });
    const b = makeCanvasTexture(
      (g, s) => {
        const rand = mulberry32(203);
        g.fillStyle = "#808080";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 1600; i++) {
          g.fillStyle = rand() > 0.5 ? "rgba(32,32,32,0.48)" : "rgba(220,220,220,0.42)";
          g.fillRect(rand() * s, rand() * s, 1.5 + rand() * 2.4, 18 + rand() * 52);
        }
      },
      false,
      true,
    );
    return { tex: t, bump: b };
  }, []);

  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 64, 56);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const bodyCol = new THREE.Color("#3a342e");
    const ribCol = new THREE.Color("#574e44");
    const scarCol = new THREE.Color("#7d6b54");
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      const angle = Math.atan2(z, x);
      // 4-angled tetragonal noug achene with crisp longitudinal ribs
      const ribFactor = Math.max(0, Math.cos(angle * 4));
      const ribs = 1 + 0.13 * Math.cos(angle * 4);
      // Club-shaped: broader near upper apex (+y), tapering to narrow base (-y), with gentle curve
      const clubProfile = y > 0 ? 1 - 0.22 * Math.pow(y, 2.2) : 1 - 0.68 * Math.pow(-y, 1.4);
      const curveX = 0.12 * (y * y) - 0.04 * y;

      // Subtle flat pappus scar crown at top pole
      const topFlatten = y > 0.88 ? 0.88 + (y - 0.88) * 0.35 : y;

      x = x * 0.38 * ribs * clubProfile + curveX;
      z = z * 0.33 * ribs * clubProfile;
      y = topFlatten * 1.48;

      pos.setXYZ(i, x, y, z);

      c.copy(bodyCol).lerp(ribCol, ribFactor * 0.65);
      // Slightly paler basal attachment scar & top pappus ring
      if (y < -1.25 || y > 1.32) c.lerp(scarCol, 0.55);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    pos.needsUpdate = true;
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <Mesh geometry={geo} rotation={[0.18, 0.4, -0.26]} scale={1.15}>
      <MeshStandardMaterial
        vertexColors
        map={tex}
        bumpMap={bump}
        bumpScale={0.055}
        roughness={0.72}
        metalness={0.02}
      />
    </Mesh>
  );
}

function SingleBlackCumin() {
  const { tex, bump } = useMemo(() => {
    const t = makeCanvasTexture((g, s) => {
      const rand = mulberry32(505);
      g.fillStyle = "#332e29";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 2200; i++) {
        g.fillStyle = rand() > 0.45 ? "rgba(78,70,60,0.34)" : "rgba(18,16,14,0.38)";
        g.beginPath();
        g.arc(rand() * s, rand() * s, 1 + rand() * 2.6, 0, Math.PI * 2);
        g.fill();
      }
    });
    const b = makeCanvasTexture(
      (g, s) => {
        const rand = mulberry32(505);
        g.fillStyle = "#808080";
        g.fillRect(0, 0, s, s);
        // Reticulate honeycomb pitting characteristic of Nigella sativa seed coat
        for (let i = 0; i < 2600; i++) {
          const x = rand() * s;
          const y = rand() * s;
          const r = 1.4 + rand() * 3.2;
          g.fillStyle = rand() > 0.45 ? "rgba(30,30,30,0.55)" : "rgba(225,225,225,0.5)";
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.fill();
        }
      },
      false,
      true,
    );
    return { tex: t, bump: b };
  }, []);

  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 64, 52);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      const angle = Math.atan2(z, x);
      // 3-sided angular nigella seed with subtle longitudinal ridges & gentle curve
      const tri = 1 + 0.18 * Math.cos(angle * 3) + 0.04 * Math.cos(angle * 6);
      const taper = 1 - 0.48 * Math.max(0, y) - 0.14 * Math.pow(Math.max(0, -y), 2);
      x = x * 0.56 * tri * taper + 0.09 * (y * y);
      z *= 0.56 * tri * taper;
      y *= 1.36;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <Mesh geometry={geo} rotation={[0.24, 0.35, -0.2]} scale={1.2}>
      <MeshStandardMaterial map={tex} bumpMap={bump} bumpScale={0.08} roughness={0.78} metalness={0.02} />
    </Mesh>
  );
}

function SingleSpicePod() {
  const { chiliTex, chiliBump, chiliRough } = useMemo(() => {
    const t = makeCanvasTexture(
      (g, s) => {
        const rand = mulberry32(606);
        const grad = g.createLinearGradient(0, 0, s, 0);
        grad.addColorStop(0, "#75170c");
        grad.addColorStop(0.5, "#b33018");
        grad.addColorStop(1, "#821c0f");
        g.fillStyle = grad;
        g.fillRect(0, 0, s, s);

        // Sun-dried leathery creases, dark mahogany valleys & dusty dry flecks
        for (let i = 0; i < 1100; i++) {
          const x = rand() * s;
          const y = rand() * s;
          g.fillStyle = rand() > 0.45 ? "rgba(58, 12, 8, 0.28)" : "rgba(218, 92, 48, 0.22)";
          g.fillRect(x, y, 18 + rand() * 64, 1.5 + rand() * 2.8);
        }
      },
      true,
      true,
    );

    const b = makeCanvasTexture(
      (g, s) => {
        const rand = mulberry32(606);
        g.fillStyle = "#808080";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 1100; i++) {
          g.fillStyle = rand() > 0.5 ? "rgba(24,24,24,0.52)" : "rgba(232,232,232,0.45)";
          g.fillRect(rand() * s, rand() * s, 20 + rand() * 70, 2 + rand() * 3.2);
        }
      },
      false,
      true,
    );

    const r = makeCanvasTexture(
      (g, s) => {
        const rand = mulberry32(607);
        g.fillStyle = "#e6e6e6";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 700; i++) {
          g.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.4)" : "rgba(210,210,210,0.35)";
          g.fillRect(rand() * s, rand() * s, 16 + rand() * 48, 2);
        }
      },
      false,
      true,
    );
    return { chiliTex: t, chiliBump: b, chiliRough: r };
  }, []);

  const { podGeo, calyxGeo, stemGeo } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.12, 0),
      new THREE.Vector3(0.12, 0.42, 0.08),
      new THREE.Vector3(-0.04, -0.35, 0.18),
      new THREE.Vector3(-0.24, -1.14, 0.36),
    ]);
    const pod = createSolidCurveGeometry(curve, 56, 30, (u, angle) => {
      const shoulder = u < 0.12 ? 0.65 + 0.35 * Math.sin((u / 0.12) * (Math.PI / 2)) : 1;
      const taper = shoulder * (1 - Math.pow(u, 1.32) * 0.96);
      const crease =
        1 +
        0.15 * Math.sin(angle * 4 + u * 8) -
        0.055 * Math.pow(Math.abs(Math.sin(angle * 7 - u * 12)), 1.3);
      const r = 0.38 * taper * crease;
      return { rx: r, ry: r * 0.9 };
    });

    // Organic 5-lobed dried sepal cup hugging the pod shoulder
    const calyx = new THREE.SphereGeometry(0.28, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.62);
    const cPos = calyx.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      const y = cPos.getY(i);
      const z = cPos.getZ(i);
      const a = Math.atan2(z, x);
      const lobes = 1 + 0.24 * Math.cos(a * 5);
      cPos.setXYZ(i, x * lobes, y * 0.65 - 0.04, z * lobes);
    }
    cPos.needsUpdate = true;
    calyx.computeVertexNormals();

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.1, 0),
      new THREE.Vector3(0.06, 1.38, -0.05),
      new THREE.Vector3(0.2, 1.6, -0.14),
    ]);
    const stem = createSolidCurveGeometry(stemCurve, 20, 12, (u) => {
      const r = 0.075 * (1 - 0.32 * u);
      return { rx: r, ry: r };
    });

    return { podGeo: pod, calyxGeo: calyx, stemGeo: stem };
  }, []);

  return (
    <Group rotation={[0.14, -0.35, 0.15]} scale={1.0}>
      <Mesh geometry={podGeo}>
        <MeshStandardMaterial
          map={chiliTex}
          bumpMap={chiliBump}
          bumpScale={0.09}
          roughnessMap={chiliRough}
          roughness={0.9}
          metalness={0.01}
        />
      </Mesh>
      <Mesh geometry={calyxGeo} position={[0, 1.1, 0]}>
        <MeshStandardMaterial color="#556233" bumpMap={chiliBump} bumpScale={0.03} roughness={0.94} />
      </Mesh>
      <Mesh geometry={stemGeo}>
        <MeshStandardMaterial color="#5e6b3a" roughness={0.92} />
      </Mesh>
    </Group>
  );
}

function Specimen({ species }: { species: Species }) {
  switch (species) {
    case "ginger":
      return <SingleGinger />;
    case "coffee-washed":
      return <SingleCoffeeBean natural={false} />;
    case "coffee-natural":
      return <SingleCoffeeBean natural={true} />;
    case "sesame":
      return <SingleSesameSeed />;
    case "niger":
      return <SingleNigerSeed />;
    case "cumin":
      return <SingleBlackCumin />;
    default:
      return <SingleSpicePod />;
  }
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
      <AmbientLight intensity={0.78} />
      <DirectionalLight position={[4, 7, 5]} intensity={1.55} color="#fff6e8" />
      <DirectionalLight position={[-3, -2, 4]} intensity={0.65} color="#f5e6cc" />
      <HemisphereLight args={["#e8eedf", "#241c15", 0.7]} />
      <PointLight position={[-4, 2, -3]} intensity={1.0} color="#e8a25a" />
      <Group ref={group} position={[0, 1.5, 0]}>
        <Specimen species={species} />
      </Group>
    </>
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
              camera={{ position: [0, 1.5, 8.2], fov: 34 }}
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
