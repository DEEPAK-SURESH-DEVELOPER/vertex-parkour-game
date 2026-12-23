import * as THREE from "three";

const DOME_RADIUS = 120;
const ZENITH = new THREE.Color("#0a1420");
const MID = new THREE.Color("#142638");
const HORIZON = new THREE.Color("#2b4d5f");
const GROUND = new THREE.Color("#0a121a");
const GLOW = new THREE.Color("#7a4528");

function createDomeGeometry() {
  const geometry = new THREE.SphereGeometry(DOME_RADIUS, 32, 20);
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const height = position.getY(i) / DOME_RADIUS;
    const behind = Math.max(0, -position.getZ(i) / DOME_RADIUS);
    if (height < 0) color.copy(HORIZON).lerp(GROUND, Math.min(1, -height * 10));
    else
      color
        .copy(HORIZON)
        .lerp(MID, THREE.MathUtils.smoothstep(height, 0, 0.25))
        .lerp(ZENITH, THREE.MathUtils.smoothstep(height, 0.2, 0.9))
        .lerp(GLOW, Math.pow(behind, 3) * Math.max(0, 1 - height * 5) * 0.5);
    color.toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

const domeGeometry = createDomeGeometry();
export default function SkyDome() {
  return (
    <mesh geometry={domeGeometry} renderOrder={-10} frustumCulled={false}>
      <meshBasicMaterial
        vertexColors
        side={THREE.BackSide}
        fog={false}
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  );
}
