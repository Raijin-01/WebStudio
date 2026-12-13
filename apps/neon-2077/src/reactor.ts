import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";
import { createParticleMaterial } from "@webstudio/shaders";

const tau = Math.PI * 2;
export function randomSequence(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// The map follows each armour plate's local UVs, including its bevels.
function plateMap() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const random = randomSequence(2077);
  ctx.fillStyle = "#acb0b5";
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 6800; i++) {
    ctx.fillStyle =
      random() > 0.5 ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.13)";
    ctx.fillRect(random() * 512, random() * 256, random() * 14 + 1, 1);
  }
  ctx.strokeStyle = "#4a4e54";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, 37);
  ctx.lineTo(94, 37);
  ctx.lineTo(110, 53);
  ctx.lineTo(420, 53);
  ctx.lineTo(440, 33);
  ctx.lineTo(510, 33);
  ctx.stroke();
  ctx.strokeRect(18, 64, 476, 118);
  ctx.fillStyle = "#42464d";
  for (let i = 0; i < 16; i++) ctx.fillRect(42 + i * 6, 139, 3, 20);
  ctx.font = "bold 27px monospace";
  ctx.fillText("NX—01", 286, 151);
  ctx.font = "13px monospace";
  ctx.fillText("NEON   //   KINETICS", 39, 100);
  ctx.fillStyle = "#dadcdf";
  ctx.fillRect(367, 89, 85, 3);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

