import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { TrackSlug } from '@/types/portal';

export interface SignalStreamCanvasProps {
  activeTrack: TrackSlug;
  viewMode: 'hero' | 'domain';
  scrollProgress: number;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  isMobile?: boolean;
  onContextLost?: () => void;
  onReady?: () => void;
  className?: string;
}

interface NetworkEdge {
  a: THREE.Vector3;
  b: THREE.Vector3;
  speed: number;
  offset: number;
}

const TRACK_PALETTES: Record<
  TrackSlug,
  {
    dark: { primary: number; secondary: number; accent: number; grid: number };
    light: { primary: number; secondary: number; accent: number; grid: number };
  }
> = {
  cybersecurity: {
    dark: { primary: 0x00e5ff, secondary: 0x0a84ff, accent: 0x22d3ee, grid: 0x1e3a5f },
    light: { primary: 0x0284c7, secondary: 0x1d4ed8, accent: 0x0891b2, grid: 0x94a3b8 },
  },
  networking: {
    dark: { primary: 0x38bdf8, secondary: 0x10b981, accent: 0x00e5ff, grid: 0x164e63 },
    light: { primary: 0x0369a1, secondary: 0x059669, accent: 0x0284c7, grid: 0x94a3b8 },
  },
  'artificial-intelligence': {
    dark: { primary: 0xa78bfa, secondary: 0x00e5ff, accent: 0x38bdf8, grid: 0x312e81 },
    light: { primary: 0x6d28d9, secondary: 0x0284c7, accent: 0x4f46e5, grid: 0x94a3b8 },
  },
};

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Interactive 3D Cybersecurity & Hackathon Tactical Arena:
 * - Perspective wireframe floor grid fading into depth fog
 * - Floating 3D cyber-node constellation with dynamic edge links
 * - Animated data packets travelling between nodes in real time
 * - Rotating wireframe geodesic shield & tactical radar rings
 * - Mouse parallax + scroll-linked camera depth
 */
