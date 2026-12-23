import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import Block from "./Block.jsx";
import { materials, unitBox } from "./environmentAssets.js";

const CITY_BASE_Y = -5;

// Keeps the skyline off the parkour route, which runs along -Z from the start platform.
const COURSE_CLEARANCE_HALF_WIDTH = 9;

const LAYERS = [
  {
    radius: 70,
    count: 60,
    height: [10, 30],
    width: [3, 7],
    color: "#1a3042",
    lit: 0.35,
  },
  {
    radius: 54,
    count: 48,
    height: [6, 20],
    width: [2.5, 6],
    color: "#122232",
    lit: 0.3,
  },
  {
    radius: 40,
    count: 32,
    height: [4, 12],
    width: [2, 5],
    color: "#0c1925",
    lit: 0.25,
  },
];

const LIGHT_COLORS = {
  cyan: new THREE.Color("#2fb8d6"),
  orange: new THREE.Color("#e0782f"),
};

const TOWERS = [
  { position: [-11, -14], size: [2.4, 16, 2.4], accent: "cyan" },
  { position: [12, -17], size: [3, 20, 3], accent: "orange" },
  { position: [-20, -24], size: [3.4, 24, 3.4], accent: "cyan" },
  { position: [21, -9], size: [2.2, 12, 2.2], accent: "cyan" },
];

// Unlit, fog-free so the skyline stays readable beyond the scene fog.
const skylineMaterial = new THREE.MeshBasicMaterial({
  fog: false,
  toneMapped: false,
});
const dummy = new THREE.Object3D();

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toMatrix(position, rotationY, scale) {
  dummy.position.set(...position);
  dummy.rotation.set(0, rotationY, 0);
  dummy.scale.set(...scale);
  dummy.updateMatrix();
  return dummy.matrix.clone();
}

function buildSkyline() {
  const random = mulberry32(2087);
  const between = ([min, max]) => min + (max - min) * random();
  const buildings = [];
  const lights = [];

  for (const layer of LAYERS) {
    const base = new THREE.Color(layer.color);

    for (let i = 0; i < layer.count; i++) {
      const angle = ((i + random() * 0.7) / layer.count) * Math.PI * 2;
      const width = between(layer.width);
      const depth = between(layer.width);
      const height = between(layer.height);
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      const x = sin * layer.radius;
      const z = -cos * layer.radius;

      // Draw every random value first so skipping a building never shifts the others.
      const tint = 0.85 + random() * 0.3;
      const isLit = random() < layer.lit;
      const lightHeight = isLit ? 0.35 + random() * 0.55 : 0;
      const isOrange = isLit && random() < 0.2;

      if (z < 0 && Math.abs(x) < COURSE_CLEARANCE_HALF_WIDTH + width / 2)
        continue;

      buildings.push({
        matrix: toMatrix([x, CITY_BASE_Y + height / 2, z], -angle, [
          width,
          height,
          depth,
        ]),
        color: base.clone().multiplyScalar(tint),
      });

      if (isLit) {
        const offset = depth / 2 + 0.05;
        lights.push({
          matrix: toMatrix(
            [
              x - sin * offset,
              CITY_BASE_Y + height * lightHeight,
              z + cos * offset,
            ],
            -angle,
            [width * 0.8, 0.35, 0.1],
          ),
          color: isOrange ? LIGHT_COLORS.orange : LIGHT_COLORS.cyan,
        });
      }
    }
  }

  return { buildings, lights };
}

const skyline = buildSkyline();

function InstancedBlocks({ items }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    items.forEach((item, i) => {
      mesh.setMatrixAt(i, item.matrix);
      mesh.setColorAt(i, item.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);

  return (
    <instancedMesh
      ref={ref}
      args={[unitBox, skylineMaterial, items.length]}
      frustumCulled={false}
    />
  );
}

function CitySkyline() {
  return (
    <group>
      <InstancedBlocks items={skyline.buildings} />
      <InstancedBlocks items={skyline.lights} />
    </group>
  );
}

function CityGround() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, CITY_BASE_Y - 0.02, 0]}>
      <circleGeometry args={[119, 48]} />
      <meshBasicMaterial color="#09111a" fog={false} toneMapped={false} />
    </mesh>
  );
}

function Tower({ position: [x, z], size: [width, height, depth], accent }) {
  const glow = accent === "orange" ? materials.orangeGlow : materials.cyanGlow;
  const centerY = CITY_BASE_Y + height / 2;
  const topY = CITY_BASE_Y + height;

  return (
    <group position={[x, 0, z]}>
      <Block
        position={[0, centerY, 0]}
        size={[width, height, depth]}
        material={materials.tower}
      />
      <Block
        position={[0, topY, 0]}
        size={[width * 1.25, 0.5, depth * 1.25]}
        material={materials.rail}
      />
      <Block
        position={[0, centerY, depth / 2 + 0.03]}
        size={[0.1, height * 0.75, 0.06]}
        material={glow}
      />
      <Block
        position={[0, topY + 0.4, 0]}
        size={[width * 0.35, 0.3, depth * 0.35]}
        material={glow}
      />
    </group>
  );
}

function IndustrialTowers() {
  return (
    <group>
      {TOWERS.map((tower) => (
        <Tower key={tower.position.join(",")} {...tower} />
      ))}
    </group>
  );
}

export default function DistantCity() {
  return (
    <group>
      <CityGround />
      <CitySkyline />
      <IndustrialTowers />
    </group>
  );
}
