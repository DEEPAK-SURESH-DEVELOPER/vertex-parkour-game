import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide } from "three";
import {
  ObstacleAnchor,
  ObstacleBox,
  ObstacleCylinder,
  ObstacleStripe,
} from "./ObstacleParts.jsx";
import { materials, unitBox, unitCylinder } from "../environmentAssets.js";

/**
 * Visual-only animated laser barrier.
 *
 * Structure:
 *  - Outer ObstacleAnchor is the world placement (stationary).
 *  - Two emitter units (stationary) at ±beamLength/2 along the local X axis.
 *  - A beam mesh between the emitters whose opacity, emissive intensity, and
 *    visibility are driven by useFrame.
 *
 * Props:
 *  - position         : [x, y, z] world position of the barrier center. Default [0, 0, 0].
 *  - beamLength       : distance between emitters in world units. Default 3.0.
 *  - beamHeight       : vertical position of the beam above the anchor. Default 1.2.
 *  - beamThickness    : beam radius (cylinder). Default 0.035.
 *  - accent           : 'cyan' | 'orange'. Default 'cyan'.
 *  - pulseSpeed       : radians/sec for the emissive pulse. Default 4.0.
 *  - pulsePhase       : initial pulse offset in radians. Default 0.
 *  - activeDuration   : seconds the beam stays active per cycle. Default 2.0.
 *  - inactiveDuration : seconds the beam stays inactive per cycle. Default 1.0.
 *  - cyclePhase       : initial offset (0..1) within the active/inactive cycle. Default 0.
 *  - showWarnings     : render small warning lights on the emitters. Default true.
 *  - scale            : uniform scale applied to the inner assembly. Default 1.
 *
 * Animation:
 *  - Pulse: emissive intensity and beam opacity follow
 *      pulse = 0.5 + 0.5 * sin(t * pulseSpeed + pulsePhase)
 *  - Activation cycle (scalar time-based, no allocations):
 *      period = activeDuration + inactiveDuration
 *      phase  = ((t + cyclePhase * period) % period) / period
 *      active = phase < activeDuration / period
 *  - When inactive, the beam's visible scale and material opacity are driven to 0.
 *  - Emissive/opacity materials are created ONCE per component instance via useMemo
 *    and disposed in a cleanup effect, so animation never touches the shared
 *    environmentAssets materials.
 *
 * Safety notes:
 *  - materials.cyanGlow / cyanSoft / orangeGlow are shared globals. This component
 *    does NOT mutate them. It clones one material per instance for the beam and
 *    one for the warning indicators, animates only the clones, and disposes them
 *    on unmount.
 *  - No React state, no per-frame allocations, no lights, no postprocessing,
 *    no physics/collision/gameplay.
 */
