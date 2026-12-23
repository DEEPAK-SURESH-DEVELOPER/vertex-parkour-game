import * as THREE from "three";

export const palette = {
  cyan: "#38dafa",
  orange: "#ff8a3d",
};

// Shared unit primitives: scale them per mesh instead of creating new geometry.
export const unitBox = new THREE.BoxGeometry(1, 1, 1);
export const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, 48);
export const padRingGeometry = new THREE.RingGeometry(0.9, 1, 64).rotateX(
  -Math.PI / 2,
);

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Small canvas-generated textures, created once at module load. No external assets.
function canvasTexture(size, draw, colorSpace) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext("2d"), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  if (colorSpace) texture.colorSpace = colorSpace;
  return texture;
}

// Fine speckle with a few pores and soft blotches. Low contrast so UV stretching stays unobtrusive.
const concreteTexture = canvasTexture(
  256,
  (ctx, size) => {
    const random = mulberry32(11);
    const image = ctx.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      const value = 150 + random() * 40 - (random() < 0.02 ? 35 : 0);
      image.data.set([value, value, value, 255], i * 4);
    }
    ctx.putImageData(image, 0, 0);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle =
        random() < 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)";
      ctx.beginPath();
      ctx.arc(
        random() * size,
        random() * size,
        12 + random() * 28,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  },
  THREE.SRGBColorSpace,
);

// Roughness variation (brush streaks). Values stay high so the map only breaks up the highlights.
const brushedRoughness = canvasTexture(256, (ctx, size) => {
  const random = mulberry32(5);
  for (let y = 0; y < size; y++) {
    const v = Math.floor(200 + random() * 55);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  for (let i = 0; i < 80; i++)
    ctx.fillRect(random() * size, random() * size, 20 + random() * 90, 1);
});

// 45-degree warning stripes. Period is 64px, so the 128px tile repeats seamlessly.
const hazardTexture = canvasTexture(
  128,
  (ctx, size) => {
    ctx.fillStyle = "#17120e";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#d9701f";
    for (let x0 = -size; x0 <= size; x0 += 64) {
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + 32, 0);
      ctx.lineTo(x0 + 32 + size, size);
      ctx.lineTo(x0 + size, size);
      ctx.closePath();
      ctx.fill();
    }
  },
  THREE.SRGBColorSpace,
);

const metal = (color, metalness, roughness, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

const glow = (color, emissive, emissiveIntensity) =>
  new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity,
    roughness: 0.5,
  });

export const materials = {
  // Dark industrial metal
  deck: metal("#263540", 0.78, 0.44, { roughnessMap: brushedRoughness }),
  hull: metal("#151e26", 0.6, 0.62),
  pad: metal("#1f2a33", 0.65, 0.45),
  tower: metal("#1a2631", 0.4, 0.68),
  // Structural joints, seams and clamps
  joint: metal("#10171d", 0.85, 0.55),
  // Brushed metal (anisotropic highlights)
  panel: new THREE.MeshPhysicalMaterial({
    color: "#3a4b57",
    metalness: 0.88,
    roughness: 0.32,
    anisotropy: 0.5,
    roughnessMap: brushedRoughness,
  }),
  pylon: new THREE.MeshPhysicalMaterial({
    color: "#5a6b77",
    metalness: 0.85,
    roughness: 0.3,
    anisotropy: 0.6,
    roughnessMap: brushedRoughness,
  }),
  rail: metal("#44545f", 0.8, 0.34, { roughnessMap: brushedRoughness }),
  // Concrete
  // Brighter tint compensates for the low-value procedural texture so concrete reads separately from metal.
  concrete: metal("#7d8b93", 0.05, 0.92, {
    map: concreteTexture,
    bumpMap: concreteTexture,
    bumpScale: 0.8,
  }),
  // Glass-like inlay (kept non-transmissive to avoid an extra render pass)
  glass: new THREE.MeshPhysicalMaterial({
    color: "#7fd3ea",
    metalness: 0,
    roughness: 0.06,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  }),
  // Painted warning stripes
  hazard: metal("#ffffff", 0.15, 0.75, {
    map: hazardTexture,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  }),
  // Emissive accents
  cyanGlow: glow("#0b2a33", "#1ac9f0", 2.2),
  cyanSoft: glow("#0b2a33", "#1ac9f0", 0.9),
  orangeGlow: glow("#2e1608", "#ff7a1f", 1.6),
};

// Flat strips whose UVs follow their size, so stripe width stays constant at any length.
// One geometry per distinct size, cached for the lifetime of the page.
const HAZARD_TILE = 0.6;
const hazardGeometries = new Map();

export function getHazardGeometry(length, width = 0.18) {
  const key = `${length.toFixed(2)}x${width.toFixed(2)}`;
  if (!hazardGeometries.has(key)) {
    const geometry = new THREE.PlaneGeometry(length, width);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(
        i,
        (uv.getX(i) * length) / HAZARD_TILE,
        (uv.getY(i) * width) / HAZARD_TILE,
      );
    }
    geometry.rotateX(-Math.PI / 2);
    hazardGeometries.set(key, geometry);
  }
  return hazardGeometries.get(key);
}