export function SignalStreamCanvas({
  activeTrack,
  viewMode,
  scrollProgress,
  theme,
  reducedMotion,
  isMobile = false,
  onContextLost,
  onReady,
  className = '',
}: SignalStreamCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef({
    activeTrack,
    viewMode,
    scrollProgress,
    isLight: theme === 'light',
    reducedMotion,
    isMobile,
    pointerX: 0,
    pointerY: 0,
  });

  useEffect(() => {
    stateRef.current.activeTrack = activeTrack;
  }, [activeTrack]);

  useEffect(() => {
    stateRef.current.viewMode = viewMode;
  }, [viewMode]);

  useEffect(() => {
    stateRef.current.scrollProgress = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    stateRef.current.isLight = theme === 'light';
  }, [theme]);

  useEffect(() => {
    stateRef.current.reducedMotion = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onContextLost?.();
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onContextLost?.();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(theme === 'light' ? 0xe8edf3 : 0x05070b, 0.058);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
    camera.position.set(0, 1.4, viewMode === 'hero' ? 11.2 : 9.4);

    const root = new THREE.Group();
    scene.add(root);

    // 1. Tactical Perspective Floor Grid
    const gridGeo = new THREE.PlaneGeometry(46, 36, isMobile ? 20 : 32, isMobile ? 16 : 24);
    gridGeo.rotateX(-Math.PI / 2);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x1e3a5f,
      wireframe: true,
      transparent: true,
      opacity: theme === 'light' ? 0.22 : 0.28,
    });
    const floorGrid = new THREE.Mesh(gridGeo, gridMat);
    floorGrid.position.set(0, -3.1, -3.5);
    root.add(floorGrid);

    // 2. Central Geodesic Cyber-Mesh Core (subtle architectural depth anchor)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(viewMode === 'hero' ? 0 : 0.35, viewMode === 'hero' ? -0.15 : 0.0, -1.8);
    root.add(coreGroup);

    const outerGeo = new THREE.IcosahedronGeometry(viewMode === 'hero' ? 2.55 : 2.35, 1);
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    const outerMat = new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: theme === 'light' ? 0.28 : 0.26,
    });
    const outerShell = new THREE.LineSegments(outerEdges, outerMat);
    coreGroup.add(outerShell);

    const innerGeo = new THREE.OctahedronGeometry(viewMode === 'hero' ? 1.35 : 1.25, 0);
    const innerEdges = new THREE.EdgesGeometry(innerGeo);
    const innerMat = new THREE.LineBasicMaterial({
      color: 0x0a84ff,
      transparent: true,
      opacity: theme === 'light' ? 0.35 : 0.42,
    });
    const innerCore = new THREE.LineSegments(innerEdges, innerMat);
    coreGroup.add(innerCore);

    // 3. Tactical Radar Rings
    const ringGeo1 = new THREE.RingGeometry(3.25, 3.29, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: theme === 'light' ? 0.2 : 0.24,
    });
    const radarRing1 = new THREE.Mesh(ringGeo1, ringMat1);
    radarRing1.rotation.x = Math.PI * 0.44;
    coreGroup.add(radarRing1);

    const ringGeo2 = new THREE.RingGeometry(4.15, 4.18, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x0a84ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: theme === 'light' ? 0.14 : 0.16,
    });
    const radarRing2 = new THREE.Mesh(ringGeo2, ringMat2);
    radarRing2.rotation.x = -Math.PI * 0.38;
    radarRing2.rotation.y = Math.PI * 0.18;
    coreGroup.add(radarRing2);

    // 4. Floating Cyber Node Constellation + Dynamic Edges
    const rand = seededRandom(2027);
    const nodeCount = isMobile ? 34 : 62;
    const nodePositions = new Float32Array(nodeCount * 3);
    const nodes: Array<{ base: THREE.Vector3; cur: THREE.Vector3; phase: number; amp: number }> = [];

    const spreadX = viewMode === 'hero' ? 14.5 : 9.0;
    const spreadY = viewMode === 'hero' ? 5.6 : 4.6;
    const spreadZ = 6.5;

    for (let i = 0; i < nodeCount; i++) {
      const bx = (rand() - 0.5) * spreadX;
      const by = (rand() - 0.5) * spreadY + 0.25;
      const bz = (rand() - 0.5) * spreadZ - 0.8;
      const base = new THREE.Vector3(bx, by, bz);
      nodes.push({
        base,
        cur: base.clone(),
        phase: rand() * Math.PI * 2,
        amp: 0.12 + rand() * 0.24,
      });
      nodePositions[i * 3] = bx;
      nodePositions[i * 3 + 1] = by;
      nodePositions[i * 3 + 2] = bz;
    }

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    const nodeMat = new THREE.PointsMaterial({
      color: 0x00e5ff,
      size: isMobile ? 0.16 : 0.14,
      transparent: true,
      opacity: theme === 'light' ? 0.72 : 0.9,
      sizeAttenuation: true,
    });
    const nodePoints = new THREE.Points(nodeGeo, nodeMat);
    root.add(nodePoints);

    // Precompute clean edges between nearby nodes
    const edges: NetworkEdge[] = [];
    const maxDist = isMobile ? 3.4 : 3.2;
    const maxEdges = isMobile ? 48 : 96;
    for (let i = 0; i < nodeCount && edges.length < maxEdges; i++) {
      for (let j = i + 1; j < nodeCount && edges.length < maxEdges; j++) {
        if (nodes[i].base.distanceTo(nodes[j].base) < maxDist) {
          edges.push({
            a: nodes[i].cur,
            b: nodes[j].cur,
            speed: 0.28 + rand() * 0.48,
            offset: rand(),
          });
        }
      }
    }

    const edgePositions = new Float32Array(edges.length * 2 * 3);
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x0a84ff,
      transparent: true,
      opacity: theme === 'light' ? 0.22 : 0.25,
    });
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
    root.add(edgeLines);

    // 5. Animated Data Packets zipping along network edges
    const packetCount = Math.min(edges.length, isMobile ? 16 : 36);
    const packetPositions = new Float32Array(packetCount * 3);
    const packetGeo = new THREE.BufferGeometry();
    packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPositions, 3));
    const packetMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: isMobile ? 0.22 : 0.19,
      transparent: true,
      opacity: theme === 'light' ? 0.85 : 0.96,
      sizeAttenuation: true,
    });
    const packetPoints = new THREE.Points(packetGeo, packetMat);
    root.add(packetPoints);

    // Pointer tracking for subtle parallax
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      stateRef.current.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      stateRef.current.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const resize = () => {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const primaryCol = new THREE.Color();
    const secondaryCol = new THREE.Color();
    const accentCol = new THREE.Color();
    const gridCol = new THREE.Color();
    const tempVec = new THREE.Vector3();

    let rafId = 0;
    let time = 0;
    let lastNow = performance.now();
    let readyFired = false;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      const s = stateRef.current;

      if (!s.reducedMotion) {
        time += dt;
      }

      // Smooth palette interpolation by active track & theme
      const paletteSet = TRACK_PALETTES[s.activeTrack][s.isLight ? 'light' : 'dark'];
      primaryCol.setHex(paletteSet.primary);
      secondaryCol.setHex(paletteSet.secondary);
      accentCol.setHex(paletteSet.accent);
      gridCol.setHex(paletteSet.grid);

      outerMat.color.lerp(primaryCol, 0.06);
      innerMat.color.lerp(secondaryCol, 0.06);
      ringMat1.color.lerp(primaryCol, 0.06);
      ringMat2.color.lerp(secondaryCol, 0.06);
      nodeMat.color.lerp(accentCol, 0.06);
      edgeMat.color.lerp(secondaryCol, 0.06);
      gridMat.color.lerp(gridCol, 0.06);
      packetMat.color.setHex(s.isLight ? paletteSet.primary : 0xf8fafc);

      fog.color.setHex(s.isLight ? 0xe8edf3 : 0x05070b);
      outerMat.opacity = s.isLight ? 0.3 : 0.28;
      innerMat.opacity = s.isLight ? 0.36 : 0.44;
      gridMat.opacity = s.isLight ? 0.22 : 0.26;
      edgeMat.opacity = s.isLight ? 0.22 : 0.26;

      // Subtle floor grid forward drift (cyber arena motion)
      floorGrid.position.z = -3.5 + ((time * 0.55) % 1.5);

      // Rotate geodesic shield & tactical radar rings
      outerShell.rotation.y = time * 0.14 + s.scrollProgress * 1.1;
      outerShell.rotation.x = Math.sin(time * 0.12) * 0.22;
      innerCore.rotation.y = -time * 0.28;
      innerCore.rotation.z = time * 0.16;
      radarRing1.rotation.z = time * 0.22;
      radarRing2.rotation.z = -time * 0.18;

      // Floating node motion
      const nAttr = nodeGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        n.cur.x = n.base.x + Math.sin(time * 0.42 + n.phase) * n.amp;
        n.cur.y = n.base.y + Math.cos(time * 0.38 + n.phase) * n.amp;
        n.cur.z = n.base.z + Math.sin(time * 0.3 + n.phase * 1.3) * (n.amp * 0.8);
        nAttr.setXYZ(i, n.cur.x, n.cur.y, n.cur.z);
      }
      nAttr.needsUpdate = true;

      // Update edges
      const eAttr = edgeGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < edges.length; i++) {
        const edge = edges[i];
        eAttr.setXYZ(i * 2, edge.a.x, edge.a.y, edge.a.z);
        eAttr.setXYZ(i * 2 + 1, edge.b.x, edge.b.y, edge.b.z);
      }
      eAttr.needsUpdate = true;

      // Update live data packets zipping between nodes
      const pAttr = packetGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < packetCount; i++) {
        const edge = edges[i];
        const t = (time * edge.speed + edge.offset) % 1;
        tempVec.lerpVectors(edge.a, edge.b, t);
        pAttr.setXYZ(i, tempVec.x, tempVec.y, tempVec.z);
      }
      pAttr.needsUpdate = true;

      // Smooth pointer parallax + scroll depth
      const targetRotY = s.pointerX * 0.14;
      const targetRotX = s.pointerY * 0.08;
      root.rotation.y += (targetRotY - root.rotation.y) * 0.04;
      root.rotation.x += (targetRotX - root.rotation.x) * 0.04;

      const baseZ = s.viewMode === 'hero' ? 11.2 : 9.4;
      camera.position.z = baseZ - s.scrollProgress * 2.2;
      camera.position.y = 1.4 - s.scrollProgress * 0.45;
      camera.lookAt(0, -0.1, -1.2);

      renderer.render(scene, camera);

      if (!readyFired) {
        readyFired = true;
        onReady?.();
      }

      if (!s.reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      gridGeo.dispose();
      gridMat.dispose();
      outerGeo.dispose();
      outerEdges.dispose();
      outerMat.dispose();
      innerGeo.dispose();
      innerEdges.dispose();
      innerMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      packetGeo.dispose();
      packetMat.dispose();
      renderer.dispose();
    };
  }, [isMobile, onContextLost, onReady, theme, viewMode]);

  return (
    <div
      ref={containerRef}
      data-signal-webgl="true"
      className={`relative h-full w-full ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}