export function createReactor(low: boolean) {
  const etched = plateMap();
  const metal = (color: string, roughness: number, map?: T.Texture) =>
    new T.MeshStandardMaterial({
      color,
      roughness,
      metalness: 0.88,
      side: T.DoubleSide,
      map: map || null,
    });
  const materials = {
    armour: metal("#484b52", 0.32, etched),
    bright: metal("#9ea2a8", 0.28, etched),
    rim: metal("#91959d", 0.23),
    dark: metal("#25272c", 0.38),
    black: metal("#111317", 0.49),
    red: metal("#950c1a", 0.33, etched),
    light: new T.MeshBasicMaterial({
      color: "#ff344c",
      toneMapped: false,
      side: T.DoubleSide,
    }),
    hot: new T.MeshBasicMaterial({
      color: "#ffbcc0",
      toneMapped: false,
      side: T.DoubleSide,
    }),
  };
  type Finish = keyof typeof materials;
  const groups = [new T.Group(), new T.Group(), new T.Group(), new T.Group()];
  let layer = 0;
  const batches = groups.map(() => new Map<Finish, T.BufferGeometry[]>());
  function add(g: T.BufferGeometry, m: Finish) {
    const geos = batches[layer].get(m) || [];
    geos.push(g);
    batches[layer].set(m, geos);
  }
  function ring(profile: number[][], finish: Finish, start = 0, length = tau) {
    const segments = Math.max(3, Math.ceil((length / tau) * (low ? 64 : 112)));
    const geo = new T.LatheGeometry(
      profile.map(([r, z]) => new T.Vector2(r, z)),
      segments,
      start,
      length,
    );
    add(geo.rotateX(Math.PI / 2), finish);
  }
  function band(
    r: number,
    z: number,
    width: number,
    thick: number,
    m: Finish,
    start = 0,
    len = tau,
  ) {
    const b = Math.min(0.016, width * 0.2, thick * 0.25);
    ring(
      [
        [r - thick, z - width / 2],
        [r - b, z - width / 2],
        [r, z - width / 2 + b],
        [r, z + width / 2 - b],
        [r - b, z + width / 2],
        [r - thick, z + width / 2],
        [r - thick, z - width / 2],
      ],
      m,
      start,
      len,
    );
  }
  function lug(
    r: number,
    a: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: Finish,
    skew = 0,
  ) {
    add(
      new T.BoxGeometry(w, h, d)
        .rotateZ(a + skew)
        .translate(Math.sin(a) * r, -Math.cos(a) * r, z),
      m,
    );
  }
  function bolt(r: number, a: number, z: number, size: number) {
    const x = Math.sin(a) * r,
      y = -Math.cos(a) * r;
    add(
      new T.CylinderGeometry(size, size, 0.026, 6)
        .rotateX(Math.PI / 2)
        .translate(x, y, z),
      "rim",
    );
    lug(r, a, z + 0.014, size * 0.93, 0.009, 0.003, "black", 0.4);
  }

  // An independently tilted yoke creates a readable outer silhouette. Short
  // bridges, exposed conductors and indexed teeth interrupt the metal arcs.
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3 + 0.23;
    band(1.77, 0, 0.145, 0.075, "dark", a, 1.72);
    band(1.782, 0.056, 0.021, 0.07, "rim", a + 0.015, 1.68);
    band(1.783, -0.023, 0.018, 0.025, "light", a + 0.09, 1.51);
    for (let j = 0; j < 13; j++)
      lug(1.776, a + 0.065 + j * 0.127, 0, 0.035, 0.018, 0.106, "black");
    for (const edge of [a + 0.04, a + 1.66]) {
      lug(1.67, edge, 0, 0.13, 0.27, 0.21, "armour");
      bolt(1.72, edge, 0.111, 0.037);
    }
  }
  batches[0].forEach((geos) =>
    geos.forEach((g) => g.rotateY(-0.37).rotateX(0.44).rotateZ(-0.23)),
  );

  // Rear drum, interlocking equatorial shells and interrupted emissive bus.
  ring(
    [
      [0.02, -1.12],
      [0.69, -1.13],
      [1.08, -0.98],
      [1.39, -0.61],
      [1.52, -0.18],
      [1.55, 0.14],
      [1.39, 0.57],
      [1.09, 0.87],
      [0.61, 1.01],
      [0.03, 0.97],
    ],
    "black",
  );
  for (let j = 0; j < 4; j++) {
    const radii = [1.16, 1.43, 1.54, 1.52],
      zs = [-0.86, -0.56, -0.19, 0.17];
    const r = radii[j],
      z = zs[j],
      n = j % 2 ? 10 : 12;
    band(r - 0.025, z + 0.16, 0.026, 0.05, "light");
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n + j * 0.16,
        span = tau / n - 0.027;
      ring(
        [
          [r - 0.13, z - 0.163],
          [r - 0.025, z - 0.155],
          [r + 0.016, z - 0.117],
          [r + 0.035, z + 0.09],
          [r, z + 0.145],
          [r - 0.11, z + 0.15],
        ],
        i === j + 2 && j % 2 === 0 ? "red" : i % 4 === 0 ? "bright" : "armour",
        a,
        span,
      );
      band(r + 0.038, z + 0.035, 0.013, 0.02, "dark", a + 0.02, span - 0.05);
      for (let k = 0; k < 3; k++)
        lug(
          r + 0.036,
          a + 0.07 + k * 0.034,
          z - 0.052,
          0.014,
          0.014,
          0.108,
          "black",
        );
    }
  }
  layer = 1;
  // Bevelled front shoulder. Each plate has a stepped silver edge and two fasteners.
  band(1.51, 0.39, 0.057, 0.11, "rim");
  band(1.465, 0.44, 0.055, 0.14, "dark");
  for (let i = 0; i < 11; i++) {
    const a = (i * tau) / 11,
      span = tau / 11 - 0.038;
    ring(
      [
        [1.49, 0.415],
        [1.515, 0.46],
        [1.486, 0.53],
        [1.22, 0.79],
        [1.14, 0.824],
        [1.1, 0.805],
        [1.13, 0.745],
        [1.42, 0.43],
      ],
      i === 2 || i === 8 ? "red" : i % 3 === 0 ? "bright" : "armour",
      a,
      span,
    );
    band(1.155, 0.803, 0.023, 0.031, "rim", a + 0.012, span - 0.028);
    bolt(1.2, a + 0.08, 0.803, 0.024);
    bolt(1.2, a + span - 0.08, 0.803, 0.024);
    ring(
      [
        [1.445, 0.587],
        [1.428, 0.604],
        [1.292, 0.75],
        [1.281, 0.754],
      ],
      "dark",
      a + 0.095,
      0.22,
    );
    ring(
      [
        [1.415, 0.625],
        [1.4, 0.642],
      ],
      "light",
      a + 0.108,
      0.113,
    );
    for (let k = 0; k < 5; k++)
      lug(1.37, a + 0.11 + k * 0.041, 0.651, 0.018, 0.077, 0.013, "dark");
  }
  layer = 2;
  band(1.107, 0.8, 0.115, 0.16, "black");
  band(1.083, 0.861, 0.024, 0.042, "rim");
  band(1.022, 0.873, 0.034, 0.068, "light");
  for (let i = 0; i < 48; i++) {
    const a = (i * tau) / 48;
    lug(
      0.966,
      a,
      0.906,
      0.055,
      0.15,
      0.075,
      i % 4 === 0 ? "rim" : "dark",
      0.27,
    );
    if (i % 3 === 0) lug(0.969, a, 0.948, 0.017, 0.086, 0.007, "red", 0.27);
  }
  band(0.898, 0.923, 0.09, 0.106, "rim");
  band(0.86, 0.97, 0.032, 0.09, "black");
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9;
    ring(
      [
        [0.83, 0.945],
        [0.846, 0.979],
        [0.795, 1.015],
        [0.68, 1.02],
        [0.645, 0.985],
        [0.67, 0.95],
      ],
      i % 3 === 0 ? "bright" : "armour",
      a,
      tau / 9 - 0.035,
    );
    bolt(0.77, a + 0.34, 1.022, 0.029);
  }
  layer = 3;
  band(0.651, 1.008, 0.032, 0.064, "light");
  band(0.599, 1.035, 0.087, 0.094, "dark");
  band(0.575, 1.079, 0.026, 0.036, "rim");
  ring(
    [
      [0.555, 1.059],
      [0.527, 1.08],
      [0.468, 0.996],
      [0.36, 0.981],
      [0.304, 1.012],
    ],
    "red",
  );
  for (let i = 0; i < 42; i++)
    lug(0.478, (i * tau) / 42, 1.04, 0.024, 0.11, 0.025, "dark", 0.43);
  band(0.424, 1.033, 0.03, 0.02, "hot");
  band(0.398, 1.052, 0.035, 0.038, "light");
  ring(
    [
      [0.38, 1.053],
      [0.342, 1.086],
      [0.26, 1.107],
      [0.04, 1.132],
      [0.001, 1.132],
    ],
    "red",
  );
  const iris = new T.ShaderMaterial({
    uniforms: { energy: { value: 0 } },
    vertexShader: `varying vec2 v; void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform float energy;void main(){float r=length(v)*2.;float angle=atan(v.y,v.x);float filaments=.5+.5*sin(122.*angle+9.*sin(r*8.-angle));float rings=pow(.5+.5*cos(r*88.),9.);float f=exp(-r*r*6.5)+.28*rings+.14*filaments;vec3 col=vec3(.55+f*.9,.012+f*f*.14,.055+f*f*.12);col+=vec3(1.,.61,.55)*exp(-r*r*32.)*(1.+energy);gl_FragColor=vec4(col,1.);}`,
    side: T.DoubleSide,
  });
  const irisDisc = new T.Mesh(new T.CircleGeometry(0.335, 64), iris);
  irisDisc.position.z = 1.138;
  groups[3].add(irisDisc);
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gc = glowCanvas.getContext("2d")!,
    glowGradient = gc.createRadialGradient(64, 64, 0, 64, 64, 64);
  glowGradient.addColorStop(0, "rgba(255,210,195,1)");
  glowGradient.addColorStop(0.105, "rgba(255,88,104,.88)");
  glowGradient.addColorStop(0.35, "rgba(255,12,45,.29)");
  glowGradient.addColorStop(1, "rgba(255,0,28,0)");
  gc.fillStyle = glowGradient;
  gc.fillRect(0, 0, 128, 128);
  const glowTexture = new T.CanvasTexture(glowCanvas);
  const glowMaterial = new T.SpriteMaterial({
    map: glowTexture,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  });
  const glow = new T.Sprite(glowMaterial);
  glow.scale.set(1.86, 1.86, 1);
  glow.position.z = 1.19;
  groups[3].add(glow);
  const root = new T.Group();
  root.add(...groups);
  const solidMeshes: T.Mesh<T.BufferGeometry, T.Material>[] = [];
  batches.forEach((batch, idx) =>
    batch.forEach((geos, finish) => {
      const merged = mergeGeometries(geos)!;
      geos.forEach((g) => g.dispose());
      const mesh = new T.Mesh(merged, materials[finish]);
      groups[idx].add(mesh);
      solidMeshes.push(mesh);
    }),
  );
  // Disperse corresponding surface samples on the GPU, preserving each sample's home.
  const random = randomSequence(7107),
    pos: T.Vector3 = new T.Vector3();
  const count = low ? 3200 : 10500;
  const points: number[] = [],
    offsets: number[] = [],
    layers: number[] = [];
  const homeLayer = new T.Color();
  const sampleGeos = solidMeshes.map((mesh) => {
    const copy = mesh.geometry.clone(),
      idx = groups.indexOf(mesh.parent as T.Group);
    copy.setAttribute(
      "color",
      new T.Float32BufferAttribute(
        new Float32Array(copy.attributes.position.count * 3).fill(idx),
        3,
      ),
    );
    return copy;
  });
  const sampleShape = mergeGeometries(sampleGeos)!;
  sampleGeos.forEach((g) => g.dispose());
  const sampler = new MeshSurfaceSampler(
    new T.Mesh(sampleShape, materials.dark),
  );
  // Three r187 exposes this method, while its companion declaration omits it.
  (
    sampler as MeshSurfaceSampler & {
      setRandomGenerator(fn: () => number): void;
    }
  ).setRandomGenerator(random);
  sampler.build();
  for (let i = 0; i < count; i++) {
    sampler.sample(pos, undefined, homeLayer);
    points.push(pos.x, pos.y, pos.z);
    layers.push(Math.round(homeLayer.r));
    offsets.push(
      pos.x * (0.25 + random() * 0.68) + (random() - 0.5) * 0.58,
      pos.y * 0.53 + (random() - 0.5) * 0.95,
      pos.z * 0.51 + (random() - 0.5),
    );
  }
  sampleShape.dispose();
  const pg = new T.BufferGeometry();
  pg.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  pg.setAttribute("scatter", new T.Float32BufferAttribute(offsets, 3));
  const pm = createParticleMaterial("#ff425a", low ? 1.7 : 1.5);
  pg.setAttribute("layer", new T.Float32BufferAttribute(layers, 1));
  pm.uniforms.angles = { value: new T.Vector4() };
  pm.vertexShader =
    "attribute float layer; uniform vec4 angles;\n" +
    pm.vertexShader.replace(
      "vec3 displaced = position",
      `
    float a=angles[int(layer)];vec2 home=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;
    vec3 displaced = vec3(home,position.z)`,
    );
  pm.transparent = true;
  pm.depthWrite = false;
  pm.blending = T.AdditiveBlending;
  pm.uniforms.opacity = { value: 0 };
  pm.fragmentShader =
    "uniform float opacity;\n" +
    pm.fragmentShader.replace("vec4(uColor, 1.0)", "vec4(uColor, opacity)");
  const cloud = new T.Points(pg, pm);
  cloud.frustumCulled = false;
  root.add(cloud);
  const dissolve = { value: 0 };
  for (const mat of Object.values(materials)) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uLoss = dissolve;
      shader.fragmentShader =
        "uniform float uLoss;\n" +
        shader.fragmentShader.replace(
          "#include <clipping_planes_fragment>",
          `#include <clipping_planes_fragment>
      if(uLoss>0. && fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)<uLoss) discard;`,
        );
    };
  }
  return {
    root,
    groups,
    iris,
    cloud,
    pm,
    dissolve,
    glowMaterial,
    dispose() {
      root.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) o.geometry.dispose();
      });
      Object.values(materials).forEach((m) => m.dispose());
      etched.dispose();
      iris.dispose();
      pm.dispose();
      glowMaterial.dispose();
      glowTexture.dispose();
    },
  };
}
