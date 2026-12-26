import { useEffect, useRef } from 'react';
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

interface GlobeArc {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  lift: number;
  speed: number;
  phase: number;
}

interface OrbitSpec {
  tiltX: number;
  tiltZ: number;
  radiusScale: number;
  count: number;
  speed: number;
  dashed: boolean;
}

interface RelayNode {
  orbitIndex: number;
  baseAngle: number;
  speed: number;
  size: number;
  phase: number;
  isSatellite: boolean;
}

/**
 * Draws a miniature grey-and-white satellite oriented toward the globe center:
 * solar wing panels with grid dividers, metallic body, antenna dish, and blinking beacon.
 */
function drawMiniSatellite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleToCenter: number,
  scale: number,
  alpha: number,
  isLight: boolean,
  focusBoost: number,
  blink: number,
  glint: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleToCenter + Math.PI / 2);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0.22, Math.min(1, alpha));

  const wingFill = isLight ? '#64748B' : '#94A3B8';
  const wingEdge = isLight ? '#334155' : '#E2E8F0';
  const bodyFill = isLight ? '#1E293B' : '#F8FAFC';
  const bodyShade = isLight ? '#475569' : '#CBD5E1';
  const glintFill = isLight ? '#FFFFFF' : '#FFFFFF';
  const mastStroke = isLight ? '#475569' : '#CBD5E1';

  // Left and right solar wing trusses.
  ctx.strokeStyle = mastStroke;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-9.5, 0);
  ctx.lineTo(9.5, 0);
  ctx.stroke();

  // Solar wing panels (grey metallic with subtle white glint).
  ctx.fillStyle = wingFill;
  ctx.strokeStyle = wingEdge;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.rect(-10.5, -2.4, 7, 4.8);
  ctx.rect(3.5, -2.4, 7, 4.8);
  ctx.fill();
  ctx.stroke();

  // Solar cell divider lines.
  ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.45)' : 'rgba(15,23,42,0.55)';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(-8.1, -2.4);
  ctx.lineTo(-8.1, 2.4);
  ctx.moveTo(-5.8, -2.4);
  ctx.lineTo(-5.8, 2.4);
  ctx.moveTo(5.8, -2.4);
  ctx.lineTo(5.8, 2.4);
  ctx.moveTo(8.1, -2.4);
  ctx.lineTo(8.1, 2.4);
  ctx.stroke();

  // Animated solar panel glint band.
  if (glint > 0.65 || focusBoost > 0.25) {
    ctx.fillStyle = glintFill;
    ctx.globalAlpha = Math.max(0.22, Math.min(0.65, (glint - 0.55) * 0.9 + focusBoost * 0.3));
    ctx.fillRect(-9.2, -2, 1.8, 4);
    ctx.fillRect(4.8, -2, 1.8, 4);
    ctx.globalAlpha = Math.max(0.22, Math.min(1, alpha));
  }

  // Central satellite bus (crisp white/grey faceted chassis).
  ctx.fillStyle = bodyFill;
  ctx.strokeStyle = bodyShade;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.rect(-2.4, -2.8, 4.8, 5.6);
  ctx.fill();
  ctx.stroke();

  // Subtle darker side facet for 3D depth.
  ctx.fillStyle = bodyShade;
  ctx.fillRect(0.2, -2.5, 2, 5);

  // Dish mast pointing inward toward the globe (+y after rotation).
  ctx.strokeStyle = mastStroke;
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(0, 2.8);
  ctx.lineTo(0, 5);
  ctx.stroke();

  // Parabolic dish arc facing the planet.
  ctx.strokeStyle = bodyFill;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(0, 5.9, 2.1, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Tiny blinking grey/white status strobe beacon on top mast.
  ctx.fillStyle = blink > 0.55 || focusBoost > 0.3 ? '#FFFFFF' : '#94A3B8';
  ctx.beginPath();
  ctx.arc(0, -4.1, blink > 0.72 || focusBoost > 0.3 ? 1.15 : 0.75, 0, Math.PI * 2);
  ctx.fill();

  if (blink > 0.72 || focusBoost > 0.3) {
    ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.4)' : 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.arc(0, -4.1, 2.2 + focusBoost * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const BUCKET_COUNT = 8;
const ARC_SEGMENTS = 22;
const RIPPLE_DURATION = 1.15;

const DARK_BUCKETS = [
  'rgba(148, 163, 184, 0.14)',
  'rgba(148, 163, 184, 0.26)',
  'rgba(125, 211, 252, 0.36)',
  'rgba(56, 189, 248, 0.50)',
  'rgba(125, 211, 252, 0.66)',
  'rgba(226, 232, 240, 0.78)',
  'rgba(241, 245, 249, 0.90)',
  'rgba(255, 255, 255, 0.98)',
] as const;

const LIGHT_BUCKETS = [
  'rgba(9, 11, 16, 0.10)',
  'rgba(62, 70, 86, 0.22)',
  'rgba(2, 132, 199, 0.34)',
  'rgba(2, 132, 199, 0.46)',
  'rgba(3, 105, 161, 0.58)',
  'rgba(15, 23, 42, 0.68)',
  'rgba(2, 132, 199, 0.82)',
  'rgba(9, 11, 16, 0.92)',
] as const;

const ORBITS: readonly OrbitSpec[] = [
  { tiltX: 1.18, tiltZ: -0.32, radiusScale: 1.14, count: 120, speed: 0.24, dashed: false },
  { tiltX: 1.32, tiltZ: 0.52, radiusScale: 1.24, count: 108, speed: -0.17, dashed: true },
  { tiltX: 0.86, tiltZ: 0.18, radiusScale: 1.33, count: 96, speed: 0.13, dashed: false },
  { tiltX: 1.44, tiltZ: -0.78, radiusScale: 1.42, count: 84, speed: -0.11, dashed: true },
];

/** Deterministic PRNG so the sculpted relief, nodes, and arcs stay consistent. */
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Smooth 3D harmonic relief approximating continental/network density bands. */
function surfaceElevation(x: number, y: number, z: number): number {
  const n1 = Math.sin(x * 3.1 + z * 2.4) * Math.cos(y * 2.8 - z * 1.9);
  const n2 = Math.sin(z * 5.2 - x * 3.8 + y * 2.2) * 0.5;
  const n3 = Math.cos(x * 6.5 + y * 5.1) * 0.28;
  return Math.max(0, Math.min(1, 0.46 + (n1 + n2 + n3) * 0.36));
}

function rotatePoint(
  x: number,
  y: number,
  z: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number,
): [number, number, number] {
  const rx = x * cosY + z * sinY;
  const rz1 = -x * sinY + z * cosY;
  const ry = y * cosX - rz1 * sinX;
  const rz = y * sinX + rz1 * cosX;
  return [rx, ry, rz];
}

function rotateOrbitPoint(
  angle: number,
  radius: number,
  tiltX: number,
  tiltZ: number,
): [number, number, number] {
  const x0 = Math.cos(angle) * radius;
  const z0 = Math.sin(angle) * radius;

  // Tilt around X, then Z.
  const cx = Math.cos(tiltX);
  const sx = Math.sin(tiltX);
  const y1 = -z0 * sx;
  const z1 = z0 * cx;

  const cz = Math.cos(tiltZ);
  const sz = Math.sin(tiltZ);
  return [x0 * cz - y1 * sz, x0 * sz + y1 * cz, z1];
}

/**
 * Dense 3D point-cloud globe with:
 * - Sculpted harmonic surface relief (bright crests & faint deep troughs)
 * - Multi-hop curved signal arcs with traveling packets and surface beacons
 * - Complex 4-shell external orbital mesh: counter-rotating tracks, relay
 *   satellites, dynamic cross-shell links, globe downlinks & packet traffic
 * - Pointer repulsion + spring return and click/tap radial shockwave
 */
export function SignalStreamCanvas({
  activeTrack,
  scrollProgress,
  theme,
  reducedMotion,
  isMobile = false,
  onReady,
  className = '',
}: SignalStreamCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef({
    scrollProgress,
    isLight: theme === 'light',
    reducedMotion,
    activeTrack,
  });
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current.scrollProgress = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    stateRef.current.isLight = theme === 'light';
    redrawRef.current?.();
  }, [theme]);

  useEffect(() => {
    stateRef.current.reducedMotion = reducedMotion;
    redrawRef.current?.();
  }, [reducedMotion]);

  useEffect(() => {
    stateRef.current.activeTrack = activeTrack;
  }, [activeTrack]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = isMobile ? 2800 : 5600;
    const repelRadius = isMobile ? 72 : 112;
    const repelStrength = 4.8;
    const spring = 0.085;
    const damping = 0.8;

    const rand = seededRandom(202703);

    // Precompute sculpted Fibonacci-sphere cloud + subtle interior core dust.
    const ux = new Float32Array(count);
    const uy = new Float32Array(count);
    const uz = new Float32Array(count);
    const pSize = new Float32Array(count);
    const pShell = new Float32Array(count);
    const pElev = new Float32Array(count);
    const ox = new Float32Array(count);
    const oy = new Float32Array(count);
    const vx = new Float32Array(count);
    const vy = new Float32Array(count);

    const surfaceCount = Math.floor(count * 0.88);
    for (let i = 0; i < count; i++) {
      if (i < surfaceCount) {
        const y = 1 - (i / (surfaceCount - 1)) * 2;
        const ringR = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = GOLDEN_ANGLE * i + (rand() - 0.5) * 0.07;
        const x = Math.cos(theta) * ringR;
        const z = Math.sin(theta) * ringR;
        const elev = surfaceElevation(x, y, z);

        ux[i] = x;
        uy[i] = y;
        uz[i] = z;
        pElev[i] = elev;
        pShell[i] = 0.96 + elev * 0.065 + (rand() - 0.5) * 0.015;
        pSize[i] = isMobile
          ? 0.54 + elev * 0.42 + rand() * 0.16
          : 0.56 + elev * 0.52 + rand() * 0.18;
      } else {
        const y = rand() * 2 - 1;
        const ringR = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = rand() * Math.PI * 2;
        ux[i] = Math.cos(theta) * ringR;
        uy[i] = y;
        uz[i] = Math.sin(theta) * ringR;
        pElev[i] = 0.25 + rand() * 0.25;
        pShell[i] = 0.48 + Math.cbrt(rand()) * 0.42;
        pSize[i] = isMobile ? 0.44 + rand() * 0.26 : 0.46 + rand() * 0.3;
      }
    }

    // Surface anchor nodes & multi-hop curved signal arcs.
    const nodeCount = isMobile ? 10 : 16;
    const nodes: Array<[number, number, number]> = [];
    for (let i = 0; i < nodeCount; i++) {
      const y = rand() * 1.48 - 0.74;
      const ringR = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = (i / nodeCount) * Math.PI * 2 + (rand() - 0.5) * 0.34;
      nodes.push([Math.cos(theta) * ringR, y, Math.sin(theta) * ringR]);
    }

    const arcs: GlobeArc[] = [];
    const arcCount = isMobile ? 8 : 14;
    for (let i = 0; i < arcCount; i++) {
      const a = nodes[i % nodeCount];
      const b = nodes[(i + 2 + Math.floor(rand() * 4)) % nodeCount];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      arcs.push({
        ax: a[0],
        ay: a[1],
        az: a[2],
        bx: b[0],
        by: b[1],
        bz: b[2],
        lift: 0.2 + Math.min(0.45, dist * 0.25),
        speed: 0.18 + rand() * 0.22,
        phase: rand(),
      });
    }

    // External constellation of orbital relay nodes + miniature grey/white satellites.
    const relayCount = isMobile ? 12 : 20;
    const relays: RelayNode[] = [];
    for (let i = 0; i < relayCount; i++) {
      const orbitIndex = i % ORBITS.length;
      const orbit = ORBITS[orbitIndex];
      const isSatellite = i % (isMobile ? 3 : 2) === 0 && i < (isMobile ? 12 : 14);
      relays.push({
        orbitIndex,
        baseAngle: (i / relayCount) * Math.PI * 2 * 1.7 + rand() * 0.9,
        speed: orbit.speed * (1.2 + rand() * 0.85),
        size: isMobile ? 1.5 + rand() * 0.9 : 1.7 + rand() * 1.2,
        phase: rand() * Math.PI * 2,
        isSatellite,
      });
    }

    // Reusable buffers for projected surface nodes & external relay nodes.
    const nodeScreenX = new Float32Array(nodeCount);
    const nodeScreenY = new Float32Array(nodeCount);
    const nodeWorldZ = new Float32Array(nodeCount);

    const relayScreenX = new Float32Array(relayCount);
    const relayScreenY = new Float32Array(relayCount);
    const relayWorldX = new Float32Array(relayCount);
    const relayWorldY = new Float32Array(relayCount);
    const relayWorldZ = new Float32Array(relayCount);
    const relayFocus = new Float32Array(relayCount);

    // Reusable bucket buffers so all dots render in only 8 ctx.fill() calls per frame.
    const bx: number[][] = Array.from({ length: BUCKET_COUNT }, () => []);
    const by: number[][] = Array.from({ length: BUCKET_COUNT }, () => []);
    const br: number[][] = Array.from({ length: BUCKET_COUNT }, () => []);

    let width = 1;
    let height = 1;
    let dpr = 1;
    let isVisible = true;
    let signaledReady = false;
    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;
    let touchTimer = 0;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    let ripple: { x: number; y: number; start: number } | null = null;

    const resize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (dtRatio: number) => {
      const s = stateRef.current;
      const t = s.reducedMotion ? 0 : elapsed;

      tiltX += (targetTiltX - tiltX) * 0.05 * dtRatio;
      tiltY += (targetTiltY - tiltY) * 0.05 * dtRatio;

      const cx = isMobile ? width * 0.78 : width * 0.69 + tiltX * 10;
      const cy = isMobile
        ? height * 0.34
        : height * 0.43 + tiltY * 7 - s.scrollProgress * 40;
      const radius = isMobile
        ? Math.min(width * 0.48, height * 0.28)
        : Math.min(width * 0.19, height * 0.32);

      const rotY = t * 0.22 + tiltX * 0.35;
      const rotX = 0.24 + tiltY * 0.22;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Sweeping telemetry latitude wave (-1.15 -> +1.15).
      const scanY = s.reducedMotion ? 9 : ((t * 0.32) % 2.4) - 1.2;

      let rippleAge = -1;
      if (ripple && !s.reducedMotion) {
        rippleAge = (elapsed - ripple.start) / RIPPLE_DURATION;
        if (rippleAge > 1) ripple = null;
      }
      const rippleRadius = ripple ? rippleAge * radius * 1.65 : 0;

      // Key light direction matching the hero editorial contrast.
      const lx = -0.45;
      const ly = -0.38;
      const lz = 0.81;

      const damp = Math.pow(damping, dtRatio);
      const repelRadiusSq = repelRadius * repelRadius;

      for (let k = 0; k < BUCKET_COUNT; k++) {
        bx[k].length = 0;
        by[k].length = 0;
        br[k].length = 0;
      }

      ctx.clearRect(0, 0, width, height);

      // Soft radial core aura behind the globe and inner orbital shells.
      const aura = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius * 1.65);
      if (s.isLight) {
        aura.addColorStop(0, 'rgba(37, 99, 235, 0.11)');
        aura.addColorStop(0.5, 'rgba(14, 165, 233, 0.05)');
        aura.addColorStop(1, 'rgba(250, 251, 253, 0)');
      } else {
        aura.addColorStop(0, 'rgba(56, 189, 248, 0.13)');
        aura.addColorStop(0.5, 'rgba(37, 99, 235, 0.06)');
        aura.addColorStop(1, 'rgba(5, 8, 15, 0)');
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // 4-shell tilted orbital tracks + fine telemetry dots + tick marks.
      for (let oi = 0; oi < ORBITS.length; oi++) {
        const orbit = ORBITS[oi];
        const orbitR = radius * orbit.radiusScale;
        ctx.save();
        if (orbit.dashed) ctx.setLineDash([4, 7]);
        ctx.strokeStyle = s.isLight
          ? `rgba(29, 78, 216, ${(0.14 - oi * 0.018).toFixed(3)})`
          : `rgba(125, 211, 252, ${(0.14 - oi * 0.018).toFixed(3)})`;
        ctx.lineWidth = oi === 0 ? 1.05 : 0.85;
        ctx.beginPath();
        const trackSegs = 84;
        for (let seg = 0; seg <= trackSegs; seg++) {
          const ang = (seg / trackSegs) * Math.PI * 2;
          const [ox0, oy0, oz0] = rotateOrbitPoint(ang, orbitR, orbit.tiltX, orbit.tiltZ);
          const [rx, ry] = rotatePoint(ox0, oy0, oz0, 1, 0, cosX, sinX);
          const sx = cx + rx;
          const sy = cy + ry;
          if (seg === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();

        // Subtle outer calibration ticks on the widest ring.
        if (oi === 2) {
          const tickCount = 24;
          ctx.strokeStyle = s.isLight
            ? 'rgba(29, 78, 216, 0.22)'
            : 'rgba(125, 211, 252, 0.24)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          for (let tk = 0; tk < tickCount; tk++) {
            const ang = (tk / tickCount) * Math.PI * 2 + t * 0.06;
            const [ax0, ay0, az0] = rotateOrbitPoint(ang, orbitR - 3, orbit.tiltX, orbit.tiltZ);
            const [bx0, by0, bz0] = rotateOrbitPoint(ang, orbitR + 4, orbit.tiltX, orbit.tiltZ);
            const [arx, ary] = rotatePoint(ax0, ay0, az0, 1, 0, cosX, sinX);
            const [brx, bry] = rotatePoint(bx0, by0, bz0, 1, 0, cosX, sinX);
            ctx.moveTo(cx + arx, cy + ary);
            ctx.lineTo(cx + brx, cy + bry);
          }
          ctx.stroke();
        }

        const dotCount = isMobile ? Math.floor(orbit.count * 0.6) : orbit.count;
        for (let d = 0; d < dotCount; d++) {
          const ang = (d / dotCount) * Math.PI * 2 + t * orbit.speed;
          const [ox0, oy0, oz0] = rotateOrbitPoint(ang, orbitR, orbit.tiltX, orbit.tiltZ);
          const [rx, ry, rz] = rotatePoint(ox0, oy0, oz0, 1, 0, cosX, sinX);
          const depth01 = Math.max(0, Math.min(1, (rz / orbitR) * 0.5 + 0.5));
          const bucket = Math.min(
            BUCKET_COUNT - 1,
            Math.max(0, Math.floor((0.14 + depth01 * 0.54) * BUCKET_COUNT)),
          );
          bx[bucket].push(cx + rx);
          by[bucket].push(cy + ry);
          br[bucket].push(0.4 + depth01 * 0.52);
        }
      }

      // Main dense sculpted point cloud.
      for (let i = 0; i < count; i++) {
        const shell = pShell[i];
        const elev = pElev[i];

        const [rx, ry, rz] = rotatePoint(ux[i], uy[i], uz[i], cosY, sinY, cosX, sinX);
        const homeX = cx + rx * radius * shell;
        const homeY = cy + ry * radius * shell;

        let dispX = ox[i];
        let dispY = oy[i];
        let velX = vx[i];
        let velY = vy[i];
        let rippleBoost = 0;

        if (!s.reducedMotion) {
          if (pointer.active) {
            const dx = homeX + dispX - pointer.x;
            const dy = homeY + dispY - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < repelRadiusSq && distSq > 0.001) {
              const dist = Math.sqrt(distSq);
              const fall = 1 - dist / repelRadius;
              const depthPush = rz > 0 ? 1 : 0.55;
              const force = fall * repelStrength * depthPush * dtRatio;
              velX += (dx / dist) * force;
              velY += (dy / dist) * force;
            }
          }

          if (ripple) {
            const rdx = homeX - ripple.x;
            const rdy = homeY - ripple.y;
            const rd = Math.hypot(rdx, rdy);
            const band = 1 - Math.min(1, Math.abs(rd - rippleRadius) / 30);
            if (band > 0 && rd > 0.001) {
              const push = band * band * (1 - rippleAge) * 4.2 * dtRatio;
              velX += (rdx / rd) * push;
              velY += (rdy / rd) * push;
              rippleBoost = band * (1 - rippleAge);
            }
          }

          velX += -dispX * spring * dtRatio;
          velY += -dispY * spring * dtRatio;
          velX *= damp;
          velY *= damp;
          dispX += velX * dtRatio;
          dispY += velY * dtRatio;
        } else {
          dispX = 0;
          dispY = 0;
          velX = 0;
          velY = 0;
        }

        ox[i] = dispX;
        oy[i] = dispY;
        vx[i] = velX;
        vy[i] = velY;

        const drawX = homeX + dispX;
        const drawY = homeY + dispY;
        const disp = Math.hypot(dispX, dispY);
        const boost = Math.min(1, disp / 22 + rippleBoost * 0.9);

        const scanDist = Math.abs(ry - scanY);
        const scanGlow = rz > -0.15 ? Math.exp(-(scanDist * scanDist) * 34) * 0.36 : 0;

        const depth01 = (rz + 1) * 0.5;
        const diff = Math.max(0, rx * lx + ry * ly + rz * lz);
        const rim = rz > 0 ? Math.pow(1 - rz, 1.85) * 0.54 : 0;
        const shade =
          (shell < 0.92
            ? 0.12 + depth01 * 0.28
            : 0.05 + depth01 * 0.28 + elev * 0.34 + diff * 0.26 + rim + scanGlow) +
          boost * 0.52;

        const bucket = Math.min(BUCKET_COUNT - 1, Math.max(0, Math.floor(shade * BUCKET_COUNT)));
        const r = pSize[i] * (0.65 + depth01 * 0.45) + boost * 0.55 + scanGlow * 0.4;

        bx[bucket].push(drawX);
        by[bucket].push(drawY);
        br[bucket].push(r);
      }

      // Draw all batched dots (cloud + orbital tracks) in 8 fast fill calls.
      const palette = s.isLight ? LIGHT_BUCKETS : DARK_BUCKETS;
      for (let k = 0; k < BUCKET_COUNT; k++) {
        const xs = bx[k];
        if (xs.length === 0) continue;
        const ys = by[k];
        const rs = br[k];
        ctx.fillStyle = palette[k];
        ctx.beginPath();
        for (let j = 0; j < xs.length; j++) {
          const x = xs[j];
          const y = ys[j];
          const r = rs[j];
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // Project surface nodes once for beacons and satellite downlinks.
      for (let i = 0; i < nodeCount; i++) {
        const [rx, ry, rz] = rotatePoint(
          nodes[i][0],
          nodes[i][1],
          nodes[i][2],
          cosY,
          sinY,
          cosX,
          sinX,
        );
        nodeScreenX[i] = cx + rx * radius;
        nodeScreenY[i] = cy + ry * radius;
        nodeWorldZ[i] = rz;
      }

      // Project external relay constellation across all 4 orbital shells.
      const focusRadius = repelRadius * 1.4;
      for (let i = 0; i < relayCount; i++) {
        const relay = relays[i];
        const orbit = ORBITS[relay.orbitIndex];
        const orbitR = radius * orbit.radiusScale;
        const ang = relay.baseAngle + t * relay.speed;
        const [ox0, oy0, oz0] = rotateOrbitPoint(ang, orbitR, orbit.tiltX, orbit.tiltZ);
        const [rx, ry, rz] = rotatePoint(ox0, oy0, oz0, 1, 0, cosX, sinX);
        const sx = cx + rx;
        const sy = cy + ry;
        relayWorldX[i] = rx;
        relayWorldY[i] = ry;
        relayWorldZ[i] = rz;
        relayScreenX[i] = sx;
        relayScreenY[i] = sy;

        if (pointer.active && !s.reducedMotion) {
          const pd = Math.hypot(sx - pointer.x, sy - pointer.y);
          relayFocus[i] = pd < focusRadius ? 1 - pd / focusRadius : 0;
        } else {
          relayFocus[i] = 0;
        }
      }

      // Cross-shell external relay mesh links + live packet hops.
      const meshMaxDist = radius * 0.92;
      const meshMaxDistSq = meshMaxDist * meshMaxDist;
      const maxLinksPerRelay = 3;

      for (let i = 0; i < relayCount; i++) {
        let linked = 0;
        for (let j = i + 1; j < relayCount && linked < maxLinksPerRelay; j++) {
          const dx = relayWorldX[i] - relayWorldX[j];
          const dy = relayWorldY[i] - relayWorldY[j];
          const dz = relayWorldZ[i] - relayWorldZ[j];
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq > meshMaxDistSq) continue;

          const closeness = 1 - Math.sqrt(dSq) / meshMaxDist;
          const focusBoost = Math.max(relayFocus[i], relayFocus[j]);
          const depthVis = Math.max(
            0.2,
            Math.min(1, ((relayWorldZ[i] + relayWorldZ[j]) * 0.5) / radius * 0.45 + 0.55),
          );
          const alpha = (0.08 + closeness * 0.24 + focusBoost * 0.36) * depthVis;

          ctx.strokeStyle = s.isLight
            ? `rgba(29, 78, 216, ${alpha.toFixed(3)})`
            : focusBoost > 0.25
              ? `rgba(45, 212, 191, ${alpha.toFixed(3)})`
              : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.65 + focusBoost * 0.85;
          ctx.beginPath();
          ctx.moveTo(relayScreenX[i], relayScreenY[i]);
          ctx.lineTo(relayScreenX[j], relayScreenY[j]);
          ctx.stroke();

          // Traveling pulse packet on selected cross-shell links.
          if ((i + j) % 3 === 0) {
            const pU = (t * (0.45 + (i % 4) * 0.12) + i * 0.23 + j * 0.11) % 1;
            const px = relayScreenX[i] + (relayScreenX[j] - relayScreenX[i]) * pU;
            const py = relayScreenY[i] + (relayScreenY[j] - relayScreenY[i]) * pU;
            ctx.fillStyle = s.isLight
              ? `rgba(15, 118, 110, ${(0.72 * depthVis).toFixed(3)})`
              : `rgba(224, 242, 254, ${(0.88 * depthVis).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, 1.35 + focusBoost * 0.6, 0, Math.PI * 2);
            ctx.fill();
          }

          linked++;
        }
      }

      // Dynamic downlinks from external relays to the nearest front-facing surface node.
      const downlinkDist = radius * 0.85;
      for (let i = 0; i < relayCount; i++) {
        if (i % 2 !== 0 && relayFocus[i] < 0.15) continue;
        let bestIdx = -1;
        let bestDist = downlinkDist;
        for (let n = 0; n < nodeCount; n++) {
          if (nodeWorldZ[n] < 0) continue;
          const d = Math.hypot(
            relayScreenX[i] - nodeScreenX[n],
            relayScreenY[i] - nodeScreenY[n],
          );
          if (d < bestDist) {
            bestDist = d;
            bestIdx = n;
          }
        }
        if (bestIdx === -1) continue;

        const focusBoost = relayFocus[i];
        const alpha = (1 - bestDist / downlinkDist) * 0.26 + focusBoost * 0.28;
        ctx.save();
        ctx.setLineDash([2, 5]);
        ctx.strokeStyle = s.isLight
          ? `rgba(2, 132, 199, ${alpha.toFixed(3)})`
          : `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(relayScreenX[i], relayScreenY[i]);
        ctx.lineTo(nodeScreenX[bestIdx], nodeScreenY[bestIdx]);
        ctx.stroke();
        ctx.restore();

        // Tiny downlink packet pulse from relay down into the surface beacon.
        const u = (t * 0.55 + i * 0.31) % 1;
        const px = relayScreenX[i] + (nodeScreenX[bestIdx] - relayScreenX[i]) * u;
        const py = relayScreenY[i] + (nodeScreenY[bestIdx] - relayScreenY[i]) * u;
        ctx.fillStyle = s.isLight
          ? 'rgba(29, 78, 216, 0.82)'
          : 'rgba(45, 212, 191, 0.92)';
        ctx.beginPath();
        ctx.arc(px, py, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Curved multi-hop surface signal arcs + traveling packet heads.
      ctx.lineWidth = 1.05;
      for (let i = 0; i < arcs.length; i++) {
        const arc = arcs[i];
        const [arx, ary, arz] = rotatePoint(arc.ax, arc.ay, arc.az, cosY, sinY, cosX, sinX);
        const [brx, bry, brz] = rotatePoint(arc.bx, arc.by, arc.bz, cosY, sinY, cosX, sinX);
        const avgZ = (arz + brz) * 0.5;
        if (avgZ < -0.5) continue;

        const arcAlpha = Math.max(0.08, Math.min(0.46, (avgZ + 0.6) * 0.36));
        ctx.strokeStyle = s.isLight
          ? `rgba(29, 78, 216, ${arcAlpha.toFixed(3)})`
          : `rgba(56, 189, 248, ${arcAlpha.toFixed(3)})`;

        ctx.beginPath();
        for (let seg = 0; seg <= ARC_SEGMENTS; seg++) {
          const u = seg / ARC_SEGMENTS;
          let mx = arx + (brx - arx) * u;
          let my = ary + (bry - ary) * u;
          const mz = arz + (brz - arz) * u;
          const len = Math.hypot(mx, my, mz) || 1;
          const liftScale = 1 + Math.sin(u * Math.PI) * arc.lift;
          mx = (mx / len) * radius * liftScale;
          my = (my / len) * radius * liftScale;
          if (seg === 0) ctx.moveTo(cx + mx, cy + my);
          else ctx.lineTo(cx + mx, cy + my);
        }
        ctx.stroke();

        const headU = (t * arc.speed + arc.phase) % 1;
        let hx = arx + (brx - arx) * headU;
        let hy = ary + (bry - ary) * headU;
        const hz = arz + (brz - arz) * headU;
        const hLen = Math.hypot(hx, hy, hz) || 1;
        const hLift = 1 + Math.sin(headU * Math.PI) * arc.lift;
        hx = cx + (hx / hLen) * radius * hLift;
        hy = cy + (hy / hLen) * radius * hLift;

        ctx.fillStyle = s.isLight
          ? 'rgba(15, 118, 110, 0.92)'
          : 'rgba(224, 242, 254, 0.96)';
        ctx.beginPath();
        ctx.arc(hx, hy, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pulsing anchor beacons on front-facing surface nodes.
      for (let i = 0; i < nodeCount; i++) {
        const rz = nodeWorldZ[i];
        if (rz < -0.1) continue;
        const sx = nodeScreenX[i];
        const sy = nodeScreenY[i];
        const pulse = s.reducedMotion ? 0.5 : (Math.sin(t * 2.6 + i * 1.3) + 1) * 0.5;
        const vis = Math.min(1, rz + 0.15);

        ctx.strokeStyle = s.isLight
          ? `rgba(29, 78, 216, ${(0.32 * (1 - pulse) * vis).toFixed(3)})`
          : `rgba(56, 189, 248, ${(0.48 * (1 - pulse) * vis).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + pulse * 5.8, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = s.isLight
          ? `rgba(29, 78, 216, ${(0.88 * vis).toFixed(3)})`
          : `rgba(186, 230, 253, ${(0.95 * vis).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw external satellites (grey/white glyphs) and relay diamonds on top of mesh links.
      for (let i = 0; i < relayCount; i++) {
        const relay = relays[i];
        const sx = relayScreenX[i];
        const sy = relayScreenY[i];
        const focusBoost = relayFocus[i];
        const depthVis = Math.max(0.28, Math.min(1, relayWorldZ[i] / (radius * 1.4) * 0.5 + 0.65));
        const pulse = s.reducedMotion ? 0.45 : (Math.sin(t * 2.2 + relay.phase) + 1) * 0.5;

        if (relay.isSatellite) {
          const angleToCenter = Math.atan2(cy - sy, cx - sx);
          const blink = s.reducedMotion ? 0.5 : (Math.sin(t * 4.2 + relay.phase * 2.3) + 1) * 0.5;
          const glint = s.reducedMotion ? 0 : (Math.sin(t * 1.7 + relay.phase) + 1) * 0.5;
          const satScale = (isMobile ? 1.18 : 1.55) * (0.76 + depthVis * 0.34) + focusBoost * 0.35;
          drawMiniSatellite(
            ctx,
            sx,
            sy,
            angleToCenter,
            satScale,
            depthVis + focusBoost * 0.25,
            s.isLight,
            focusBoost,
            blink,
            glint,
          );
          continue;
        }

        if (depthVis > 0.55 || focusBoost > 0.2) {
          ctx.strokeStyle = s.isLight
            ? `rgba(71, 85, 105, ${((0.28 + focusBoost * 0.35) * (1 - pulse)).toFixed(3)})`
            : `rgba(226, 232, 240, ${((0.36 + focusBoost * 0.4) * (1 - pulse)).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(sx, sy, relay.size + 1.8 + pulse * 4.2 + focusBoost * 2.8, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Tiny crisp grey/white diamond glyph for secondary relay nodes.
        const sz = relay.size + focusBoost * 1.1;
        ctx.fillStyle = s.isLight
          ? focusBoost > 0.25
            ? `rgba(15, 23, 42, ${Math.min(1, depthVis + 0.2).toFixed(3)})`
            : `rgba(71, 85, 105, ${depthVis.toFixed(3)})`
          : focusBoost > 0.25
            ? `rgba(255, 255, 255, ${Math.min(1, depthVis + 0.25).toFixed(3)})`
            : `rgba(203, 213, 225, ${depthVis.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(sx, sy - sz);
        ctx.lineTo(sx + sz, sy);
        ctx.lineTo(sx, sy + sz);
        ctx.lineTo(sx - sz, sy);
        ctx.closePath();
        ctx.fill();
      }

      // Expanding click/tap shockwave ring.
      if (ripple && !s.reducedMotion) {
        ctx.strokeStyle = s.isLight
          ? `rgba(29, 78, 216, ${(0.36 * (1 - rippleAge)).toFixed(3)})`
          : `rgba(125, 211, 252, ${(0.45 * (1 - rippleAge)).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, rippleRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!signaledReady) {
        signaledReady = true;
        onReady?.();
      }
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const pad = 28;
      const inside =
        rect.width > 0 &&
        rect.height > 0 &&
        clientX >= rect.left - pad &&
        clientX <= rect.right + pad &&
        clientY >= rect.top - pad &&
        clientY <= rect.bottom + pad;

      pointer.active = inside;
      if (inside) {
        pointer.x = clientX - rect.left;
        pointer.y = clientY - rect.top;
      }

      targetTiltX = (clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetTiltY = (clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      if (pointer.active) {
        ripple = { x: pointer.x, y: pointer.y, start: elapsed };
      }
      if (e.pointerType !== 'mouse') {
        if (touchTimer) window.clearTimeout(touchTimer);
        touchTimer = window.setTimeout(() => {
          touchTimer = 0;
          pointer.active = false;
        }, 900);
      }
    };

    const clearPointer = () => {
      pointer.active = false;
    };

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible || document.hidden) {
        lastTime = 0;
        return;
      }

      const dtMs = lastTime > 0 ? Math.min(now - lastTime, 50) : 16.667;
      lastTime = now;
      elapsed += dtMs * 0.001;
      drawFrame(dtMs / 16.667);
    };

    resize();
    drawFrame(1);
    redrawRef.current = () => {
      if (stateRef.current.reducedMotion) drawFrame(1);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      drawFrame(1);
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(container);

    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('pointercancel', clearPointer, { passive: true });
      window.addEventListener('blur', clearPointer);
      document.addEventListener('pointerleave', clearPointer);
      rafId = requestAnimationFrame(render);
    }

    return () => {
      redrawRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      if (touchTimer) window.clearTimeout(touchTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointercancel', clearPointer);
      window.removeEventListener('blur', clearPointer);
      document.removeEventListener('pointerleave', clearPointer);
    };
  }, [isMobile, onReady, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none relative h-full w-full ${className}`}
      data-signal-point-cloud="true"
    >
      <canvas ref={canvasRef} className="pointer-events-none block h-full w-full" aria-hidden="true" />
    </div>
  );
}
