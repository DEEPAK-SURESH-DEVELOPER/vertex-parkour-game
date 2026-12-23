import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  ObstacleAnchor,
  ObstacleBox,
  ObstacleCylinder,
  ObstacleStripe,
} from "./ObstacleParts.jsx";
import { materials } from "../environmentAssets.js";

/**
 * Visual-only horizontally moving platform.
 *
 * Structure:
 *  - Outer ObstacleAnchor is the world placement (stationary).
 *  - An inner moving group holds the platform deck + accent trim and slides
 *    along the configured axis between ±travel/2 around the anchor.
 *
 * Props:
 *  - position   : [x, y, z] world position of the platform's rest center.
 *                 This is the midpoint of the motion path (t = 0 sits here
 *                 unless phase ≠ 0). Default [0, 0, 0].
 *  - size       : [width, thickness, depth] of the deck. Default [2.4, 0.22, 2.4].
 *  - accent     : 'cyan' | 'orange'. Default 'cyan'.
 *  - axis       : 'x' | 'z' — horizontal axis of motion. Default 'x'.
 *  - travel     : total travel distance in world units (peak-to-peak).
 *                 Motion is centered on `position`: from -travel/2 to +travel/2.
 *                 Default 3.0.
 *  - speed      : angular frequency in radians/sec for the sine motion.
 *                 Period = 2π / speed. Default 0.9.
 *  - phase      : initial offset in radians. Default 0.
 *  - scale      : uniform scale applied to the inner assembly. Default 1.
 *
 * Motion:
 *  - offset(t) = sin(t * speed + phase) * (travel / 2)
 *  - position along `axis` = rest + offset(t)
 *  - Frame-rate independent (uses clock.elapsedTime, not delta).
 *
 * Notes:
 *  - No React state, no per-frame allocations.
 *  - Only the inner moving group's position[axis] is mutated per frame.
 *  - Shared materials are read-only; nothing is cloned or mutated.
 *  - Visual only: no collision, no physics, no player attachment.
 */
export function HorizontalMovingPlatform({
  position = [0, 0, 0],
  size = [2.4, 0.22, 2.4],
  accent = "cyan",
  axis = "x",
  travel = 3.0,
  speed = 0.9,
  phase = 0,
  scale = 1,
}) {
  const movingRef = useRef(null);
  const accentMat =
    accent === "orange" ? materials.orangeGlow : materials.cyanSoft;
  const halfTravel = travel * 0.5;
  const [w, t, d] = size;

  useFrame((state) => {
    const group = movingRef.current;
    if (!group) return;
    const offset =
      Math.sin(state.clock.elapsedTime * speed + phase) * halfTravel;
    group.position[axis] = offset;
  });

  return (
    <ObstacleAnchor position={position}>
      <group scale={scale}>
        {/* Stationary rail/guide track on the anchor plane to show motion path */}
        <GuideTrack
          axis={axis}
          length={travel + w}
          thickness={0.06}
          width={w}
        />

        {/* Moving deck */}
        <group ref={movingRef}>
          <ObstacleBox
            position={[0, 0, 0]}
            size={[w, t, d]}
            material={materials.deck}
          />
          {/* Top surface accent strip (visible landing cue) */}
          <ObstacleStripe
            position={[0, t * 0.5 + 0.005, 0]}
            size={[w * 0.85, 0.02, d * 0.85]}
            material={accentMat}
          />
          {/* Underside trim */}
          <ObstacleBox
            position={[0, -t * 0.5 - 0.04, 0]}
            size={[w * 0.7, 0.08, d * 0.7]}
            material={materials.hull}
          />
        </group>
      </group>
    </ObstacleAnchor>
  );
}

