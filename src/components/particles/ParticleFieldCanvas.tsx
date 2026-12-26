import { useEffect, useRef } from 'react';

export interface ParticleFieldCanvasProps {
  theme: 'dark' | 'light';
  onReady?: () => void;
  onFailure?: () => void;
  className?: string;
}

const VERTEX_SHADER = `#version 300 es
in vec2 a_pos;
in vec3 a_color;
in float a_alpha;
in float a_size;
out vec3 v_color;
out float v_alpha;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
  gl_PointSize = a_size;
  v_color = a_color;
  v_alpha = a_alpha;
}`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform float u_round;
in vec3 v_color;
in float v_alpha;
out vec4 outColor;
void main() {
  float falloff = 1.0;
  if (u_round > 0.5) {
    vec2 offset = gl_PointCoord - vec2(0.5);
    float dist = length(offset) * 2.0;
    if (dist > 1.0) discard;
    falloff = pow(1.0 - dist, 1.8);
  }
  outColor = vec4(v_color, v_alpha * falloff);
}`;

const MAX_PARTICLES = 2600;
const MAX_EDGES = 120;
const FLOATS_PER_VERTEX = 7;

// Camera + world box (world units). The pointer is projected onto the z = 0 plane.
const CAM_Z = 4.2;
const FOCAL = 1.9;
const BOX_HALF_HEIGHT = 1.65;
const Z_MIN = -1.5;
const Z_MAX = 1.5;

const POINTER_RADIUS = 0.55;
const POINTER_PUSH = 0.34;
const LINK_DISTANCE = 0.36;
const RIPPLE_DURATION = 1.6;
const RIPPLE_MAX_RADIUS = 1.9;

type Rgb = readonly [number, number, number];

// Dark: electric blue -> cyan -> ice white. Light: cobalt -> blue -> cyan.
const DARK_PALETTE: readonly Rgb[] = [
  [0.145, 0.388, 0.922],
  [0.22, 0.741, 0.973],
  [0.859, 0.918, 0.996],
];
const DARK_HIGHLIGHT: Rgb = [0.859, 0.918, 0.996];
const LIGHT_PALETTE: readonly Rgb[] = [
  [0.114, 0.306, 0.847],
  [0.145, 0.388, 0.922],
  [0.008, 0.518, 0.78],
];
const LIGHT_HIGHLIGHT: Rgb = [0.0, 0.55, 0.92];
const DARK_LINE: Rgb = [0.22, 0.741, 0.973];
const LIGHT_LINE: Rgb = [0.114, 0.306, 0.847];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Interactive WebGL2 particle dot-cloud with pointer repulsion, glow and links.
 * All physics + projection run on the CPU and are uploaded each frame.
 */
export function ParticleFieldCanvas({
  theme,
  onReady,
  onFailure,
  className = '',
}: ParticleFieldCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  const callbacksRef = useRef({ onReady, onFailure });

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    callbacksRef.current = { onReady, onFailure };
  }, [onReady, onFailure]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) {
      callbacksRef.current.onFailure?.();
      return;
    }

    let vertexShader: WebGLShader | null = null;
    let fragmentShader: WebGLShader | null = null;
    let program: WebGLProgram | null = null;
    let particleBuffer: WebGLBuffer | null = null;
    let particleVao: WebGLVertexArrayObject | null = null;
    let lineBuffer: WebGLBuffer | null = null;
    let lineVao: WebGLVertexArrayObject | null = null;

    let finished = false;
    let running = false;
    let rafId = 0;
    let resizeRafId = 0;
    let touchTimer = 0;

    const deleteResources = () => {
      if (particleVao) gl.deleteVertexArray(particleVao);
      if (lineVao) gl.deleteVertexArray(lineVao);
      if (particleBuffer) gl.deleteBuffer(particleBuffer);
      if (lineBuffer) gl.deleteBuffer(lineBuffer);
      if (program) gl.deleteProgram(program);
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      particleVao = null;
      lineVao = null;
      particleBuffer = null;
      lineBuffer = null;
      program = null;
      vertexShader = null;
      fragmentShader = null;
    };

    const releaseContext = () => {
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext && !gl.isContextLost()) ext.loseContext();
    };

    const fail = () => {
      if (finished) return;
      finished = true;
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (touchTimer) window.clearTimeout(touchTimer);
      deleteResources();
      releaseContext();
      callbacksRef.current.onFailure?.();
    };

    const compileShader = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    vertexShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    fragmentShader = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    program = gl.createProgram();
    if (!vertexShader || !fragmentShader || !program) {
      fail();
      return;
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.bindAttribLocation(program, 0, 'a_pos');
    gl.bindAttribLocation(program, 1, 'a_color');
    gl.bindAttribLocation(program, 2, 'a_alpha');
    gl.bindAttribLocation(program, 3, 'a_size');
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    vertexShader = null;
    fragmentShader = null;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      fail();
      return;
    }

    const uRound = gl.getUniformLocation(program, 'u_round');

    particleBuffer = gl.createBuffer();
    particleVao = gl.createVertexArray();
    lineBuffer = gl.createBuffer();
    lineVao = gl.createVertexArray();
    if (!particleBuffer || !particleVao || !lineBuffer || !lineVao) {
      fail();
      return;
    }

    // Interleaved layout: x, y, r, g, b, a, size (stride 7 floats).
    const setupVao = (vao: WebGLVertexArrayObject, buffer: WebGLBuffer) => {
      const stride = FLOATS_PER_VERTEX * 4;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 2 * 4);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 5 * 4);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 6 * 4);
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    };
    setupVao(particleVao, particleBuffer);
    setupVao(lineVao, lineBuffer);

    // Simulation state
    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let aspect = 1;
    let halfWidth = BOX_HALF_HEIGHT;
    let particleCount = 0;
    let simTime = 0;
    let readySignaled = false;

    let basePositions = new Float32Array(0);
    let seeds = new Float32Array(0);
    let tones = new Float32Array(0);
    let particleData = new Float32Array(0);
    const lineData = new Float32Array(MAX_EDGES * 2 * FLOATS_PER_VERTEX);

    const worldX = new Float32Array(MAX_PARTICLES);
    const worldY = new Float32Array(MAX_PARTICLES);
    const ndcXArr = new Float32Array(MAX_PARTICLES);
    const ndcYArr = new Float32Array(MAX_PARTICLES);
    const nearIndices = new Int32Array(MAX_PARTICLES);

    const pointer = {
      ndcX: 0,
      ndcY: 0,
      targetX: 0,
      targetY: 0,
      active: false,
      presence: 0,
    };
    let ripple: { x: number; y: number; start: number } | null = null;

    const seedParticles = () => {
      const count = clamp(Math.round((cssWidth * cssHeight) / 520), 420, MAX_PARTICLES);
      particleCount = count;
      basePositions = new Float32Array(count * 3);
      seeds = new Float32Array(count * 4);
      tones = new Float32Array(count);
      particleData = new Float32Array(count * FLOATS_PER_VERTEX);

      for (let i = 0; i < count; i++) {
        basePositions[i * 3] = (Math.random() * 2 - 1) * halfWidth;
        basePositions[i * 3 + 1] = (Math.random() * 2 - 1) * BOX_HALF_HEIGHT;
        basePositions[i * 3 + 2] = Z_MIN + 0.2 + Math.random() * (Z_MAX - Z_MIN - 0.4);
        for (let s = 0; s < 4; s++) {
          seeds[i * 4 + s] = Math.random() * Math.PI * 2;
        }
        tones[i] = Math.random();
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, particleData.byteLength, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    };

    const applyResize = () => {
      const nextWidth = Math.max(1, container.clientWidth);
      const nextHeight = Math.max(1, container.clientHeight);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        particleCount > 0 &&
        nextWidth === cssWidth &&
        nextHeight === cssHeight &&
        nextDpr === dpr
      ) {
        return;
      }
      cssWidth = nextWidth;
      cssHeight = nextHeight;
      dpr = nextDpr;

      const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
      const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      gl.viewport(0, 0, pixelWidth, pixelHeight);

      aspect = cssWidth / cssHeight;
      halfWidth = BOX_HALF_HEIGHT * aspect;
      seedParticles();
    };

    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, lineData.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    applyResize();

    const toNdc = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const pad = 28;
      const inside =
        rect.width > 0 &&
        rect.height > 0 &&
        clientX >= rect.left - pad &&
        clientX <= rect.right + pad &&
        clientY >= rect.top - pad &&
        clientY <= rect.bottom + pad;
      return {
        inside,
        x: clamp(((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1, -1, 1),
        y: clamp(1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2, -1, 1),
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      const p = toNdc(event.clientX, event.clientY);
      pointer.targetX = p.x;
      pointer.targetY = p.y;
      pointer.active = p.inside;
    };

    const onPointerDown = (event: PointerEvent) => {
      const p = toNdc(event.clientX, event.clientY);
      pointer.targetX = p.x;
      pointer.targetY = p.y;
      pointer.active = p.inside;
      if (!p.inside) return;
      ripple = {
        x: p.x * aspect * (CAM_Z / FOCAL),
        y: p.y * (CAM_Z / FOCAL),
        start: simTime,
      };
      // Touch pointers never send a window-level leave, so fade them shortly after.
      if (event.pointerType !== 'mouse') {
        if (touchTimer) window.clearTimeout(touchTimer);
        touchTimer = window.setTimeout(() => {
          touchTimer = 0;
          pointer.active = false;
        }, 1200);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerCancel = () => {
      pointer.active = false;
    };

    const renderFrame = (dt: number) => {
      const isLight = themeRef.current === 'light';
      const palette = isLight ? LIGHT_PALETTE : DARK_PALETTE;
      const highlight = isLight ? LIGHT_HIGHLIGHT : DARK_HIGHLIGHT;
      const lineColor = isLight ? LIGHT_LINE : DARK_LINE;

      // Frame-rate independent exponential smoothing.
      const pointerLerp = 1 - Math.exp(-dt * 10);
      pointer.ndcX += (pointer.targetX - pointer.ndcX) * pointerLerp;
      pointer.ndcY += (pointer.targetY - pointer.ndcY) * pointerLerp;
      const presenceTarget = pointer.active ? 1 : 0;
      pointer.presence += (presenceTarget - pointer.presence) * (1 - Math.exp(-dt * 6));

      const pointerOn = pointer.presence > 0.01;
      const ptrWorldX = pointer.ndcX * aspect * (CAM_Z / FOCAL);
      const ptrWorldY = pointer.ndcY * (CAM_Z / FOCAL);

      let rippleAge = Infinity;
      if (ripple) {
        rippleAge = simTime - ripple.start;
        if (rippleAge > RIPPLE_DURATION) ripple = null;
      }

      const boundX = halfWidth + 0.22;
      const boundY = BOX_HALF_HEIGHT + 0.22;
      const spanX = boundX * 2;
      const spanY = boundY * 2;
      const radiusSq = POINTER_RADIUS * POINTER_RADIUS;
      const linkDistSq = LINK_DISTANCE * LINK_DISTANCE;
      const zSpan = Z_MAX - Z_MIN;

      let nearCount = 0;
      let dataIndex = 0;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const i4 = i * 4;
        const s0 = seeds[i4];
        const s1 = seeds[i4 + 1];
        const s2 = seeds[i4 + 2];
        const s3 = seeds[i4 + 3];

        // Layered sine drift with per-particle seeds.
        const baseX = basePositions[i3];
        const baseY = basePositions[i3 + 1];
        const baseZ = basePositions[i3 + 2];
        let x = baseX + Math.sin(simTime * 0.21 + s0) * 0.14 + Math.sin(simTime * 0.47 + s1) * 0.05;
        let y = baseY + Math.cos(simTime * 0.18 + s1) * 0.12 + Math.sin(simTime * 0.39 + s2) * 0.05;
        let z = baseZ + Math.sin(simTime * 0.16 + s2) * 0.18 + Math.cos(simTime * 0.29 + s3) * 0.06;

        // Soft wrap at the box edges so the field never empties.
        if (x > boundX) x -= spanX;
        else if (x < -boundX) x += spanX;
        if (y > boundY) y -= spanY;
        else if (y < -boundY) y += spanY;
        if (z > Z_MAX) z -= zSpan;
        else if (z < Z_MIN) z += zSpan;

        const driftX = x;
        const driftY = y;
        let boost = 0;

        if (pointerOn) {
          const dx = driftX - ptrWorldX;
          const dy = driftY - ptrWorldY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq && distSq > 0.000001) {
            const dist = Math.sqrt(distSq);
            const fall = 1 - dist / POINTER_RADIUS;
            boost = fall * fall * pointer.presence;
            const push = boost * POINTER_PUSH;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          }
        }

        if (ripple) {
          const age = rippleAge / RIPPLE_DURATION;
          const rdx = driftX - ripple.x;
          const rdy = driftY - ripple.y;
          const rd = Math.hypot(rdx, rdy);
          const ringRadius = age * RIPPLE_MAX_RADIUS;
          const ringFall = 1 - Math.min(1, Math.abs(rd - ringRadius) / 0.32);
          if (ringFall > 0 && rd > 0.0001) {
            const f = ringFall * ringFall * (1 - age);
            boost = Math.min(1.2, boost + f);
            const push = f * 0.42;
            x += (rdx / rd) * push;
            y += (rdy / rd) * push;
          } else if (rd < 0.5) {
            const f = (1 - rd / 0.5) * Math.max(0, 1 - age * 4);
            boost = Math.min(1.2, boost + f);
          }
        }

        const depth01 = (z - Z_MIN) / zSpan;
        const scale = FOCAL / (CAM_Z - z);
        const ndcX = (x * scale) / aspect;
        const ndcY = y * scale;
        const twinkle = 0.8 + 0.2 * Math.sin(simTime * 1.4 + s3);

        const tone = tones[i];
        const color = isLight
          ? tone < 0.42
            ? palette[0]
            : tone < 0.78
              ? palette[1]
              : palette[2]
          : tone < 0.45
            ? palette[0]
            : tone < 0.8
              ? palette[1]
              : palette[2];

        const glow = Math.min(1, boost) * 0.65;
        const r = color[0] + (highlight[0] - color[0]) * glow;
        const g = color[1] + (highlight[1] - color[1]) * glow;
        const b = color[2] + (highlight[2] - color[2]) * glow;

        const baseAlpha = isLight ? 0.24 + depth01 * 0.4 : 0.34 + depth01 * 0.5;
        const alpha = Math.min(1, baseAlpha * twinkle + boost * (isLight ? 0.4 : 0.55));
        const size = isLight
          ? (2.0 + depth01 * 3.8 + Math.min(1, boost) * 2.6) * twinkle * dpr
          : (1.8 + depth01 * 3.6 + Math.min(1, boost) * 2.6) * twinkle * dpr;

        worldX[i] = x;
        worldY[i] = y;
        ndcXArr[i] = ndcX;
        ndcYArr[i] = ndcY;

        if (pointerOn) {
          const dx = driftX - ptrWorldX;
          const dy = driftY - ptrWorldY;
          if (dx * dx + dy * dy < radiusSq) {
            nearIndices[nearCount++] = i;
          }
        }

        particleData[dataIndex++] = ndcX;
        particleData[dataIndex++] = ndcY;
        particleData[dataIndex++] = r;
        particleData[dataIndex++] = g;
        particleData[dataIndex++] = b;
        particleData[dataIndex++] = alpha;
        particleData[dataIndex++] = size;
      }

      // Faint links between nearby dots inside the pointer radius.
      let lineIndex = 0;
      let edgeCount = 0;
      if (pointerOn) {
        const lineAlpha = (isLight ? 0.36 : 0.34) * pointer.presence;
        for (let a = 0; a < nearCount && edgeCount < MAX_EDGES; a++) {
          const ia = nearIndices[a];
          for (let b = a + 1; b < nearCount && edgeCount < MAX_EDGES; b++) {
            const ib = nearIndices[b];
            const ddx = worldX[ia] - worldX[ib];
            const ddy = worldY[ia] - worldY[ib];
            const dSq = ddx * ddx + ddy * ddy;
            if (dSq > linkDistSq) continue;
            const fall = 1 - Math.sqrt(dSq) / LINK_DISTANCE;
            const alpha = lineAlpha * fall * fall;

            lineData[lineIndex++] = ndcXArr[ia];
            lineData[lineIndex++] = ndcYArr[ia];
            lineData[lineIndex++] = lineColor[0];
            lineData[lineIndex++] = lineColor[1];
            lineData[lineIndex++] = lineColor[2];
            lineData[lineIndex++] = alpha;
            lineData[lineIndex++] = 1;

            lineData[lineIndex++] = ndcXArr[ib];
            lineData[lineIndex++] = ndcYArr[ib];
            lineData[lineIndex++] = lineColor[0];
            lineData[lineIndex++] = lineColor[1];
            lineData[lineIndex++] = lineColor[2];
            lineData[lineIndex++] = alpha;
            lineData[lineIndex++] = 1;
            edgeCount++;
          }
        }
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      if (isLight) {
        // Separate alpha blend so translucent dots composite correctly over the page.
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      }
      gl.useProgram(program);

      gl.uniform1f(uRound, 1);
      gl.bindVertexArray(particleVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, particleData);
      gl.drawArrays(gl.POINTS, 0, particleCount);

      if (edgeCount > 0) {
        gl.uniform1f(uRound, 0);
        gl.bindVertexArray(lineVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, lineData.subarray(0, lineIndex));
        gl.drawArrays(gl.LINES, 0, edgeCount * 2);
      }

      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);

      if (!readySignaled) {
        readySignaled = true;
        callbacksRef.current.onReady?.();
      }
    };

    let lastTime = 0;

    const frame = (now: number) => {
      rafId = 0;
      if (!running || finished) return;
      const dt = lastTime > 0 ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;
      simTime += dt;
      renderFrame(dt);
      if (!running || finished) return;
      rafId = requestAnimationFrame(frame);
    };

    let visible = true;

    const syncRunning = () => {
      if (finished) return;
      const shouldRun = visible && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        lastTime = 0;
        rafId = requestAnimationFrame(frame);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (resizeRafId || finished) return;
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        if (finished) return;
        applyResize();
      });
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        syncRunning();
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => syncRunning();
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      fail();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });

    syncRunning();

    return () => {
      finished = true;
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      if (touchTimer) window.clearTimeout(touchTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointercancel', onPointerCancel);
      deleteResources();
      releaseContext();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none relative h-full w-full ${className}`}
      data-particle-webgl="true"
    >
      <canvas ref={canvasRef} className="pointer-events-none block h-full w-full" aria-hidden="true" />
    </div>
  );
}

export default ParticleFieldCanvas;
