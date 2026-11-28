/**
 * The mark drawn with signed distances: an extruded ring with a soft bevel, cut
 * by a cylinder that follows the sun, and the sun as a sphere. Each pixel marches
 * one ray; edges are smoothed from how closely the ray passed.
 */
import { CAMERA_Z, HOLE_CENTRE, HOLE_RADIUS, RING_CENTRE, size, VIEW_HALF } from "./geometry";

const float = (value: number) => value.toFixed(5);
const vec2 = (x: number, y: number) => `vec2(${float(x)}, ${float(y)})`;

/** The flat logo's gradient runs from near the top left to the bottom right. */
const GRADIENT_FROM = { x: size(3 - 12), y: size(12 - 5) };
const GRADIENT_TO = { x: size(20 - 12), y: size(12 - 22) };

export const VERTEX_SHADER = `attribute vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`;

export const FRAGMENT_SHADER = `precision highp float;
uniform vec2 uSize;
uniform mat3 uInverse;
uniform vec3 uSun;
uniform float uSunRadius;
uniform float uBite;
uniform float uBob;
uniform vec3 uEmber;
uniform vec3 uPeri;
uniform float uDay;

const float CAMERA = ${float(CAMERA_Z)};
const float VIEW = ${float(VIEW_HALF)};
// A deep, rounded ring, so it reads as a solid circle rather than a flat cut-out.
const float DEPTH = 0.21;
const float BEVEL = 0.165;
const float BEHIND = -0.5;
const float BOUND = 1.95;

float flatRing(vec2 p) {
  float outer = length(p - ${vec2(RING_CENTRE.x, RING_CENTRE.y)}) - 1.0;
  float hole = ${float(HOLE_RADIUS)} - length(p - ${vec2(HOLE_CENTRE.x, HOLE_CENTRE.y)});
  float bite = uBite - length(p - uSun.xy);
  return max(max(outer, hole), bite);
}

float ringShape(vec3 p) {
  vec2 w = vec2(flatRing(p.xy) + BEVEL, abs(p.z) - DEPTH + BEVEL);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - BEVEL;
}

float sunShape(vec3 p) { return length(p - uSun) - uSunRadius; }

/** Distance to the nearest part, and which part: 1 is the ring, 2 the sun. */
vec2 scene(vec3 p) {
  float ring = ringShape(p);
  float sun = sunShape(p);
  return ring < sun ? vec2(ring, 1.0) : vec2(sun, 2.0);
}

vec3 normalAt(vec3 p, float part) {
  if (part > 1.5) return normalize(p - uSun);
  vec2 e = vec2(1.0, -1.0) * 0.0025;
  return normalize(e.xyy * ringShape(p + e.xyy) + e.yyx * ringShape(p + e.yyx) + e.yxy * ringShape(p + e.yxy) + e.xxx * ringShape(p + e.xxx));
}

/** Soft shadow the sun casts on the ring. */
float shadow(vec3 p, vec3 light) {
  vec3 oc = p - uSun;
  float b = dot(oc, light);
  float c = dot(oc, oc) - uSunRadius * uSunRadius;
  float h = b * b - c;
  float d = sqrt(max(0.0, uSunRadius * uSunRadius - h)) - uSunRadius;
  float t = -b - sqrt(max(h, 0.0));
  return t < 0.0 ? 1.0 : smoothstep(0.0, 1.0, 2.5 * d / t + 0.15);
}

vec3 shade(vec3 p, vec3 ray, float part) {
  vec3 n = normalAt(p, part);
  vec3 key = normalize(uInverse * vec3(-0.55, 0.7, 0.8));
  vec3 fill = normalize(uInverse * vec3(0.85, -0.5, 0.35));
  float lit = clamp(dot(n, key), 0.0, 1.0);
  float side = clamp(dot(n, fill), 0.0, 1.0);
  float gloss = pow(clamp(dot(n, normalize(key - ray)), 0.0, 1.0), 48.0);
  float rim = pow(1.0 - clamp(dot(n, -ray), 0.0, 1.0), 3.0);

  if (part > 1.5) {
    vec3 sun = uEmber * (mix(0.86, 1.12, uDay) + 0.22 * lit) + vec3(1.0, 0.86, 0.72) * (pow(lit, 6.0) * mix(0.38, 0.3, uDay) + gloss * 0.35);
    return sun + vec3(1.0, 0.74, 0.55) * rim * mix(0.55, 0.3, uDay);
  }

  vec2 from = ${vec2(GRADIENT_FROM.x, GRADIENT_FROM.y)};
  vec2 along = ${vec2(GRADIENT_TO.x - GRADIENT_FROM.x, GRADIENT_TO.y - GRADIENT_FROM.y)};
  vec3 base = mix(uEmber, uPeri, clamp(dot(p.xy - from, along) / dot(along, along), 0.0, 1.0));
  float shaded = shadow(p, key);
  float occlusion = clamp(0.35 + 3.2 * sunShape(p), 0.55, 1.0);
  // The far side of the tube falls into shade, which gives the ring its volume.
  occlusion *= mix(1.0, mix(0.66, 0.82, uDay), smoothstep(0.35, -0.75, dot(n, key)));
  // The day sky is bright, so the ring keeps more of its own colour in shade.
  vec3 color = base * (mix(0.58, 0.92, uDay) + mix(0.52, 0.38, uDay) * lit * shaded) * occlusion;
  color += uPeri * side * 0.2 + vec3(1.0) * gloss * 0.5 * shaded;
  color += mix(uPeri, vec3(1.0), 0.5) * rim * mix(0.5, 0.25, uDay);
  return color;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uSize) / uSize.y;
  vec3 eye = vec3(0.0, -uBob, CAMERA);
  vec3 aim = normalize(vec3(uv * VIEW, -CAMERA));
  vec3 origin = uInverse * eye;
  vec3 ray = uInverse * aim;

  // Soft light around the sun, even where the ray misses everything.
  vec3 toSun = uSun - origin;
  float passSun = length(toSun - ray * dot(toSun, ray)) - uSunRadius;
  float halo = exp(-max(passSun, 0.0) * 7.5) * mix(0.55, 0.34, uDay);

  float b = dot(origin, ray);
  float disc = b * b - dot(origin, origin) + BOUND * BOUND;
  float coverage = 0.0;
  vec3 color = vec3(0.0);
  float near = 10.0;

  if (disc > 0.0) {
    float t = max(-b - sqrt(disc), 0.0);
    float end = -b + sqrt(disc);
    float pixel = 2.0 * VIEW / uSize.y / CAMERA;
    float best = 1.0;
    float bestT = 0.0;
    float bestPart = 1.0;
    bool hit = false;
    for (int i = 0; i < 80; i++) {
      vec2 found = scene(origin + ray * t);
      near = min(near, found.x);
      float footprint = pixel * t;
      float ratio = found.x / footprint;
      if (ratio < best) { best = ratio; bestT = t; bestPart = found.y; }
      if (found.x < footprint * 0.25) { hit = true; bestT = t; bestPart = found.y; break; }
      t += found.x * 0.92;
      if (t > end) break;
    }
    coverage = hit ? 1.0 : 1.0 - smoothstep(0.0, 1.0, best);
    if (coverage > 0.0) color = shade(origin + ray * bestT, ray, bestPart);
  }

  float glow = clamp(halo + exp(-max(near, 0.0) * 9.0) * mix(0.16, 0.1, uDay), 0.0, 1.0);
  // The glow fades out before the edge of the canvas, so no square ever shows.
  vec2 frame = abs(uv) / vec2(uSize.x / uSize.y, 1.0);
  glow *= 1.0 - smoothstep(0.72, 0.99, max(frame.x, frame.y));
  vec3 light = mix(uEmber, uPeri, clamp(uv.x * 0.5 - uv.y * 0.5 + 0.35, 0.0, 1.0));
  // The shadow the mark casts on the circle behind it, down and to the right.
  vec3 behind = eye + aim * ((BEHIND - eye.z) / aim.z);
  vec3 thrown = uInverse * vec3(behind.xy + vec2(-0.13, 0.19), 0.0);
  float shadowed = min(flatRing(thrown.xy), length(thrown.xy - uSun.xy) - uSunRadius);
  float under = smoothstep(0.2, -0.08, shadowed) * mix(0.44, 0.11, uDay);
  under *= 1.0 - smoothstep(0.72, 0.99, max(frame.x, frame.y));
  vec3 shadowColor = mix(vec3(0.0), vec3(0.2, 0.17, 0.42), uDay);

  vec3 around = light * glow + shadowColor * under * (1.0 - glow);
  float aroundAlpha = glow + under * (1.0 - glow);
  float alpha = coverage + aroundAlpha * (1.0 - coverage);
  vec3 premultiplied = clamp(color, 0.0, 1.0) * coverage + around * (1.0 - coverage);
  gl_FragColor = vec4(premultiplied, alpha);
}`;
