"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useTheme } from "@/components/ThemeProvider";

export interface AiWebArchitecture3DProps {
  paused?: boolean;
}

interface TierSpec {
  id: number;
  tag: string;
  metric: string;
}

const ARCH_TIERS: readonly TierSpec[] = [
  { id: 0, tag: "Edge Runtime", metric: "< 0.9s" },
  { id: 1, tag: "Encoded SEO", metric: "+40% Rank" },
  { id: 2, tag: "Post-AI Shield", metric: "99.99%" },
];

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

const getReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const getServerReduced = () => false;

interface Palette3D {
  chassis: number;
  chassisInner: number;
  glassWafer: number;
  glassCrystal: number;
  accentGold: number;
  accentCyan: number;
  accentMint: number;
  corePlasma: number;
  wireMuted: number;
  packetCore: string;
  glowHalo: string;
  groundTint: string;
  envIntensity: number;
}

function getPalette(isLight: boolean): Palette3D {
  if (isLight) {
    return {
      chassis: 0x1e2532,
      chassisInner: 0x2c3648,
      glassWafer: 0xe2e8f0,
      glassCrystal: 0xdbeafe,
      accentGold: 0xb47b16,
      accentCyan: 0x1d4ed8,
      accentMint: 0x0f766e,
      corePlasma: 0xc2851a,
      wireMuted: 0x475569,
      packetCore: "#1e293b",
      glowHalo: "rgba(180, 123, 22, 0.55)",
      groundTint: "rgba(30, 41, 59, 0.16)",
      envIntensity: 1.0,
    };
  }
  return {
    chassis: 0x111722,
    chassisInner: 0x1b2434,
    glassWafer: 0x1f2d42,
    glassCrystal: 0xbcd8ff,
    accentGold: 0xf3d587,
    accentCyan: 0x7ac3ff,
    accentMint: 0x6ee7c8,
    corePlasma: 0xffe6a3,
    wireMuted: 0x526583,
    packetCore: "#fff7e6",
    glowHalo: "rgba(243, 213, 135, 0.85)",
    groundTint: "rgba(243, 213, 135, 0.18)",
    envIntensity: 1.25,
  };
}

