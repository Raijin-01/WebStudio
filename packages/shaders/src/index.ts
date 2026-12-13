import { Color, ShaderMaterial, Vector2 } from "three";

const noise = `
float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise2(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float lower = mix(hash21(cell), hash21(cell + vec2(1, 0)), f.x);
  float upper = mix(hash21(cell + vec2(0, 1)), hash21(cell + 1.0), f.x);
  return mix(lower, upper, f.y);
}
`;

export type SurfaceEffect =
  "noise" | "distortion" | "liquid-metal" | "dissolve" | "displacement";
const fragments: Record<SurfaceEffect, string> = {
  noise: "color *= 0.4 + 0.6 * grain;",
  distortion:
    "color *= 0.4 + 0.6 * (0.5 + 0.5 * sin(22.0 * vUv.x + grain * 7.0));",
  "liquid-metal": `
    vec3 faceNormal = normalize(cross(dFdx(vView), dFdy(vView)));
    vec3 reflection = reflect(normalize(vView), faceNormal);
    float band = smoothstep(0.18, 0.85, abs(reflection.y));
    color = mix(color * 0.15, vec3(0.94, 0.97, 1.0), band);
    float rim = 1.0 - clamp(abs(dot(faceNormal, normalize(-vView))), 0.0, 1.0);
    color += 0.22 * pow(rim, 3.0);`,
  dissolve: `
    if (uProgress >= 1.0 || grain < uProgress) discard;
    float edge = 1.0 - smoothstep(0.0, 0.055, grain - uProgress);
    color += vec3(0.8, 0.4, 0.1) * edge * step(0.001, uProgress);`,
  displacement: "color *= 0.65 + 0.35 * grain;",
};

const warp = "noise2(position.xy * 3.0 + uTime * 0.3) - 0.5";
const offset: Record<SurfaceEffect, string> = {
  noise: "0.0",
  distortion: warp,
  "liquid-metal": warp,
  dissolve: "0.0",
  displacement: "exp(-18.0 * dot(uv - uPointer, uv - uPointer))",
};

/** Pointer coordinates are UVs, time is in seconds and dissolve progress ranges from 0 to 1. */
export function createSurfaceMaterial(
  effect: SurfaceEffect,
  color = "#7495a5",
) {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uStrength: { value: 0.25 },
      uPointer: { value: new Vector2(0.5, 0.5) },
      uColor: { value: new Color(color) },
    },
    vertexShader: `${noise}
uniform float uTime, uStrength;
uniform vec2 uPointer;
varying vec2 vUv;
varying vec3 vView;
void main() {
  vUv = uv;
  vec3 displaced = position + normal * uStrength * (${offset[effect]});
  vec4 view = modelViewMatrix * vec4(displaced, 1.0);
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}`,
    fragmentShader: `${noise}
uniform float uTime, uProgress;
uniform vec3 uColor;
varying vec2 vUv;
varying vec3 vView;
void main() {
  float grain = noise2(vUv * 7.0 + uTime * 0.15);
  vec3 color = uColor;
  ${fragments[effect]}
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}

/** Each point needs its starting position and a three-component scatter offset. */
export function createParticleMaterial(color = "#408bba", size = 4) {
  return new ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
      uSize: { value: size },
      uColor: { value: new Color(color) },
    },
    vertexShader: `
attribute vec3 scatter;
uniform float uProgress, uSize;
void main() {
  vec3 displaced = position + scatter * smoothstep(0.0, 1.0, uProgress);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  gl_PointSize = uSize;
}`,
    fragmentShader: `
uniform vec3 uColor;
void main() {
  if (distance(gl_PointCoord, vec2(0.5)) > 0.5) discard;
  gl_FragColor = vec4(uColor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}