export function LaserBarrier({
  position = [0, 0, 0],
  beamLength = 3.0,
  beamHeight = 1.2,
  beamThickness = 0.035,
  accent = "cyan",
  pulseSpeed = 4.0,
  pulsePhase = 0,
  activeDuration = 2.0,
  inactiveDuration = 1.0,
  cyclePhase = 0,
  showWarnings = true,
  scale = 1,
}) {
  const beamRef = useRef(null);
  const warnRef = useRef(null);

  // Instance-local clones of the shared emissive material. Animating these
  // keeps the shared environmentAssets materials untouched.
  const beamMaterial = useMemo(() => {
    const source =
      accent === "orange" ? materials.orangeGlow : materials.cyanGlow;
    const clone = source.clone();
    clone.transparent = true;
    clone.opacity = 1;
    clone.depthWrite = false;
    clone.side = DoubleSide;
    return clone;
  }, [accent]);

  const warnMaterial = useMemo(() => {
    const source =
      accent === "orange" ? materials.orangeGlow : materials.cyanSoft;
    const clone = source.clone();
    clone.transparent = true;
    clone.opacity = 1;
    return clone;
  }, [accent]);

  useEffect(() => {
    return () => {
      beamMaterial.dispose();
      warnMaterial.dispose();
    };
  }, [beamMaterial, warnMaterial]);

  // Precompute cycle timing scalars outside the frame loop.
  const period = Math.max(0.0001, activeDuration + inactiveDuration);
  const activeFraction = activeDuration / period;
  const cycleOffset = cyclePhase * period;

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Pulse in [0, 1]
    const pulse = 0.5 + 0.5 * Math.sin(t * pulseSpeed + pulsePhase);

    // Activation cycle in [0, 1) — scalar math only.
    const cycle = ((t + cycleOffset) % period) / period;
    const isActive = cycle < activeFraction;

    // Beam material + scale
    const beam = beamRef.current;
    if (beam) {
      if (isActive) {
        // Subtle thickness breathing; base thickness stays the main visual.
        const s = 1 + 0.15 * pulse;
        beam.scale.y = s;
        beamMaterial.opacity = 0.55 + 0.45 * pulse;
        // emissiveIntensity exists on MeshStandardMaterial clones.
        if ("emissiveIntensity" in beamMaterial) {
          beamMaterial.emissiveIntensity = 0.8 + 1.6 * pulse;
        }
      } else {
        beam.scale.y = 0.0001;
        beamMaterial.opacity = 0;
        if ("emissiveIntensity" in beamMaterial) {
          beamMaterial.emissiveIntensity = 0;
        }
      }
    }

    // Warning indicators pulse independently of the beam.
    const warn = warnRef.current;
    if (warn) {
      const warnPulse = 0.5 + 0.5 * Math.sin(t * pulseSpeed * 1.7 + pulsePhase);
      warnMaterial.opacity = isActive
        ? 0.55 + 0.4 * warnPulse
        : 0.25 + 0.15 * warnPulse;
    }
  });

  const half = beamLength * 0.5;
  const emitterWidth = 0.22;
  const emitterHeight = 0.32;
  const emitterDepth = 0.28;

  return (
    <ObstacleAnchor position={position}>
      <group scale={scale}>
        {/* Left emitter */}
        <Emitter
          side={-1}
          x={-half}
          beamHeight={beamHeight}
          width={emitterWidth}
          height={emitterHeight}
          depth={emitterDepth}
          accent={accent}
        />
        {/* Right emitter */}
        <Emitter
          side={1}
          x={half}
          beamHeight={beamHeight}
          width={emitterWidth}
          height={emitterHeight}
          depth={emitterDepth}
          accent={accent}
        />

        {/* Beam: unitCylinder rotated to lie along X, scaled to beamLength.
            Positioned at beamHeight above the anchor, centered between emitters. */}
        <mesh
          ref={beamRef}
          geometry={unitCylinder}
          material={beamMaterial}
          position={[0, beamHeight, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[beamThickness, beamLength - emitterWidth, beamThickness]}
        />

        {/* Warning indicator lights on each emitter (optional) */}
        {showWarnings && (
          <group ref={warnRef}>
            <mesh
              geometry={unitBox}
              material={warnMaterial}
              position={[-half, beamHeight + emitterHeight * 0.5 + 0.05, 0]}
              scale={[0.08, 0.08, 0.08]}
            />
            <mesh
              geometry={unitBox}
              material={warnMaterial}
              position={[half, beamHeight + emitterHeight * 0.5 + 0.05, 0]}
              scale={[0.08, 0.08, 0.08]}
            />
          </group>
        )}
      </group>
    </ObstacleAnchor>
  );
}

/**
 * Internal: industrial emitter housing.
 * Stationary; rendered on both sides of the barrier.
 * Uses shared materials only (via ObstacleBox / ObstacleStripe).
 */
function Emitter({ x, beamHeight, width, height, depth, accent }) {
  const accentMat =
    accent === "orange" ? materials.orangeGlow : materials.cyanSoft;
  return (
    <group position={[x, 0, 0]}>
      {/* Base / foot */}
      <ObstacleBox
        position={[0, 0.06, 0]}
        size={[width * 1.4, 0.12, depth * 1.4]}
        material={materials.concrete}
      />
      {/* Main housing */}
      <ObstacleBox
        position={[0, beamHeight * 0.5, 0]}
        size={[width, beamHeight + height * 0.5, depth]}
        material={materials.pylon}
      />
      {/* Emitter head (faces the beam direction) */}
      <ObstacleBox
        position={[0, beamHeight, 0]}
        size={[width * 1.1, height, depth * 1.1]}
        material={materials.hull}
      />
      {/* Accent stripe on the outward face */}
      <ObstacleStripe
        position={[0, beamHeight, -depth * 0.6]}
        size={[width * 0.9, 0.04, 0.02]}
        material={accentMat}
      />
      {/* Small top cap */}
      <ObstacleCylinder
        position={[0, beamHeight + height * 0.5 + 0.06, 0]}
        size={[0.06, 0.12, 0.06]}
        material={materials.joint}
      />
      {/* Emitter lens facing inward (drawn as a small box, low-cost) */}
      <ObstacleBox
        position={[0, beamHeight, 0]}
        size={[0.04, height * 0.7, depth * 0.7]}
        material={accentMat}
      />
    </group>
  );
}