function createPolygonShape(sides: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / sides;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createRoundedSquareShape(half: number, cornerRadius: number): THREE.Shape {
  const s = new THREE.Shape();
  const r = cornerRadius;
  s.moveTo(-half + r, -half);
  s.lineTo(half - r, -half);
  s.quadraticCurveTo(half, -half, half, -half + r);
  s.lineTo(half, half - r);
  s.quadraticCurveTo(half, half, half - r, half);
  s.lineTo(-half + r, half);
  s.quadraticCurveTo(-half, half, -half, half - r);
  s.lineTo(-half, -half + r);
  s.quadraticCurveTo(-half, -half, -half + r, -half);
  return s;
}

function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const half = size * 0.5;
    const g = ctx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.32, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function paintRadialTexture(
  tex: THREE.CanvasTexture,
  innerColor: string,
  midColor: string,
  outerColor: string
) {
  const img = tex.image as HTMLCanvasElement;
  const ctx = img.getContext("2d");
  if (!ctx) return;
  const size = img.width;
  const half = size * 0.5;
  ctx.clearRect(0, 0, size, size);
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.32, midColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  tex.needsUpdate = true;
}

/**
 * High-craft physical Three.js 3D AI-Era Web Engineering Hardware & Neural Stack:
 * Uses PMREM studio reflections, beveled metallic-silicon extrusions, frosted physical
 * sapphire glass wafers, heat-sinked POP compute modules, tubular fiber-optic conduits,
 * faceted translucent quartz crystal core, and dual machined orbital gyroscopes.
 */
export function AiWebArchitecture3D({ paused = false }: AiWebArchitecture3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const isLight = theme === "light";
  const reducedMotion = useSyncExternalStore(subscribeReduced, getReduced, getServerReduced);

  const [activeTier, setActiveTier] = useState<number>(2);
  const [webglFallback, setWebglFallback] = useState(false);

  const pausedRef = useRef(paused);
  const lightRef = useRef(isLight);
  const tierRef = useRef(activeTier);
  const pulseRef = useRef(0.35);

  useEffect(() => {
    pausedRef.current = paused || reducedMotion;
  }, [paused, reducedMotion]);

  useEffect(() => {
    lightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    tierRef.current = activeTier;
  }, [activeTier]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFallback(true));
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();

    // Procedural HDRI Studio Environment for realistic metallic & glass specular highlights
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 60);
    camera.position.set(0, 2.38, 7.1);
    camera.lookAt(0, 0.04, 0);

    // Three-point physical studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.85);
    const keyLight = new THREE.DirectionalLight(0xfff4d8, 2.4);
    keyLight.position.set(4.5, 7.5, 5.2);
    const rimLight = new THREE.DirectionalLight(0x7ac3ff, 1.85);
    rimLight.position.set(-5.5, 3.2, -4.5);
    const coreLight = new THREE.PointLight(0xf3d587, 3.2, 8.5, 1.5);
    coreLight.position.set(0, 1.0, 0.25);
    scene.add(hemiLight, keyLight, rimLight, coreLight);

    const rootGroup = new THREE.Group();
    rootGroup.rotation.x = 0.06;
    rootGroup.rotation.y = -0.34;
    scene.add(rootGroup);

    const disposables: Array<{ dispose: () => void }> = [envTarget];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const pal = getPalette(lightRef.current);
    scene.environmentIntensity = pal.envIntensity;

    // Realistic physical & metallic materials
    const chassisMetalMat = track(
      new THREE.MeshStandardMaterial({
        color: pal.chassis,
        metalness: 0.86,
        roughness: 0.24,
        envMapIntensity: 1.35,
      })
    );
    const brushedAlloyMat = track(
      new THREE.MeshStandardMaterial({
        color: pal.chassisInner,
        metalness: 0.78,
        roughness: 0.3,
        envMapIntensity: 1.2,
      })
    );
    const glassWaferMat = track(
      new THREE.MeshPhysicalMaterial({
        color: pal.glassWafer,
        metalness: 0.08,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        reflectivity: 0.95,
        ior: 1.52,
        transparent: true,
        opacity: 0.48,
        envMapIntensity: 1.85,
      })
    );
    const crystalShellMat = track(
      new THREE.MeshPhysicalMaterial({
        color: pal.glassCrystal,
        metalness: 0.12,
        roughness: 0.07,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        reflectivity: 1.0,
        ior: 1.56,
        transparent: true,
        opacity: 0.56,
        flatShading: true,
        envMapIntensity: 2.1,
      })
    );
    const goldAlloyMat = track(
      new THREE.MeshStandardMaterial({
        color: pal.accentGold,
        emissive: pal.accentGold,
        emissiveIntensity: 0.28,
        metalness: 0.92,
        roughness: 0.16,
        envMapIntensity: 1.55,
      })
    );
    const cyanAlloyMat = track(
      new THREE.MeshStandardMaterial({
        color: pal.accentCyan,
        emissive: pal.accentCyan,
        emissiveIntensity: 0.24,
        metalness: 0.72,
        roughness: 0.2,
        envMapIntensity: 1.4,
      })
    );
    const mintAlloyMat = track(
      new THREE.MeshStandardMaterial({
        color: pal.accentMint,
        emissive: pal.accentMint,
        emissiveIntensity: 0.24,
        metalness: 0.7,
        roughness: 0.22,
        envMapIntensity: 1.35,
      })
    );
    const plasmaCoreMat = track(
      new THREE.MeshStandardMaterial({
        color: pal.corePlasma,
        emissive: pal.accentGold,
        emissiveIntensity: 1.1,
        metalness: 0.3,
        roughness: 0.14,
      })
    );
    const goldWireMat = track(
      new THREE.LineBasicMaterial({
        color: pal.accentGold,
        transparent: true,
        opacity: 0.8,
      })
    );
    const cyanWireMat = track(
      new THREE.LineBasicMaterial({
        color: pal.accentCyan,
        transparent: true,
        opacity: 0.65,
      })
    );
    const mutedWireMat = track(
      new THREE.LineBasicMaterial({
        color: pal.wireMuted,
        transparent: true,
        opacity: 0.36,
      })
    );
    const waveguideMat = track(
      new THREE.MeshPhysicalMaterial({
        color: pal.accentCyan,
        emissive: pal.accentCyan,
        emissiveIntensity: 0.18,
        roughness: 0.12,
        metalness: 0.25,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.45,
      })
    );

    // Glow textures for photographic sprite halos
    const groundTex = track(
      createRadialGlowTexture(pal.groundTint, "rgba(120,160,210,0.06)", "rgba(0,0,0,0)")
    );
    const coreHaloTex = track(
      createRadialGlowTexture("#ffffff", pal.glowHalo, "rgba(0,0,0,0)")
    );
    const packetTex = track(
      createRadialGlowTexture(pal.packetCore, pal.glowHalo, "rgba(0,0,0,0)")
    );

    // =========================================================================
    // GROUND AMBIENT REFLECTION HALO
    // =========================================================================
    const groundMat = track(
      new THREE.MeshBasicMaterial({
        map: groundTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const groundDisc = new THREE.Mesh(track(new THREE.CircleGeometry(2.55, 64)), groundMat);
    groundDisc.rotation.x = -Math.PI / 2;
    groundDisc.position.y = -1.25;
    rootGroup.add(groundDisc);

    // =========================================================================
    // TIER 0: BEVELED SILICON & TITANIUM EDGE FOUNDATION (y = -1.08)
    // =========================================================================
    const tier0Group = new THREE.Group();
    tier0Group.position.y = -1.08;
    rootGroup.add(tier0Group);

    const octShape = createPolygonShape(8, 1.72);
    const octBevelGeo = track(
      new THREE.ExtrudeGeometry(octShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.028,
        bevelSize: 0.032,
        bevelSegments: 3,
      })
    );
    octBevelGeo.rotateX(Math.PI / 2);
    octBevelGeo.translate(0, 0.05, 0);

    const chassisPlate = new THREE.Mesh(octBevelGeo, chassisMetalMat);
    tier0Group.add(chassisPlate);

    // Recessed gold octagonal rim inlay + etched radial bus PCB traces
    const inlayShape = createPolygonShape(8, 1.46);
    const inlayGeo = track(
      new THREE.ExtrudeGeometry(inlayShape, {
        depth: 0.015,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    inlayGeo.rotateX(Math.PI / 2);
    inlayGeo.translate(0, 0.068, 0);
    const innerPad = new THREE.Mesh(inlayGeo, brushedAlloyMat);
    tier0Group.add(innerPad);

    const rimPts: THREE.Vector3[] = [];
    for (let i = 0; i < 8; i++) {
      const a1 = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const a2 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      rimPts.push(
        new THREE.Vector3(Math.cos(a1) * 1.48, 0.074, Math.sin(a1) * 1.48),
        new THREE.Vector3(Math.cos(a2) * 1.48, 0.074, Math.sin(a2) * 1.48)
      );
    }
    tier0Group.add(
      new THREE.LineSegments(track(new THREE.BufferGeometry().setFromPoints(rimPts)), goldWireMat)
    );

    // Radial silicon PCB traces across foundation
    const radialTracePts: THREE.Vector3[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rIn = i % 3 === 0 ? 0.45 : 0.78;
      radialTracePts.push(
        new THREE.Vector3(Math.cos(a) * rIn, 0.072, Math.sin(a) * rIn),
        new THREE.Vector3(Math.cos(a) * 1.38, 0.072, Math.sin(a) * 1.38)
      );
    }
    tier0Group.add(
      new THREE.LineSegments(
        track(new THREE.BufferGeometry().setFromPoints(radialTracePts)),
        mutedWireMat
      )
    );

    // 4 Corner Edge POP Compute Modules with heatsink fins & glowing emitter pins
    const modCoords: [number, number][] = [
      [-1.02, -1.02],
      [1.02, -1.02],
      [1.02, 1.02],
      [-1.02, 1.02],
    ];
    const modBodyGeo = track(new THREE.BoxGeometry(0.22, 0.34, 0.22));
    const modFinGeo = track(new THREE.BoxGeometry(0.25, 0.022, 0.25));
    const modCapGeo = track(new THREE.BoxGeometry(0.18, 0.032, 0.18));
    const pinHaloMat = track(
      new THREE.SpriteMaterial({
        map: packetTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );

    modCoords.forEach(([mx, mz]) => {
      const mod = new THREE.Group();
      mod.position.set(mx, 0.07, mz);
      const body = new THREE.Mesh(modBodyGeo, chassisMetalMat);
      body.position.y = 0.17;
      mod.add(body);

      for (let f = 0; f < 3; f++) {
        const fin = new THREE.Mesh(modFinGeo, brushedAlloyMat);
        fin.position.y = 0.08 + f * 0.09;
        mod.add(fin);
      }

      const cap = new THREE.Mesh(modCapGeo, goldAlloyMat);
      cap.position.y = 0.36;
      mod.add(cap);

      const halo = new THREE.Sprite(pinHaloMat);
      halo.position.set(0, 0.41, 0);
      halo.scale.setScalar(0.32);
      mod.add(halo);

      tier0Group.add(mod);
    });

    // Optical ripple pulse ring
    const rippleGeo = track(new THREE.RingGeometry(0.95, 0.99, 72));
    const rippleMat = track(
      new THREE.MeshBasicMaterial({
        color: pal.accentGold,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      })
    );
    const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.position.y = 0.078;
    tier0Group.add(rippleMesh);

    // =========================================================================
    // TIER 1: FROSTED SAPPHIRE GLASS SEO WAFER & SILICON DIE ARRAY (y = -0.14)
    // =========================================================================
    const tier1Group = new THREE.Group();
    tier1Group.position.y = -0.14;
    rootGroup.add(tier1Group);

    const waferShape = createRoundedSquareShape(0.96, 0.12);
    const waferBevelGeo = track(
      new THREE.ExtrudeGeometry(waferShape, {
        depth: 0.048,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 3,
      })
    );
    waferBevelGeo.rotateX(Math.PI / 2);
    waferBevelGeo.translate(0, 0.025, 0);

    const waferSub = new THREE.Group();
    waferSub.rotation.y = Math.PI / 4;
    tier1Group.add(waferSub);

    const glassPlate = new THREE.Mesh(waferBevelGeo, glassWaferMat);
    waferSub.add(glassPlate);

    const waferEdgesGeo = track(new THREE.EdgesGeometry(waferBevelGeo, 28));
    waferSub.add(new THREE.LineSegments(waferEdgesGeo, cyanWireMat));

    // 3x3 Detailed Processor Die Matrix (substrate + brushed metallic die + glowing cap)
    const carrierGeo = track(new THREE.BoxGeometry(0.27, 0.026, 0.27));
    const dieCapShape = createRoundedSquareShape(0.105, 0.022);
    const dieCapGeo = track(
      new THREE.ExtrudeGeometry(dieCapShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      })
    );
    dieCapGeo.rotateX(Math.PI / 2);

    const dieCoords = [-0.52, 0, 0.52];
    const floatingDies: THREE.Group[] = [];
    dieCoords.forEach((dx, xi) => {
      dieCoords.forEach((dz, zi) => {
        const isCenter = xi === 1 && zi === 1;
        const dieGroup = new THREE.Group();
        dieGroup.position.set(dx, 0.045, dz);

        const carrier = new THREE.Mesh(carrierGeo, chassisMetalMat);
        const cap = new THREE.Mesh(
          dieCapGeo,
          isCenter ? goldAlloyMat : (xi + zi) % 2 === 0 ? cyanAlloyMat : mintAlloyMat
        );
        cap.position.y = 0.064;
        dieGroup.add(carrier, cap);
        waferSub.add(dieGroup);
        floatingDies.push(dieGroup);
      });
    });

    // Etched gold bus matrix inside the glass wafer
    const busPts: THREE.Vector3[] = [];
    dieCoords.forEach((c) => {
      busPts.push(new THREE.Vector3(-0.78, 0.036, c), new THREE.Vector3(0.78, 0.036, c));
      busPts.push(new THREE.Vector3(c, 0.036, -0.78), new THREE.Vector3(c, 0.036, 0.78));
    });
    waferSub.add(
      new THREE.LineSegments(track(new THREE.BufferGeometry().setFromPoints(busPts)), goldWireMat)
    );

    // =========================================================================
    // TIER 2: TRANSLUCENT QUARTZ AGI CORE + MACHINED GIMBALS (y = +0.96)
    // =========================================================================
    const tier2Group = new THREE.Group();
    tier2Group.position.y = 0.96;
    rootGroup.add(tier2Group);

    // Inner bright plasma heart + volumetric bloom halo sprite
    const plasmaSphere = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.22, 32, 32)),
      plasmaCoreMat
    );
    tier2Group.add(plasmaSphere);

    const coreHaloMat = track(
      new THREE.SpriteMaterial({
        map: coreHaloTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    const coreHaloSprite = new THREE.Sprite(coreHaloMat);
    coreHaloSprite.scale.setScalar(1.35);
    tier2Group.add(coreHaloSprite);

    // Outer precision-faceted translucent quartz crystal lens
    const crystalGeo = track(new THREE.IcosahedronGeometry(0.45, 0));
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalShellMat);
    tier2Group.add(crystalMesh);

    const crystalEdgeGeo = track(new THREE.EdgesGeometry(crystalGeo));
    const crystalEdge = new THREE.LineSegments(crystalEdgeGeo, goldWireMat);
    crystalEdge.scale.setScalar(1.015);
    tier2Group.add(crystalEdge);

    // Geodesic protective security cage
    const cageGeo = track(new THREE.IcosahedronGeometry(0.76, 1));
    const cage = new THREE.LineSegments(track(new THREE.EdgesGeometry(cageGeo)), cyanWireMat);
    tier2Group.add(cage);

    // Machined Dual Orbital Gimbals with mounted bearing nodes
    const gimbalInnerGroup = new THREE.Group();
    gimbalInnerGroup.rotation.x = 1.05;
    gimbalInnerGroup.rotation.y = 0.35;
    tier2Group.add(gimbalInnerGroup);

    const ringInnerGeo = track(new THREE.TorusGeometry(0.99, 0.015, 16, 100));
    gimbalInnerGroup.add(new THREE.Mesh(ringInnerGeo, goldAlloyMat));

    const bearingGeo = track(new THREE.SphereGeometry(0.042, 16, 16));
    for (let b = 0; b < 4; b++) {
      const a = (b / 4) * Math.PI * 2;
      const bearing = new THREE.Mesh(bearingGeo, brushedAlloyMat);
      bearing.position.set(Math.cos(a) * 0.99, Math.sin(a) * 0.99, 0);
      gimbalInnerGroup.add(bearing);
    }

    const gimbalOuterGroup = new THREE.Group();
    gimbalOuterGroup.rotation.x = -0.92;
    gimbalOuterGroup.rotation.z = 0.48;
    tier2Group.add(gimbalOuterGroup);

    const ringOuterGeo = track(new THREE.TorusGeometry(1.23, 0.012, 16, 108));
    gimbalOuterGroup.add(new THREE.Mesh(ringOuterGeo, mintAlloyMat));
    for (let b = 0; b < 4; b++) {
      const a = (b / 4) * Math.PI * 2 + Math.PI / 4;
      const bearing = new THREE.Mesh(bearingGeo, goldAlloyMat);
      bearing.position.set(Math.cos(a) * 1.23, Math.sin(a) * 1.23, 0);
      gimbalOuterGroup.add(bearing);
    }

    // 6 Brushed Metallic Edge Transceiver Satellites + 3D Curved Fiber Tube Waveguides
    const satHousingGeo = track(new THREE.CylinderGeometry(0.055, 0.072, 0.06, 6));
    const satCoreGeo = track(new THREE.SphereGeometry(0.032, 16, 16));
    const satellites: { group: THREE.Group; height: number }[] = [];
    const fiberCurves: THREE.QuadraticBezierCurve3[] = [];
    const satCount = 6;

    for (let i = 0; i < satCount; i++) {
      const a = (i / satCount) * Math.PI * 2;
      const radius = 1.5;
      const height = Math.sin(a * 2) * 0.16;
      const sx = Math.cos(a) * radius;
      const sz = Math.sin(a) * radius;

      const satGroup = new THREE.Group();
      satGroup.position.set(sx, height, sz);
      satGroup.add(new THREE.Mesh(satHousingGeo, chassisMetalMat));
      const satTip = new THREE.Mesh(satCoreGeo, i % 2 === 0 ? goldAlloyMat : cyanAlloyMat);
      satTip.position.y = 0.04;
      satGroup.add(satTip);
      tier2Group.add(satGroup);
      satellites.push({ group: satGroup, height });

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx, height, sz),
        new THREE.Vector3(sx * 0.48, 0.54, sz * 0.48),
        new THREE.Vector3(0, 0, 0)
      );
      fiberCurves.push(curve);
      const fiberTubeGeo = track(new THREE.TubeGeometry(curve, 28, 0.007, 8, false));
      tier2Group.add(new THREE.Mesh(fiberTubeGeo, waveguideMat));
    }

    // =========================================================================
    // VERTICAL TUBULAR OPTICAL CONDUITS & SPRITE PHOTON PACKETS
    // =========================================================================
    const conduitGeo = track(new THREE.CylinderGeometry(0.011, 0.011, 1.32, 12));
    modCoords.forEach(([bx, bz]) => {
      const conduit = new THREE.Mesh(conduitGeo, waveguideMat);
      conduit.position.set(bx, -0.04, bz);
      rootGroup.add(conduit);
    });

    const photonMat = track(
      new THREE.SpriteMaterial({
        map: packetTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      })
    );
    const verticalPackets: {
      sprite: THREE.Sprite;
      bx: number;
      bz: number;
      phase: number;
      speed: number;
    }[] = [];

    modCoords.forEach(([bx, bz], bi) => {
      for (let k = 0; k < 3; k++) {
        const sprite = new THREE.Sprite(photonMat);
        sprite.scale.setScalar(0.16);
        rootGroup.add(sprite);
        verticalPackets.push({
          sprite,
          bx,
          bz,
          phase: (bi * 0.25 + k * 0.33) % 1,
          speed: 0.4 + (bi % 2) * 0.14,
        });
      }
    });

    const fiberPackets: {
      sprite: THREE.Sprite;
      curveIdx: number;
      phase: number;
      speed: number;
    }[] = [];
    for (let i = 0; i < satCount; i++) {
      const sprite = new THREE.Sprite(photonMat);
      sprite.scale.setScalar(0.15);
      tier2Group.add(sprite);
      fiberPackets.push({
        sprite,
        curveIdx: i,
        phase: (i * 0.17) % 1,
        speed: 0.48 + (i % 3) * 0.1,
      });
    }

    // Theme & Resize Sync
    const applyPalette = (light: boolean) => {
      const p = getPalette(light);
      scene.environmentIntensity = p.envIntensity;
      chassisMetalMat.color.setHex(p.chassis);
      brushedAlloyMat.color.setHex(p.chassisInner);
      glassWaferMat.color.setHex(p.glassWafer);
      glassWaferMat.opacity = light ? 0.56 : 0.48;
      crystalShellMat.color.setHex(p.glassCrystal);
      crystalShellMat.opacity = light ? 0.48 : 0.56;
      goldAlloyMat.color.setHex(p.accentGold);
      goldAlloyMat.emissive.setHex(p.accentGold);
      cyanAlloyMat.color.setHex(p.accentCyan);
      cyanAlloyMat.emissive.setHex(p.accentCyan);
      mintAlloyMat.color.setHex(p.accentMint);
      mintAlloyMat.emissive.setHex(p.accentMint);
      plasmaCoreMat.color.setHex(p.corePlasma);
      plasmaCoreMat.emissive.setHex(p.accentGold);
      goldWireMat.color.setHex(p.accentGold);
      cyanWireMat.color.setHex(p.accentCyan);
      mutedWireMat.color.setHex(p.wireMuted);
      waveguideMat.color.setHex(p.accentCyan);
      waveguideMat.emissive.setHex(p.accentCyan);
      rippleMat.color.setHex(p.accentGold);
      coreLight.color.setHex(p.accentGold);
      keyLight.intensity = light ? 2.1 : 2.4;
      rimLight.intensity = light ? 1.45 : 1.85;
      coreHaloMat.opacity = light ? 0.45 : 0.72;

      paintRadialTexture(groundTex, p.groundTint, "rgba(120,160,210,0.05)", "rgba(0,0,0,0)");
      paintRadialTexture(coreHaloTex, "#ffffff", p.glowHalo, "rgba(0,0,0,0)");
      paintRadialTexture(packetTex, p.packetCore, p.glowHalo, "rgba(0,0,0,0)");
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const pointer = { x: 0, y: 0, hovered: false, down: false, dragX: 0, lastX: 0 };
    let manualSpinOffset = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (pointer.down) {
        const dx = e.clientX - pointer.lastX;
        manualSpinOffset += dx * 0.008;
        pointer.lastX = e.clientX;
      }
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));
      pointer.hovered =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.down = true;
      pointer.dragX = e.clientX;
      pointer.lastX = e.clientX;
      pulseRef.current = 1.0;
    };

    const onPointerUp = () => {
      pointer.down = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.04 }
    );
    io.observe(stage);

    let tabVisible = !document.hidden;
    const onVisibility = () => {
      tabVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let elapsed = 0;
    let lastTs = performance.now();
    let appliedLight = lightRef.current;
    let smoothHoverX = 0;
    let smoothHoverY = 0;
    let smoothSpin = 0;
    let smoothExpand = 0;
    let smoothTier0Y = -1.08;
    let smoothTier1Y = -0.14;
    let smoothTier2Y = 0.96;

    const tempVec = new THREE.Vector3();
    let rafId = 0;

    const animate = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      if (lightRef.current !== appliedLight) {
        appliedLight = lightRef.current;
        applyPalette(appliedLight);
      }

      if (inView && tabVisible) {
        if (!pausedRef.current) {
          elapsed += dt;
        }

        const goalX = pointer.hovered ? pointer.x * 0.34 : Math.sin(elapsed * 0.32) * 0.08;
        const goalY = pointer.hovered ? pointer.y * 0.15 : 0;
        smoothHoverX += (goalX - smoothHoverX) * 0.06;
        smoothHoverY += (goalY - smoothHoverY) * 0.06;
        smoothSpin += (manualSpinOffset - smoothSpin) * 0.1;

        rootGroup.rotation.y = -0.36 + elapsed * 0.14 + smoothHoverX + smoothSpin;
        rootGroup.rotation.x = 0.06 + smoothHoverY;

        const active = tierRef.current;
        const hoverBoost = pointer.hovered ? 0.12 : 0;
        smoothExpand += (hoverBoost - smoothExpand) * 0.08;

        const target0Y = -1.08 - smoothExpand * 0.5 + (active === 0 ? 0.09 : 0);
        const target1Y = -0.14 + (active === 1 ? 0.1 : 0);
        const target2Y =
          0.96 + smoothExpand * 0.65 + (active === 2 ? 0.12 : 0) + Math.sin(elapsed * 1.4) * 0.032;

        smoothTier0Y += (target0Y - smoothTier0Y) * 0.1;
        smoothTier1Y += (target1Y - smoothTier1Y) * 0.1;
        smoothTier2Y += (target2Y - smoothTier2Y) * 0.1;

        tier0Group.position.y = smoothTier0Y;
        tier1Group.position.y = smoothTier1Y;
        tier2Group.position.y = smoothTier2Y;

        // Faceted quartz crystal & geodesic shield counter-rotation
        crystalMesh.rotation.y = elapsed * 0.48;
        crystalMesh.rotation.x = Math.sin(elapsed * 0.38) * 0.24;
        crystalEdge.rotation.copy(crystalMesh.rotation);
        plasmaSphere.scale.setScalar(1 + Math.sin(elapsed * 2.4) * 0.06);

        cage.rotation.y = -elapsed * 0.28;
        cage.rotation.z = Math.cos(elapsed * 0.24) * 0.14;

        gimbalInnerGroup.rotation.z = elapsed * 0.42;
        gimbalOuterGroup.rotation.y = -elapsed * 0.34;

        floatingDies.forEach((die, idx) => {
          die.position.y = 0.045 + Math.sin(elapsed * 2.0 + idx * 0.55) * 0.016;
        });

        verticalPackets.forEach((pkt) => {
          if (!pausedRef.current) {
            pkt.phase = (pkt.phase + dt * pkt.speed) % 1;
          }
          const span = smoothTier2Y - 0.24 - (smoothTier0Y + 0.38);
          pkt.sprite.position.set(pkt.bx, smoothTier0Y + 0.38 + pkt.phase * span, pkt.bz);
        });

        fiberPackets.forEach((fp) => {
          if (!pausedRef.current) {
            fp.phase = (fp.phase + dt * fp.speed) % 1;
          }
          fiberCurves[fp.curveIdx].getPoint(fp.phase, tempVec);
          fp.sprite.position.copy(tempVec);
        });

        satellites.forEach((s, idx) => {
          const pulse = Math.sin(elapsed * 1.9 + idx) * 0.036;
          s.group.position.y = s.height + pulse;
          s.group.rotation.y = elapsed * 0.8 + idx;
        });

        if (!pausedRef.current) {
          pulseRef.current = Math.max(0, pulseRef.current - dt * 0.55);
        }
        const waveLoop = (elapsed * 0.4) % 1;
        const combinedPulse = Math.max(pulseRef.current, 1 - waveLoop);
        rippleMesh.scale.setScalar(0.55 + (1 - combinedPulse) * 1.35);
        rippleMat.opacity = combinedPulse * (appliedLight ? 0.26 : 0.36);

        goldWireMat.opacity = active === 0 || active === 2 ? 0.9 : 0.58;
        cyanWireMat.opacity = active === 1 || active === 2 ? 0.82 : 0.48;
        coreLight.intensity = (active === 2 ? 3.5 : 2.5) + pulseRef.current * 2.0;

        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      <div
        ref={stageRef}
        role="img"
        aria-label="Interactive 3D AI-Era Web Architecture: Edge Mesh, Encoded Software SEO Lattice, and AGI Post-AI Encryption Core"
        title="Move or drag to orbit · Click to pulse encryption sync"
        className="relative h-[23rem] w-full cursor-grab select-none active:cursor-grabbing sm:h-[28rem] lg:h-[33rem]"
      >
        {!webglFallback ? (
          <canvas
            ref={canvasRef}
            className="h-full w-full [mask-image:radial-gradient(ellipse_75%_75%_at_center,#000_70%,transparent_100%)]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-2xl border border-white/10 bg-[#0d1522]/60 p-8 text-center text-sm text-[#dcdad2]">
            Edge Mesh · Encoded SEO Graph · Post-AI Encryption Core
          </div>
        )}
      </div>

      {/* Sleek interactive 3D architecture tier selector */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        {ARCH_TIERS.map((tier) => {
          const isActive = activeTier === tier.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => {
                setActiveTier(tier.id);
                pulseRef.current = 1.0;
              }}
              onMouseEnter={() => setActiveTier(tier.id)}
              className={`liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                isActive
                  ? "border-[#f3d587]/60 text-white shadow-[0_0_20px_rgba(243,213,135,0.18)]"
                  : "text-stone-300 hover:border-white/25 hover:text-white"
              }`}
            >
              <span className="font-mono text-[#f3d587]">{tier.metric}</span>
              <span>{tier.tag}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
