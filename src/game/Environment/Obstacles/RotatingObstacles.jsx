import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  ObstacleAnchor,
  ObstacleBox,
  ObstacleCylinder,
  ObstaclePivotHub,
  ObstacleStripe,
} from "./ObstacleParts.jsx";
import { materials } from "../environmentAssets.js";

/**
 * Visual-only rotating mechanical hammer.
 *
 * Geometry:
 *  - The fixed support is centered at supportOffset; the pivot is at
 *    pivotOffset. The bracket spans between them.
 *  - The rotating group is located exactly at the pivot. Its arm extends down
 *    local -Y and swings in XY around local Z.
 *  - Check the full rotated box bounds when setting these values. The head's
 *    X half-extent is headSize[0]/2*cos(angle) + headSize[1]/2*sin(angle),
 *    so the unrotated width alone underestimates the swept volume.
 *
 * Props:
 *  - position       : world position of the support base. Default [0, 0, 0].
 *  - axis           : 'x' | 'y' | 'z' — rotation axis. Default 'z' (visible
 *                     vertical swing; 'y' with a -Y arm produces no visible
 *                     motion and should not be used; 'x' swings in the YZ plane
 *                     and has similar clearance requirements to 'z').
 *  - speed          : radians/sec (signed). Default 1.4.
 *  - range          : max swing angle in radians (oscillates ±range). Default 1.1.
 *                     range = 0 → continuous rotation.
 *  - phase          : initial offset in radians. Default 0.
 *  - armLength      : arm length from hinge to head center. Default 1.6.
 *  - headSize       : hammer head dimensions [x, y, z]. Default [0.7, 0.5, 0.7].
 *  - accent         : 'cyan' | 'orange'. Default 'cyan'.
 *  - scale          : uniform scale applied to the inner assembly. Default 1.
 *  - supportOffset  : local X position of the fixed support. Default 0.
 *  - pivotOffset    : horizontal offset of the hinge from the tower center.
 *                     This value is in anchor-local X. Default 0.5.
 */
export function RotatingHammer({
  position = [0, 0, 0],
  axis = "z",
  speed = 1.4,
  range = 1.1,
  phase = 0,
  armLength = 1.6,
  headSize = [0.7, 0.5, 0.7],
  accent = "cyan",
  scale = 1,
  supportOffset = 0,
  pivotOffset = 0.5,
}) {
  const rotatingRef = useRef(null);
  const isOscillating = range > 0;
  const accentMaterial =
    accent === "orange" ? materials.orangeGlow : materials.cyanGlow;

  useFrame((state) => {
    const group = rotatingRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    const angle = isOscillating
      ? phase + Math.sin(t * speed) * range
      : phase + t * speed;
    group.rotation[axis] = angle;
  });

  const towerHeight = 1.6;
  const towerWidth = 0.35;
  const pivotY = towerHeight;
  const pivotX = pivotOffset;
  const supportX = supportOffset;

  const armMidY = -armLength * 0.5;
  const headY = -armLength;

  const bracketSpan = pivotX - supportX;
  const bracketLength = Math.abs(bracketSpan);
  const bracketMidX = (supportX + pivotX) * 0.5;

  return (
    <ObstacleAnchor position={position}>
      <group scale={scale}>
        {/* Stationary base & tower */}
        <ObstacleBox
          position={[supportX, 0.05, 0]}
          size={[supportOffset === 0 ? 0.9 : 0.6, 0.1, 0.9]}
          material={materials.concrete}
        />
        <ObstacleBox
          position={[supportX, towerHeight * 0.5, 0]}
          size={[towerWidth, towerHeight, towerWidth]}
          material={materials.pylon}
        />
        <ObstacleBox
          position={[supportX + 0.14, 0.4, 0]}
          size={[0.06, 0.45, 0.08]}
          material={materials.rail}
          rotation={[0, 0, -0.5]}
        />
        <ObstacleBox
          position={[supportX - 0.14, 0.4, 0]}
          size={[0.06, 0.45, 0.08]}
          material={materials.rail}
          rotation={[0, 0, 0.5]}
        />

        {/* Stationary hinge bracket */}
        <ObstacleBox
          position={[bracketMidX, pivotY, 0]}
          size={[bracketLength, 0.08, 0.22]}
          material={materials.joint}
        />
        <ObstacleBox
          position={[pivotX + (bracketSpan >= 0 ? 0.08 : -0.08), pivotY, 0]}
          size={[0.16, 0.16, 0.24]}
          material={materials.hull}
        />

        {/* Stationary pivot hub */}
        <group position={[pivotX, pivotY, 0]}>
          <ObstaclePivotHub
            material={materials.joint}
            accent={accentMaterial}
          />
        </group>

        {/* Rotating assembly */}
        <group ref={rotatingRef} position={[pivotX, pivotY, 0]}>
          <ObstacleBox
            position={[0, armMidY, 0]}
            size={[0.16, armLength, 0.16]}
            material={materials.panel}
          />
          <ObstacleBox
            position={[0, armMidY * 0.5, 0]}
            size={[0.2, 0.06, 0.2]}
            material={materials.joint}
          />
          <ObstacleBox
            position={[0, armMidY * 1.4, 0]}
            size={[0.2, 0.06, 0.2]}
            material={materials.joint}
          />

          <group position={[0, headY, 0]}>
            <ObstacleBox
              position={[0, 0, 0]}
              size={headSize}
              material={materials.hull}
            />
            <ObstacleStripe
              position={[headSize[0] * 0.5 + 0.01, 0, 0]}
              size={[0.04, headSize[1] * 0.7, headSize[2] * 0.7]}
              material={accentMaterial}
            />
            <ObstacleStripe
              position={[-headSize[0] * 0.5 - 0.01, 0, 0]}
              size={[0.04, headSize[1] * 0.7, headSize[2] * 0.7]}
              material={accentMaterial}
            />
            <ObstacleStripe
              position={[0, headSize[1] * 0.5 + 0.01, 0]}
              size={[headSize[0] * 0.9, 0.03, headSize[2] * 0.9]}
              material={materials.hazard}
            />
          </group>
        </group>
      </group>
    </ObstacleAnchor>
  );
}

