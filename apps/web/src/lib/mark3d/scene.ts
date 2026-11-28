/**
 * Runs the 3D mark on a canvas: drawing, the floating motion, moving the sun and
 * turning the ring. It is loaded only after the page is ready, and the flat logo
 * stays if anything here is unavailable.
 */
import { ECLIPSE_MS, HERO_PACE } from "../eclipse";
import { subscribeTheme, readTheme } from "../theme";
import { clampToReach, eclipseAt, HOME, project, rotation, shapeAt, transpose, unproject, type Frame, type Vec3 } from "./geometry";
import { drift, FLOAT_MS, limit, restingSun, settled, spring } from "./motion";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";

export interface Mark3D {
  /** Plays the eclipse once, then calls `done`. Asking again keeps one run. */
  playEclipse(done: () => void): void;
  /** True while the sun is in the visitor's hand or floating where they left it. */
  busy(): boolean;
  /** True once after a gesture that turned or moved the mark, so it is not also a tap. */
  consumeGesture(): boolean;
  destroy(): void;
}

export interface Mark3DOptions {
  canvas: HTMLCanvasElement;
  /** The round control that sits on the sun, for dragging and for the keyboard. */
  handle: HTMLButtonElement;
  /** The area around the canvas where a drag turns the ring. */
  surface: HTMLElement;
  still: boolean;
  /** A drag started or ended. */
  onGesture(active: boolean): void;
  onLost(): void;
  onRestore(): void;
}

const MAX_DPR = 2;
const STEP = 0.12;
const DRAG_SLOP = 6;
/** The mark rests a little turned, so its depth always shows. */
const REST_YAW = -0.24;
const REST_PITCH = -0.18;

const UNIFORMS = ["uSize", "uInverse", "uSun", "uSunRadius", "uBite", "uBob", "uEmber", "uPeri", "uDay"] as const;
type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function setUp(gl: WebGLRenderingContext): Uniforms | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  // One triangle that covers the whole canvas.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  return Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Uniforms;
}

/** "#ff9e6b" or "rgb(255, 158, 107)" as three numbers from 0 to 1. */
export function parseColor(value: string): [number, number, number] {
  const text = value.trim();
  if (text.startsWith("#") && text.length >= 7) {
    return [1, 3, 5].map((at) => parseInt(text.slice(at, at + 2), 16) / 255) as [number, number, number];
  }
  const parts = text.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [255, 158, 107];
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
}

