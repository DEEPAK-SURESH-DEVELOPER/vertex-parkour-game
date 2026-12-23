import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Float, OrbitControls } from "@react-three/drei";
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import { gameConfig } from "../../config/gameConfig.js";
import DistantCity from "../Environment/DistantCity.jsx";
import EnvironmentLighting from "../Environment/EnvironmentLighting.jsx";
import LevelLayout from "../Environment/LevelLayout.jsx";
import SkyDome from "../Environment/SkyDome.jsx";
import StartingPlatform from "../Environment/StartingPlatform.jsx";
import PlayerController from "../Player/PlayerController.jsx";

const BACKGROUND = "#111c28";
const PLAYER_BASE_Y = 0.05;

function PlayerPlaceholder() {
  return (
    <group position={[0, PLAYER_BASE_Y, 0]}>
      <mesh castShadow position={[0, 0.68, 0]}>
        <capsuleGeometry args={[0.25, 0.75, 6, 12]} />
        <meshStandardMaterial
          color="#d8e4ea"
          roughness={0.35}
          metalness={0.35}
        />
      </mesh>
      <mesh castShadow position={[0, 1.45, 0]}>
        <sphereGeometry args={[0.2, 20, 16]} />
        <meshStandardMaterial color="#edf4f6" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.48, 0.16]}>
        <boxGeometry args={[0.26, 0.09, 0.08]} />
        <meshStandardMaterial
          color="#43d9fa"
          emissive="#14bde5"
          emissiveIntensity={2.2}
        />
      </mesh>
      {[-0.15, 0.15].map((x) => (
        <mesh key={x} castShadow position={[x, 0.13, 0]}>
          <boxGeometry args={[0.2, 0.28, 0.25]} />
          <meshStandardMaterial
            color="#536b79"
            metalness={0.55}
            roughness={0.38}
          />
        </mesh>
      ))}
    </group>
  );
}

function WorldEnvironment({ colliders = false }) {
  return (
    <>
      <color attach="background" args={[BACKGROUND]} />
      <fog
        attach="fog"
        args={[gameConfig.fog.color, gameConfig.fog.near, gameConfig.fog.far]}
      />
      <EnvironmentLighting />
      <SkyDome />
      <DistantCity />
      <StartingPlatform />
      <LevelLayout colliders={colliders} />
    </>
  );
}

export default function World({ mode = "preview" }) {
  if (mode === "gameplay") {
    return (
      <div className="world world--gameplay">
        <Canvas
          camera={{ fov: gameConfig.camera.fov, position: [0, 3.5, 8] }}
          shadows
          dpr={[1, 1.5]}
          gl={{ antialias: true }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -18, 0]}>
              <WorldEnvironment colliders />
              <RigidBody type="fixed" colliders={false}>
                <CuboidCollider
                  args={[3.5, 0.25, 2.5]}
                  position={[0, -0.25, 0]}
                />
              </RigidBody>
              <PlayerController />
            </Physics>
          </Suspense>
        </Canvas>
      </div>
    );
  }

  return (
    <div className="world">
      <Canvas
        camera={{
          fov: gameConfig.camera.fov,
          position: gameConfig.camera.position,
        }}
        shadows
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
      >
        <WorldEnvironment />
        <Float speed={1.1} rotationIntensity={0.03} floatIntensity={0.02}>
          <PlayerPlaceholder />
        </Float>
        <ContactShadows
          position={[0, 0.06, 0]}
          opacity={0.45}
          scale={[6.8, 4.8]}
          blur={2.2}
          far={3}
        />
        <OrbitControls
          enablePan={false}
          minDistance={gameConfig.camera.minDistance}
          maxDistance={gameConfig.camera.maxDistance}
          minPolarAngle={gameConfig.camera.minPolarAngle}
          maxPolarAngle={gameConfig.camera.maxPolarAngle}
          minAzimuthAngle={-gameConfig.camera.maxAzimuthAngle}
          maxAzimuthAngle={gameConfig.camera.maxAzimuthAngle}
          target={gameConfig.camera.lookAt}
        />
      </Canvas>
      <span className="scene-tag">
        PREVIEW BUILD <i />
      </span>
    </div>
  );
}
