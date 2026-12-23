import { unitBox } from "./environmentAssets.js";

export default function Block({
  position,
  size,
  material,
  castShadow = false,
  receiveShadow = false,
}) {
  return (
    <mesh
      geometry={unitBox}
      material={material}
      position={position}
      scale={size}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}
