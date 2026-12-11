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

const RIBBON_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uConverge;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Sculptural organic flow + expressive scroll convergence
    float waveY = sin(pos.x * 0.55 - uTime * 1.05 + pos.z * 0.7) * 0.22;
    float waveZ = cos(pos.x * 0.45 + uTime * 0.85) * 0.16;

    pos.y += waveY * (1.0 - uConverge * 0.35);
    pos.z += waveZ;

    // Scroll choreography: braid & converge independent streams into coordinated ribbons
    float braid = sin(pos.x * 0.9 + uScroll * 4.2) * uConverge * 0.35;
    pos.y = mix(pos.y, pos.y * 0.42 + braid, uConverge * 0.75);
    pos.z = mix(pos.z, pos.z * 0.55, uConverge * 0.5);

    // Subtle pointer-driven spatial parallax
    pos.z += uPointer.x * 0.28 * (pos.y * 0.22);
    pos.y += uPointer.y * 0.16;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPulseSpeed;
  uniform float uOpacity;
  uniform float uSeed;
  uniform float uStrandCount;
  uniform float uIsLight;
  uniform vec3 uBaseColor;
  uniform vec3 uPulseColor;
  uniform vec3 uHighlightColor;

  varying vec2 vUv;
  varying float vDepth;

  void main() {
    // Dense multi-filament fiber-optic pattern across ribbon width
    float drift = sin(vUv.x * 6.28318 + uTime * 0.45 + uSeed * 4.0) * 0.22;
    float strandPhase = vUv.y * uStrandCount + drift;
    float fiber = pow(0.5 + 0.5 * cos(strandPhase * 6.28318), 4.5);

    // Secondary soft glow envelope across the ribbon body
    float widthFade = pow(sin(vUv.y * 3.1415926), 0.75);
    float lengthFade = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));

    // Travelling energy pulses along the fiber bundle
    float pulseWave = fract(vUv.x * 1.5 - uTime * uPulseSpeed + uSeed);
    float pulse = smoothstep(0.0, 0.09, pulseWave) * (1.0 - smoothstep(0.09, 0.45, pulseWave));

    vec3 col = mix(uBaseColor, uPulseColor, fiber * 0.68);
    col = mix(col, uHighlightColor, pulse * fiber * 0.92);

    float bodyGlow = mix(0.14, 0.24, uIsLight) * widthFade;
    float strandAlpha = fiber * (0.58 + pulse * 0.72) * widthFade;
    float alpha = clamp((bodyGlow + strandAlpha) * lengthFade * uOpacity, 0.0, 0.98);

    gl_FragColor = vec4(col, alpha);
  }
