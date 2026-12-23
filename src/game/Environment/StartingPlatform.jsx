import Block from "./Block.jsx";
import {
  materials,
  padRingGeometry,
  unitCylinder,
} from "./environmentAssets.js";

const SIDES = [-1, 1];
const GANTRY_Z = -2.1;

function PlatformDeck() {
  return (
    <group>
      <Block
        position={[0, -0.18, 0]}
        size={[7, 0.36, 5]}
        material={materials.deck}
        receiveShadow
      />
      <Block
        position={[0, -0.61, 0]}
        size={[6.2, 0.5, 4.2]}
        material={materials.hull}
      />
      {SIDES.map((side) => (
        <Block
          key={`panel-${side}`}
          position={[side * 2.2, 0.01, 0]}
          size={[1.9, 0.02, 4.3]}
          material={materials.panel}
          receiveShadow
        />
      ))}
      {SIDES.map((side) => (
        <Block
          key={`rail-${side}`}
          position={[side * 3.44, 0.03, 0]}
          size={[0.12, 0.06, 4.76]}
          material={materials.rail}
        />
      ))}
      <Block
        position={[0, 0.03, 2.44]}
        size={[7, 0.06, 0.12]}
        material={materials.rail}
      />
      <Block
        position={[0, 0.03, -2.44]}
        size={[7, 0.06, 0.12]}
        material={materials.rail}
      />
    </group>
  );
}

function PlatformAccentLights() {
  return (
    <group>
      {SIDES.map((side) => (
        <Block
          key={`edge-${side}`}
          position={[side * 3.3, 0.02, 0]}
          size={[0.05, 0.04, 4.4]}
          material={materials.cyanGlow}
        />
      ))}
      <Block
        position={[0, 0.02, 2.3]}
        size={[6.4, 0.04, 0.05]}
        material={materials.cyanGlow}
      />
      <Block
        position={[0, -0.5, 2.12]}
        size={[5.4, 0.04, 0.04]}
        material={materials.cyanGlow}
      />
      {SIDES.map((side) => (
        <Block
          key={`marker-${side}`}
          position={[side * 2.7, 0.03, 2.05]}
          size={[0.9, 0.02, 0.07]}
          material={materials.orangeGlow}
        />
      ))}
    </group>
  );
}

function SpawnPad() {
  return (
    <group>
      <mesh
        geometry={unitCylinder}
        material={materials.pad}
        position={[0, 0.02, 0]}
        scale={[1.2, 0.04, 1.2]}
        receiveShadow
      />
      <mesh
        geometry={padRingGeometry}
        material={materials.cyanGlow}
        position={[0, 0.046, 0]}
        scale={1.1}
      />
      <mesh
        geometry={padRingGeometry}
        material={materials.orangeGlow}
        position={[0, 0.046, 0]}
        scale={0.62}
      />
    </group>
  );
}

function BackGantry() {
  return (
    <group position={[0, 0, GANTRY_Z]}>
      {SIDES.map((side) => (
        <group key={side} position={[side * 3, 0, 0]}>
          <Block
            position={[0, 0.15, 0]}
            size={[0.55, 0.3, 0.55]}
            material={materials.rail}
            castShadow
          />
          <Block
            position={[0, 1.45, 0]}
            size={[0.26, 2.8, 0.26]}
            material={materials.pylon}
            castShadow
          />
          <Block
            position={[0, 1.5, 0.15]}
            size={[0.04, 2.2, 0.04]}
            material={materials.cyanGlow}
          />
        </group>
      ))}
      <Block
        position={[0, 2.9, 0]}
        size={[6.6, 0.28, 0.3]}
        material={materials.pylon}
        castShadow
      />
      <Block
        position={[0, 2.68, 0.1]}
        size={[4.2, 0.05, 0.05]}
        material={materials.orangeGlow}
      />
    </group>
  );
}

export default function StartingPlatform() {
  return (
    <group>
      <PlatformDeck />
      <PlatformAccentLights />
      <SpawnPad />
      <BackGantry />
    </group>
  );
}
