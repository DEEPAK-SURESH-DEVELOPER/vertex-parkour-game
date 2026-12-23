import { useMemo } from "react";
import { Object3D } from "three";
import { Environment, Lightformer } from "@react-three/drei";
import { gameConfig } from "../../config/gameConfig.js";
import { palette } from "./environmentAssets.js";

const { shadowMapSize, reflectionResolution, routeFill } =
  gameConfig.lighting[gameConfig.quality] ?? gameConfig.lighting.medium;

const SHADOW_CENTER = [0, 0, -5];
const KEY_POSITION = [3, 7, -1];
const SHADOW_EXTENT = 9;

export default function EnvironmentLighting() {
  const keyTarget = useMemo(() => new Object3D(), []);
  return (
    <>
      <ambientLight intensity={0.22} />
      <hemisphereLight args={["#6f9ab5", "#1a222b", 0.55]} />
      <primitive object={keyTarget} position={SHADOW_CENTER} />
      <directionalLight
        target={keyTarget}
        position={KEY_POSITION}
        intensity={3.2}
        color="#f0f6ff"
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-SHADOW_EXTENT}
        shadow-camera-right={SHADOW_EXTENT}
        shadow-camera-top={SHADOW_EXTENT}
        shadow-camera-bottom={-SHADOW_EXTENT}
      />
      <pointLight
        position={[-3, 2, -2]}
        color={palette.cyan}
        intensity={12}
        distance={9}
      />
      <pointLight
        position={[3.5, 1.6, -3]}
        color={palette.orange}
        intensity={6}
        distance={7}
      />
      {routeFill && (
        <pointLight
          position={[0, 3.5, -13]}
          color={palette.cyan}
          intensity={18}
          distance={12}
        />
      )}
      <Environment
        resolution={reflectionResolution}
        frames={1}
        environmentIntensity={0.65}
      >
        <Lightformer
          form="rect"
          intensity={2.5}
          color="#6fd8ff"
          position={[-5, 3, -2]}
          scale={[6, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ff9a55"
          position={[5, 2, -4]}
          scale={[5, 1.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#cfe6ff"
          position={[0, 6, 2]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1}
          color="#2f6f8a"
          position={[0, 1, -12]}
          scale={[14, 3, 1]}
        />
      </Environment>
    </>
  );
}