/**
 * Visual-only vertically moving platform.
 *
 * Structure:
 *  - Outer ObstacleAnchor is the world placement (stationary).
 *  - An inner moving group holds the platform deck and slides along Y between
 *    ±travel/2 around the anchor.
 *
 * Props:
 *  - position   : [x, y, z] world position of the platform's rest height.
 *                 Motion is centered on this Y: from -travel/2 to +travel/2.
 *                 Default [0, 0, 0].
 *  - size       : [width, thickness, depth] of the deck. Default [2.4, 0.22, 2.4].
 *  - accent     : 'cyan' | 'orange'. Default 'cyan'.
 *  - travel     : total vertical travel distance in world units. Default 2.4.
 *  - speed      : angular frequency in radians/sec. Period = 2π / speed. Default 0.8.
 *  - phase      : initial offset in radians. Default 0.
 *  - scale      : uniform scale applied to the inner assembly. Default 1.
 *
 * Motion:
 *  - offset(t) = sin(t * speed + phase) * (travel / 2)
 *  - world Y  = position[1] + offset(t)
 *
 * Notes:
 *  - Same performance and safety constraints as HorizontalMovingPlatform.
 */
export function VerticalMovingPlatform({
  position = [0, 0, 0],
  size = [2.4, 0.22, 2.4],
  accent = "cyan",
  travel = 2.4,
  speed = 0.8,
  phase = 0,
  scale = 1,
}) {
  const movingRef = useRef(null);
  const accentMat =
    accent === "orange" ? materials.orangeGlow : materials.cyanSoft;
  const halfTravel = travel * 0.5;
  const [w, t, d] = size;

  useFrame((state) => {
    const group = movingRef.current;
    if (!group) return;
    group.position.y =
      Math.sin(state.clock.elapsedTime * speed + phase) * halfTravel;
  });

  return (
    <ObstacleAnchor position={position}>
      <group scale={scale}>
        {/* Stationary vertical guide posts at the corners */}
        <GuidePosts width={w} depth={d} travel={travel} />

        {/* Moving deck */}
        <group ref={movingRef}>
          <ObstacleBox
            position={[0, 0, 0]}
            size={[w, t, d]}
            material={materials.deck}
          />
          <ObstacleStripe
            position={[0, t * 0.5 + 0.005, 0]}
            size={[w * 0.85, 0.02, d * 0.85]}
            material={accentMat}
          />
          <ObstacleBox
            position={[0, -t * 0.5 - 0.04, 0]}
            size={[w * 0.7, 0.08, d * 0.7]}
            material={materials.hull}
          />
        </group>
      </group>
    </ObstacleAnchor>
  );
}

/* ---------- Internal: stationary visual supports ---------- */

/**
 * Horizontal guide rail rendered along the motion axis on the anchor plane.
 * Provides a visual reference for the platform's path. Stationary; not animated.
 */
function GuideTrack({ axis, length, thickness, width }) {
  if (axis === "z") {
    return (
      <ObstacleBox
        position={[0, -thickness * 0.5, 0]}
        size={[width * 0.25, thickness, length]}
        material={materials.rail}
      />
    );
  }
  // default: x
  return (
    <ObstacleBox
      position={[0, -thickness * 0.5, 0]}
      size={[length, thickness, width * 0.25]}
      material={materials.rail}
    />
  );
}

/**
 * Vertical guide posts at the four corners of the platform's footprint.
 * Visual reference for the vertical path. Stationary; not animated.
 */
function GuidePosts({ width, depth, travel }) {
  const postHeight = travel + 0.4;
  const postSize = 0.06;
  const hx = width * 0.42;
  const hz = depth * 0.42;
  return (
    <group>
      <ObstacleCylinder
        position={[hx, 0, hz]}
        size={[postSize, postHeight, postSize]}
        material={materials.rail}
      />
      <ObstacleCylinder
        position={[-hx, 0, hz]}
        size={[postSize, postHeight, postSize]}
        material={materials.rail}
      />
      <ObstacleCylinder
        position={[hx, 0, -hz]}
        size={[postSize, postHeight, postSize]}
        material={materials.rail}
      />
      <ObstacleCylinder
        position={[-hx, 0, -hz]}
        size={[postSize, postHeight, postSize]}
        material={materials.rail}
      />
    </group>
  );
}