`;

function createRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  segments = 110,
  width = 0.72,
  twist = 0.6,
): THREE.BufferGeometry {
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const pt = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    curve.getPointAt(u, pt);
    curve.getTangentAt(u, tangent).normalize();

    side.crossVectors(tangent, up);
    if (side.lengthSq() < 0.0001) {
      side.set(1, 0, 0);
    } else {
      side.normalize();
    }
    normal.crossVectors(side, tangent).normalize();

    const angle = u * twist * Math.PI;
    const halfW = width * 0.5 * (0.72 + 0.28 * Math.sin(u * Math.PI));
    const offset = side
      .clone()
      .multiplyScalar(Math.cos(angle) * halfW)
      .add(normal.clone().multiplyScalar(Math.sin(angle) * halfW));

    const vIdx = i * 2;
    positions[vIdx * 3] = pt.x - offset.x;
    positions[vIdx * 3 + 1] = pt.y - offset.y;
    positions[vIdx * 3 + 2] = pt.z - offset.z;

    positions[(vIdx + 1) * 3] = pt.x + offset.x;
    positions[(vIdx + 1) * 3 + 1] = pt.y + offset.y;
    positions[(vIdx + 1) * 3 + 2] = pt.z + offset.z;

    uvs[vIdx * 2] = u;
    uvs[vIdx * 2 + 1] = 0;
    uvs[(vIdx + 1) * 2] = u;
    uvs[(vIdx + 1) * 2 + 1] = 1;

    if (i < segments) {
      const a = vIdx;
      const b = vIdx + 1;
      const c = vIdx + 2;
      const d = vIdx + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface CurvePacket {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
}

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
    stateRef.current.isMobile = isMobile;
  }, [isMobile]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
    camera.position.set(0, 0.3, 8.0);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const ribbonMats: THREE.ShaderMaterial[] = [];
    const makeRibbonMaterial = (seed: number, speed: number, opacity: number, strandCount: number) => {
      const mat = track(
        new THREE.ShaderMaterial({
          vertexShader: RIBBON_VERTEX_SHADER,
          fragmentShader: RIBBON_FRAGMENT_SHADER,
          uniforms: {
            uTime: { value: 0 },
            uScroll: { value: 0 },
            uConverge: { value: 0 },
            uPointer: { value: new THREE.Vector2(0, 0) },
            uPulseSpeed: { value: speed },
            uOpacity: { value: opacity },
            uSeed: { value: seed },
            uStrandCount: { value: strandCount },
            uIsLight: { value: 0 },
            uBaseColor: { value: new THREE.Color(0x0878f9) },
            uPulseColor: { value: new THREE.Color(0x00c8f5) },
            uHighlightColor: { value: new THREE.Color(0xdceeff) },
          },
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      );
      ribbonMats.push(mat);
      return mat;
    };

    const nodeMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x00c8f5,
        transparent: true,
        opacity: 0.92,
      }),
    );
    const packetMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xdceeff,
        transparent: true,
        opacity: 0.95,
      }),
    );

    const packetGeo = track(new THREE.SphereGeometry(0.055, 8, 8));
    const nodeGeo = track(new THREE.OctahedronGeometry(0.115, 0));

    // =========================================================
    // 1. HERO: Dense Flowing Fiber-Optic Ribbon Formations
    // =========================================================
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);
    const heroPackets: CurvePacket[] = [];

    const heroRibbonSpecs = [
      { y: -0.9, z: -2.2, amp: 1.1, width: 1.35, twist: 0.9, strands: 24, speed: 0.22, op: 0.72 },
      { y: -0.3, z: -1.1, amp: 0.85, width: 1.05, twist: -0.7, strands: 22, speed: 0.28, op: 0.86 },
      { y: 0.15, z: 0.2, amp: 0.95, width: 0.92, twist: 1.1, strands: 20, speed: 0.32, op: 0.95 },
      { y: -0.55, z: 1.1, amp: 0.75, width: 0.78, twist: -0.85, strands: 18, speed: 0.25, op: 0.88 },
      { y: 0.55, z: -0.4, amp: 1.2, width: 0.88, twist: 0.65, strands: 18, speed: 0.35, op: 0.84 },
      { y: -1.25, z: 0.6, amp: 0.65, width: 0.72, twist: 0.5, strands: 16, speed: 0.2, op: 0.78 },
      { y: 0.95, z: -1.7, amp: 0.9, width: 1.1, twist: -0.6, strands: 20, speed: 0.24, op: 0.68 },
    ];

    heroRibbonSpecs.forEach((spec, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-8.2, spec.y - spec.amp * 0.6, spec.z - 0.8),
        new THREE.Vector3(-4.0, spec.y + spec.amp * 0.7, spec.z + 0.7),
        new THREE.Vector3(0.0, spec.y - spec.amp * 0.35, spec.z + 1.1),
        new THREE.Vector3(4.2, spec.y + spec.amp * 0.55, spec.z + 0.3),
        new THREE.Vector3(8.2, spec.y + spec.amp * 0.15, spec.z - 0.7),
      ]);
      const geo = track(createRibbonGeometry(curve, 120, spec.width, spec.twist));
      const mat = makeRibbonMaterial(idx * 0.17, spec.speed, spec.op, spec.strands);
      heroGroup.add(new THREE.Mesh(geo, mat));

      heroPackets.push({ curve, speed: spec.speed * 0.7, offset: idx * 0.14 });
      heroPackets.push({ curve, speed: spec.speed * 0.7, offset: idx * 0.14 + 0.5 });
    });

    const heroInstanced = new THREE.InstancedMesh(packetGeo, packetMat, heroPackets.length);
    heroGroup.add(heroInstanced);

    // =========================================================
    // 2. CYBERSECURITY: Protective Boundary Ribbons & Redirection
    // =========================================================
    const cyberGroup = new THREE.Group();
    scene.add(cyberGroup);
    const cyberPackets: CurvePacket[] = [];

    // 4 overlapping protective boundary ribbon arcs
    for (let i = 0; i < 4; i++) {
      const zShift = (i - 1.5) * 0.75;
      const boundaryCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.85, -2.5, zShift - 1.1),
        new THREE.Vector3(-0.75, -1.2, zShift + 0.2),
        new THREE.Vector3(-1.35, 0.0, zShift + 0.8),
        new THREE.Vector3(-0.75, 1.2, zShift + 0.2),
        new THREE.Vector3(0.85, 2.5, zShift - 1.1),
      ]);
      const geo = track(createRibbonGeometry(boundaryCurve, 96, 0.65, 0.65));
      cyberGroup.add(new THREE.Mesh(geo, makeRibbonMaterial(i * 0.24, 0.3, 0.92, 16)));
    }

    // 6 dense incoming fiber bundles curving & reorganizing around the boundary
    for (let i = 0; i < 6; i++) {
      const yIn = (i / 5 - 0.5) * 2.9;
      const zIn = ((i % 3) - 1) * 0.9;
      const dir = yIn >= 0 ? 1 : -1;
      const deflectCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-6.4, yIn, zIn),
        new THREE.Vector3(-2.9, yIn * 0.85, zIn * 0.7),
        new THREE.Vector3(-1.55, yIn * 0.35 + dir * 0.65, zIn + 0.5),
        new THREE.Vector3(1.2, yIn * 0.95 + dir * 1.0, zIn * 0.4),
        new THREE.Vector3(6.2, yIn * 0.75 + dir * 0.55, zIn - 0.5),
      ]);
      const geo = track(createRibbonGeometry(deflectCurve, 100, 0.34, 0.4));
      cyberGroup.add(new THREE.Mesh(geo, makeRibbonMaterial(0.3 + i * 0.16, 0.38, 0.86, 10)));
      cyberPackets.push({ curve: deflectCurve, speed: 0.28 + (i % 3) * 0.05, offset: i * 0.16 });
    }

    const cyberInstanced = new THREE.InstancedMesh(packetGeo, packetMat, cyberPackets.length);
    cyberGroup.add(cyberInstanced);

    // =========================================================
    // 3. NETWORKING: Multi-Depth Spatial Routing Ribbons & Hubs
    // =========================================================
    const netGroup = new THREE.Group();
    scene.add(netGroup);
    const netPackets: CurvePacket[] = [];

    const netNodes: THREE.Vector3[] = [
      new THREE.Vector3(-4.8, 1.1, -1.1),
      new THREE.Vector3(-4.5, -1.1, 0.9),
      new THREE.Vector3(-2.4, 1.6, 1.2),
      new THREE.Vector3(-2.1, 0.0, -1.3),
      new THREE.Vector3(-1.9, -1.6, 0.7),
      new THREE.Vector3(0.0, 1.2, -0.9),
      new THREE.Vector3(0.15, -0.15, 1.4),
      new THREE.Vector3(0.25, -1.5, -0.9),
      new THREE.Vector3(2.2, 1.5, 1.0),
      new THREE.Vector3(2.4, -0.05, -1.2),
      new THREE.Vector3(2.1, -1.4, 0.9),
      new THREE.Vector3(4.6, 0.9, -0.5),
      new THREE.Vector3(4.5, -1.0, 0.8),
    ];

    const netNodeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, netNodes.length);
    const dummy = new THREE.Object3D();
    netNodes.forEach((pos, idx) => {
      dummy.position.copy(pos);
      dummy.scale.setScalar(1.0 + (pos.z > 0 ? 0.25 : -0.1));
      dummy.updateMatrix();
      netNodeMesh.setMatrixAt(idx, dummy.matrix);
    });
    netGroup.add(netNodeMesh);

    const netEdges: Array<[number, number]> = [
      [0, 2], [0, 3], [1, 3], [1, 4],
      [2, 5], [2, 6], [3, 5], [3, 6], [3, 7], [4, 6], [4, 7],
      [5, 8], [5, 9], [6, 8], [6, 9], [6, 10], [7, 9], [7, 10],
      [8, 11], [9, 11], [9, 12], [10, 12],
    ];

    netEdges.forEach(([aIdx, bIdx], i) => {
      const a = netNodes[aIdx];
      const b = netNodes[bIdx];
      const mid = a.clone().lerp(b, 0.5);
      mid.y += (i % 2 === 0 ? 1 : -1) * 0.38;
      mid.z += (i % 3 === 0 ? 0.45 : -0.35);
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      const geo = track(createRibbonGeometry(curve, 48, 0.2, 0.35));
      netGroup.add(new THREE.Mesh(geo, makeRibbonMaterial(i * 0.11, 0.42, 0.9, 6)));
      netPackets.push({ curve, speed: 0.36 + (i % 4) * 0.06, offset: i * 0.09 });
    });

    const netInstanced = new THREE.InstancedMesh(packetGeo, packetMat, netPackets.length);
    netGroup.add(netInstanced);

    // =========================================================
    // 4. ARTIFICIAL INTELLIGENCE: Braided Converging Wave Ribbons
    // =========================================================
    const aiGroup = new THREE.Group();
    scene.add(aiGroup);
    const aiPackets: CurvePacket[] = [];

    // 7 flowing computational wave-ribbons converging from distributed inputs into coordinated harmonics
    for (let i = 0; i < 7; i++) {
      const yStart = (i / 6 - 0.5) * 3.6;
      const zStart = ((i % 3) - 1) * 1.25;
      const yMid = Math.sin(i * 1.1) * 0.95;
      const yEnd = (i / 6 - 0.5) * 0.85;
      const waveCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-6.0, yStart, zStart),
        new THREE.Vector3(-2.6, yStart * 0.55 + yMid * 0.5, zStart * 0.7),
        new THREE.Vector3(0.4, yMid * 0.65, -zStart * 0.45),
        new THREE.Vector3(3.2, yEnd * 0.7 + Math.cos(i) * 0.25, zStart * 0.25),
        new THREE.Vector3(5.8, yEnd * 0.35, 0.0),
      ]);
      const geo = track(createRibbonGeometry(waveCurve, 100, 0.48, 1.2));
      aiGroup.add(new THREE.Mesh(geo, makeRibbonMaterial(i * 0.19, 0.36 + (i % 3) * 0.05, 0.88, 14)));
      aiPackets.push({ curve: waveCurve, speed: 0.32, offset: i * 0.14 });
    }

    // Distributed computational focus anchors along the convergence spine
    const aiAnchorPts = [
      new THREE.Vector3(-2.6, 0.9, 0.6),
      new THREE.Vector3(-2.6, -0.9, -0.6),
      new THREE.Vector3(0.4, 0.6, -0.5),
      new THREE.Vector3(0.4, -0.6, 0.5),
      new THREE.Vector3(3.2, 0.3, 0.2),
      new THREE.Vector3(5.4, 0.0, 0.0),
    ];
    const aiNodeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, aiAnchorPts.length);
    aiAnchorPts.forEach((pos, idx) => {
      dummy.position.copy(pos);
      dummy.scale.setScalar(idx === aiAnchorPts.length - 1 ? 1.45 : 1.0);
      dummy.updateMatrix();
      aiNodeMesh.setMatrixAt(idx, dummy.matrix);
    });
    aiGroup.add(aiNodeMesh);

    const aiInstanced = new THREE.InstancedMesh(packetGeo, packetMat, aiPackets.length);
    aiGroup.add(aiInstanced);

    // Sizing & Offscreen Suspension
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      camera.fov = stateRef.current.isMobile ? 52 : 44;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      stateRef.current.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      stateRef.current.pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onPointerLeave = () => {
      stateRef.current.pointerX = 0;
      stateRef.current.pointerY = 0;
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let elapsed = 0;
    let curPointerX = 0;
    let curPointerY = 0;
    let curScroll = 0;
    const curCamPos = new THREE.Vector3(0, 0.3, 8.0);
    const targetCamPos = new THREE.Vector3();
    let lastTime = performance.now();
    let rafId = 0;
    let notifiedReady = false;
    const tmpPt = new THREE.Vector3();

    const updatePacketInstances = (mesh: THREE.InstancedMesh, packets: CurvePacket[], tBase: number) => {
      packets.forEach((pkt, idx) => {
        const u = (tBase * pkt.speed + pkt.offset) % 1;
        pkt.curve.getPointAt(u, tmpPt);
        dummy.position.copy(tmpPt);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };

    const renderFrame = (dt: number) => {
      const s = stateRef.current;
      const lerp = s.reducedMotion ? 1 : Math.min(1, dt * 4.5);

      if (!s.reducedMotion) {
        elapsed += dt;
      }
      curPointerX += (s.pointerX - curPointerX) * lerp;
      curPointerY += (s.pointerY - curPointerY) * lerp;
      curScroll += (s.scrollProgress - curScroll) * lerp;

      // Light mode uses saturated deep cobalt & readable teal with NormalBlending
      const baseHex = s.isLight ? 0x0648b3 : 0x0878f9;
      const pulseHex = s.isLight ? 0x007f9e : 0x00c8f5;
      const highlightHex = s.isLight ? 0x0878f9 : 0xdceeff;
      const pktHex = s.isLight ? 0x0b1930 : 0xdceeff;

      nodeMat.color.setHex(pulseHex);
      packetMat.color.setHex(pktHex);

      ribbonMats.forEach((mat) => {
        const nextBlend = s.isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
        if (mat.blending !== nextBlend) {
          mat.blending = nextBlend;
          mat.needsUpdate = true;
        }
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uScroll.value = curScroll;
        mat.uniforms.uConverge.value = s.viewMode === 'hero' ? Math.min(1, curScroll * 1.25) : 0;
        mat.uniforms.uPointer.value.set(curPointerX, curPointerY);
        mat.uniforms.uIsLight.value = s.isLight ? 1 : 0;
        mat.uniforms.uBaseColor.value.setHex(baseHex);
        mat.uniforms.uPulseColor.value.setHex(pulseHex);
        mat.uniforms.uHighlightColor.value.setHex(highlightHex);
      });

      const isHero = s.viewMode === 'hero';
      heroGroup.visible = isHero;
      cyberGroup.visible = !isHero && s.activeTrack === 'cybersecurity';
      netGroup.visible = !isHero && s.activeTrack === 'networking';
      aiGroup.visible = !isHero && s.activeTrack === 'artificial-intelligence';

      const distFactor = s.isMobile ? 0.92 : 1.0;

      if (isHero) {
        targetCamPos.set(
          curPointerX * 0.55,
          0.3 - curScroll * 0.35 + curPointerY * 0.3,
          (7.6 - curScroll * 1.35) * distFactor,
        );
        heroGroup.rotation.y = curPointerX * 0.14 + curScroll * 0.28;
        heroGroup.rotation.x = curPointerY * 0.08;
        updatePacketInstances(heroInstanced, heroPackets, elapsed);
      } else if (s.activeTrack === 'cybersecurity') {
        targetCamPos.set(0.35 + curPointerX * 0.4, 0.25 + curPointerY * 0.3, 6.8 * distFactor);
        cyberGroup.rotation.y = -0.18 + curPointerX * 0.2;
        updatePacketInstances(cyberInstanced, cyberPackets, elapsed);
      } else if (s.activeTrack === 'networking') {
        targetCamPos.set(curPointerX * 0.45, 0.35 + curPointerY * 0.3, 7.2 * distFactor);
        netGroup.rotation.y = 0.15 + Math.sin(elapsed * 0.25) * 0.08 + curPointerX * 0.22;
        updatePacketInstances(netInstanced, netPackets, elapsed);
      } else {
        targetCamPos.set(curPointerX * 0.4, 0.15 + curPointerY * 0.3, 7.0 * distFactor);
        aiGroup.rotation.y = -0.12 + curPointerX * 0.2;
        updatePacketInstances(aiInstanced, aiPackets, elapsed);
      }

      curCamPos.lerp(targetCamPos, lerp);
      camera.position.copy(curCamPos);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);

      if (!notifiedReady) {
        notifiedReady = true;
        onReady?.();
      }
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isVisible || document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      renderFrame(dt);
    };

    renderFrame(0);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [onContextLost, onReady, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full ${className}`}
      data-signal-webgl="true"
      data-view-mode={viewMode}
      data-track={activeTrack}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="Interactive 3D UNHACKABLE fiber-optic signal stream environment"
      />
    </div>
  );
}