/**
 * Visual-only spinning beam obstacle. Unchanged from the previously integrated
 * version — no source-proven issue.
 */
export function SpinningBeam({
  position = [0, 0, 0],
  axis = "y",
  speed = 1.2,
  phase = 0,
  length = 4.0,
  width = [0.22, 0.22, 0.22],
  accent = "cyan",
  scale = 1,
}) {
  const rotatingRef = useRef(null);
  const accentMaterial =
    accent === "orange" ? materials.orangeGlow : materials.cyanGlow;

  useFrame((state) => {
    const group = rotatingRef.current;
    if (!group) return;
    group.rotation[axis] = phase + state.clock.elapsedTime * speed;
  });

  const half = length * 0.5;
  const endCapSize = [width[0] * 1.6, width[1] * 1.6, width[2] * 1.6];

  return (
    <ObstacleAnchor position={position}>
      <group scale={scale}>
        <ObstacleBox
          position={[0, -0.35, 0]}
          size={[0.5, 0.2, 0.5]}
          material={materials.concrete}
        />
        <ObstacleCylinder
          position={[0, -0.2, 0]}
          size={[0.16, 0.2, 0.16]}
          material={materials.joint}
        />

        <ObstaclePivotHub material={materials.joint} accent={accentMaterial} />

        <group ref={rotatingRef}>
          <ObstacleBox
            position={[half * 0.5, 0, 0]}
            size={[half, width[1], width[2]]}
            material={materials.panel}
          />
          <ObstacleBox
            position={[-half * 0.5, 0, 0]}
            size={[half, width[1], width[2]]}
            material={materials.panel}
          />
          <ObstacleBox
            position={[0, 0, 0]}
            size={[width[0] * 1.4, width[1] * 1.3, width[2] * 1.4]}
            material={materials.joint}
          />

          <group position={[half, 0, 0]}>
            <ObstacleBox
              position={[0, 0, 0]}
              size={endCapSize}
              material={materials.hull}
            />
            <ObstacleStripe
              position={[endCapSize[0] * 0.5 + 0.01, 0, 0]}
              size={[0.03, endCapSize[1] * 0.6, endCapSize[2] * 0.6]}
              material={accentMaterial}
            />
          </group>
          <group position={[-half, 0, 0]}>
            <ObstacleBox
              position={[0, 0, 0]}
              size={endCapSize}
              material={materials.hull}
            />
            <ObstacleStripe
              position={[-endCapSize[0] * 0.5 - 0.01, 0, 0]}
              size={[0.03, endCapSize[1] * 0.6, endCapSize[2] * 0.6]}
              material={accentMaterial}
            />
          </group>

          <ObstacleStripe
            position={[half * 0.5, width[1] * 0.5 + 0.005, 0]}
            size={[width[0] * 0.6, 0.02, width[2] * 0.9]}
            material={materials.hazard}
          />
          <ObstacleStripe
            position={[-half * 0.5, width[1] * 0.5 + 0.005, 0]}
            size={[width[0] * 0.6, 0.02, width[2] * 0.9]}
            material={materials.hazard}
          />
        </group>
      </group>
    </ObstacleAnchor>
  );
}