export function createMark3D(options: Mark3DOptions): Mark3D | null {
  const { canvas, handle, surface, still } = options;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;
  let uniforms = setUp(gl);
  if (!uniforms) return null;

  const sun = restingSun();
  let radius = shapeAt(sun.position).radius;
  let bite = shapeAt(sun.position).bite;
  let mode: "home" | "drag" | "float" | "script" = "home";
  let target: Vec3 = { ...HOME };
  let floatUntil = 0;
  let script: { start: number; from: Vec3; done: () => void } | null = null;

  const turn = { yaw: REST_YAW, pitch: REST_PITCH, vyaw: 0, vpitch: 0 };
  const tilt = { yaw: 0, pitch: 0 };
  let turning: { id: number; x: number; y: number; yaw: number; pitch: number; moved: boolean; last: number } | null = null;
  let grab: { id: number; dx: number; dy: number; last: number; lx: number; ly: number; vx: number; vy: number } | null = null;
  let gestured = false;

  let width = 0;
  let height = 0;
  let ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  let request = 0;
  let previous = 0;
  let visible = true;
  let lost = false;
  let slow = 0;
  let frames = 0;
  let colors = { ember: [1, 0.62, 0.42], peri: [0.62, 0.67, 1], day: 0 };
  const started = performance.now();

  const readColors = () => {
    const style = getComputedStyle(canvas);
    colors = {
      ember: parseColor(style.getPropertyValue("--ember")),
      peri: parseColor(style.getPropertyValue("--peri")),
      day: readTheme() === "light" ? 1 : 0,
    };
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    // The layout size, not the size during an entrance animation.
    width = canvas.offsetWidth || box.width;
    height = canvas.offsetHeight || box.height;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  };

  const bobAt = (now: number) => (still ? 0 : 0.05 * Math.sin((now - started) / 1200));

  const frameAt = (now: number): Frame => ({ width, height, bob: bobAt(now), matrix: rotation(turn.yaw, turn.pitch) });

  /** Pointer position relative to the canvas, corrected for any CSS scaling. */
  const local = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * width, y: ((event.clientY - box.top) / box.height) * height };
  };

  function update(now: number, dt: number) {
    if (mode === "script" && script) {
      const elapsed = (now - script.start) / HERO_PACE;
      const frame = eclipseAt(elapsed);
      // A sun that was away glides into the animation instead of jumping.
      const blend = Math.min(1, elapsed / 200);
      sun.position = {
        x: script.from.x + (frame.sun.x - script.from.x) * blend,
        y: script.from.y + (frame.sun.y - script.from.y) * blend,
        z: script.from.z * (1 - blend),
      };
      radius = frame.radius;
      bite = frame.bite;
      if (elapsed >= ECLIPSE_MS) {
        const { done } = script;
        script = null;
        mode = "home";
        handle.classList.remove("playing");
        sun.velocity = { x: 0, y: 0, z: 0 };
        done();
      }
    } else {
      if (mode === "drag") spring(sun, target, 520, 38, dt);
      else if (mode === "float") {
        drift(sun, dt);
        if (now > floatUntil) mode = "home";
      } else spring(sun, HOME, 60, 12.5, dt);
      const shape = shapeAt(sun.position);
      // Ease the size so leaving a script never snaps.
      radius += (shape.radius - radius) * Math.min(1, dt * 12);
      bite += (shape.bite - bite) * Math.min(1, dt * 12);
    }

    if (!turning?.moved) {
      const idleYaw = REST_YAW + (still ? 0 : 0.24 * Math.sin((now - started) / 3100));
      const idlePitch = REST_PITCH + (still ? 0 : 0.11 * Math.sin((now - started) / 4200 + 1));
      // A soft spring: the ring follows a nearby pointer without hurry.
      turn.vyaw += ((idleYaw + tilt.yaw - turn.yaw) * 9 - turn.vyaw * 4.4) * dt;
      turn.vpitch += ((idlePitch + tilt.pitch - turn.pitch) * 9 - turn.vpitch * 4.4) * dt;
      turn.yaw = limit(turn.yaw + turn.vyaw * dt, 1.35);
      turn.pitch = limit(turn.pitch + turn.vpitch * dt, 1);
    }
  }

  function draw(now: number) {
    if (!uniforms || !gl) return;
    const frame = frameAt(now);
    gl.uniform2f(uniforms.uSize, canvas.width, canvas.height);
    gl.uniformMatrix3fv(uniforms.uInverse, false, transpose(frame.matrix));
    gl.uniform3f(uniforms.uSun, sun.position.x, sun.position.y, sun.position.z);
    gl.uniform1f(uniforms.uSunRadius, radius);
    gl.uniform1f(uniforms.uBite, bite);
    gl.uniform1f(uniforms.uBob, frame.bob);
    gl.uniform3fv(uniforms.uEmber, colors.ember);
    gl.uniform3fv(uniforms.uPeri, colors.peri);
    gl.uniform1f(uniforms.uDay, colors.day);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const at = project(sun.position, frame);
    const size = Math.max(44, Math.round(radius * at.scale * 2 + 10));
    handle.style.width = `${size}px`;
    handle.style.height = `${size}px`;
    handle.style.translate = `${(at.x - size / 2).toFixed(1)}px ${(at.y - size / 2).toFixed(1)}px`;
    // Lets tests see where the sun is.
    canvas.dataset.sun = `${sun.position.x.toFixed(3)},${sun.position.y.toFixed(3)}`;
    canvas.dataset.turn = `${turn.yaw.toFixed(3)},${turn.pitch.toFixed(3)}`;
  }

  /** In still mode the loop stops as soon as nothing is moving. */
  const quiet = () =>
    still &&
    mode === "home" &&
    !turning &&
    settled(sun, HOME) &&
    Math.abs(turn.vyaw) + Math.abs(turn.vpitch) < 0.01 &&
    Math.abs(turn.yaw - REST_YAW) + Math.abs(turn.pitch - REST_PITCH) < 0.01;

  function loop(now: number) {
    request = 0;
    if (lost || !visible || document.hidden) return;
    const elapsed = previous ? now - previous : 16;
    previous = now;
    update(now, Math.min(elapsed, 40) / 1000);
    draw(now);
    // A slow device draws fewer pixels rather than dropping frames.
    if (++frames > 20 && elapsed < 200) slow += elapsed > 28 ? 1 : -1;
    slow = Math.max(0, slow);
    if (slow > 24 && ratio > 1) {
      ratio = Math.max(1, ratio * 0.75);
      slow = 0;
      resize();
    }
    if (!quiet()) wake();
  }

  function wake() {
    if (!request && !lost) request = requestAnimationFrame(loop);
  }

  /* ---------- Moving the sun ---------- */

  const aimAt = (px: number, py: number) => {
    const point = unproject(px, py, frameAt(performance.now()));
    if (point) target = { ...clampToReach(point), z: 0.16 };
  };

  const grabStart = (event: PointerEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    handle.setPointerCapture(event.pointerId);
    script = null;
    handle.classList.remove("playing");
    mode = "drag";
    const at = project(sun.position, frameAt(performance.now()));
    const point = local(event);
    grab = { id: event.pointerId, dx: at.x - point.x, dy: at.y - point.y, last: event.timeStamp, lx: sun.position.x, ly: sun.position.y, vx: 0, vy: 0 };
    aimAt(point.x + grab.dx, point.y + grab.dy);
    handle.classList.add("grabbing");
    options.onGesture(true);
    wake();
  };

  const grabMove = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return;
    const point = local(event);
    aimAt(point.x + grab.dx, point.y + grab.dy);
    const dt = Math.max(1, event.timeStamp - grab.last) / 1000;
    grab.vx = limit((target.x - grab.lx) / dt, 4);
    grab.vy = limit((target.y - grab.ly) / dt, 4);
    grab.last = event.timeStamp;
    grab.lx = target.x;
    grab.ly = target.y;
    wake();
  };

  const grabEnd = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return;
    // The sun carries on as the hand left it. A hand that stopped first leaves it resting.
    const resting = event.timeStamp - grab.last > 90 || still;
    sun.velocity = resting ? { x: 0, y: 0, z: 0 } : { x: grab.vx, y: grab.vy, z: 0 };
    grab = null;
    mode = "float";
    floatUntil = performance.now() + FLOAT_MS;
    handle.classList.remove("grabbing");
    gestured = true;
    options.onGesture(false);
    wake();
  };

  const nudge = (event: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (step) {
      event.preventDefault();
      const from = mode === "float" || mode === "drag" ? sun.position : { ...HOME };
      sun.position = clampToReach({ x: from.x + step[0] * STEP, y: from.y + step[1] * STEP, z: 0 });
      sun.velocity = { x: 0, y: 0, z: 0 };
      script = null;
      handle.classList.remove("playing");
      mode = "float";
      floatUntil = performance.now() + FLOAT_MS;
      wake();
    } else if (event.key === "Home" || event.key === "Escape") {
      mode = "home";
      wake();
    }
  };

  /* ---------- Turning the ring ---------- */

  const turnStart = (event: PointerEvent) => {
    if (event.button !== 0 || handle.contains(event.target as Node)) return;
    gestured = false;
    turning = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: turn.yaw, pitch: turn.pitch, moved: false, last: event.timeStamp };
  };

  const turnMove = (event: PointerEvent) => {
    if (!turning || event.pointerId !== turning.id) return;
    const dx = event.clientX - turning.x;
    const dy = event.clientY - turning.y;
    if (!turning.moved) {
      if (Math.hypot(dx, dy) < DRAG_SLOP) return;
      turning.moved = true;
      surface.setPointerCapture(event.pointerId);
      options.onGesture(true);
    }
    const yaw = limit(turning.yaw + dx * 0.012, 1.35);
    // A finger moving up and down scrolls the page, so touch only turns sideways.
    const pitch = event.pointerType === "touch" ? turn.pitch : limit(turning.pitch + dy * 0.01, 1);
    const dt = Math.max(1, event.timeStamp - turning.last) / 1000;
    turn.vyaw = limit((yaw - turn.yaw) / dt, 6);
    turn.vpitch = limit((pitch - turn.pitch) / dt, 6);
    turn.yaw = yaw;
    turn.pitch = pitch;
    turning.last = event.timeStamp;
    wake();
  };

  const turnEnd = (event: PointerEvent) => {
    if (!turning || event.pointerId !== turning.id) return;
    if (turning.moved) {
      gestured = true;
      if (event.timeStamp - turning.last > 90 || still) turn.vyaw = turn.vpitch = 0;
      options.onGesture(false);
    }
    turning = null;
    wake();
  };

  // The ring leans toward a mouse that is nearby.
  const lean = (event: PointerEvent) => {
    if (event.pointerType === "touch" || still || !visible) return;
    const box = canvas.getBoundingClientRect();
    const dx = (event.clientX - (box.left + box.width / 2)) / Math.max(320, window.innerWidth / 2);
    const dy = (event.clientY - (box.top + box.height / 2)) / Math.max(320, window.innerHeight / 2);
    tilt.yaw = limit(dx * 0.5, 0.4);
    tilt.pitch = limit(dy * 0.4, 0.3);
  };

  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    cancelAnimationFrame(request);
    request = 0;
    options.onLost();
  };

  const onRestore = () => {
    lost = false;
    uniforms = setUp(gl);
    if (!uniforms) return;
    resize();
    options.onRestore();
  };

  const onVisibility = () => {
    previous = 0;
    wake();
  };

  const watchSize = new ResizeObserver(resize);
  const watchView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    previous = 0;
    wake();
  });
  const unsubscribe = subscribeTheme(() => {
    readColors();
    wake();
  });

  handle.addEventListener("pointerdown", grabStart);
  handle.addEventListener("pointermove", grabMove);
  handle.addEventListener("pointerup", grabEnd);
  handle.addEventListener("pointercancel", grabEnd);
  handle.addEventListener("keydown", nudge);
  surface.addEventListener("pointerdown", turnStart);
  surface.addEventListener("pointermove", turnMove);
  surface.addEventListener("pointerup", turnEnd);
  surface.addEventListener("pointercancel", turnEnd);
  window.addEventListener("pointermove", lean, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestore);
  readColors();
  watchSize.observe(canvas);
  watchView.observe(canvas);
  resize();
  draw(performance.now());

  return {
    playEclipse(done) {
      if (script) {
        script.done = done;
        return;
      }
      if (still || lost || mode === "drag") {
        done();
        return;
      }
      script = { start: performance.now(), from: { ...sun.position }, done };
      mode = "script";
      // The sun passes under a resting pointer; it must not steal the hover.
      handle.classList.add("playing");
      wake();
    },
    busy: () => mode === "drag" || mode === "float",
    consumeGesture() {
      const was = gestured;
      gestured = false;
      return was;
    },
    destroy() {
      cancelAnimationFrame(request);
      watchSize.disconnect();
      watchView.disconnect();
      unsubscribe();
      handle.removeEventListener("pointerdown", grabStart);
      handle.removeEventListener("pointermove", grabMove);
      handle.removeEventListener("pointerup", grabEnd);
      handle.removeEventListener("pointercancel", grabEnd);
      handle.removeEventListener("keydown", nudge);
      surface.removeEventListener("pointerdown", turnStart);
      surface.removeEventListener("pointermove", turnMove);
      surface.removeEventListener("pointerup", turnEnd);
      surface.removeEventListener("pointercancel", turnEnd);
      window.removeEventListener("pointermove", lean);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestore);
    },
  };
}
