import { PLATFORM_TYPES } from "./ParkourPlatform.jsx";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import {
  RotatingHammer,
  SpinningBeam,
} from "./Obstacles/RotatingObstacles.jsx";
import { LaserBarrier } from "./Obstacles/LaserBarrier.jsx";
import { HorizontalMovingPlatform } from "./Obstacles/MovingPlatforms.jsx";

const START_FRONT_Z = -2.5;

export const LEVEL_SECTIONS = [
  {
    id: "A",
    label: "Section A",
    steps: [
      { type: "standard", size: [3.4, 3], gap: 0, y: 0, x: 0 },
      { type: "standard", size: [2.6, 2.4], gap: 0.7, y: 0, x: 0 },
    ],
  },
  {
    id: "B",
    label: "Section B",
    steps: [
      { type: "precision", size: [1.8, 1.8], gap: 1.0, y: 0.3, x: 0 },
      { type: "precision", size: [1.8, 1.8], gap: 1.1, y: 0.6, x: -1.2 },
      { type: "precision", size: [1.8, 1.8], gap: 1.0, y: 0.4, x: 0.6 },
      { type: "precision", size: [1.8, 1.8], gap: 1.0, y: 0.9, x: 1.4 },
      { type: "standard", size: [2.4, 2.4], gap: 0.9, y: 0.9, x: 0 },
    ],
  },
  {
    id: "C",
    label: "Section C",
    steps: [
      { type: "ramp", size: [2.2, 5], gap: 0.9, y: 0.9, x: 0, rise: 1.6 },
      { type: "standard", size: [3, 3], gap: 1.2, y: 2.5, x: 0 },
      { type: "beam", size: [0.7, 6], gap: 1.2, y: 2.5, x: 0 },
      { type: "floating", size: [7, 7], gap: 1.0, y: 2.9, x: 0 },
    ],
  },
  {
    id: "D",
    label: "Section D",
    steps: [
      { type: "precision", size: [1.6, 1.6], gap: 1.0, y: 3.0, x: 0 },
      { type: "beam", size: [0.5, 7], gap: 1.0, y: 3.4, x: 1.2 },
      { type: "precision", size: [1.5, 1.5], gap: 1.1, y: 3.7, x: 0.6 },
      { type: "beam", size: [0.45, 8], gap: 1.0, y: 3.7, x: 0.6 },
      { type: "standard", size: [4, 3.5], gap: 0.9, y: 3.2, x: 0 },
    ],
  },
  {
    id: "E",
    label: "Section E",
    steps: [{ type: "reserved", size: [10, 14], gap: 1.0, y: 3.2, x: 0 }],
  },
];

function buildPlacements() {
  const placements = [];
  let cursorZ = START_FRONT_Z;
  let index = 0;
  for (const section of LEVEL_SECTIONS) {
    for (const step of section.steps) {
      const [width, depth] = step.size;
      const entryZ = cursorZ - step.gap;
      cursorZ = entryZ - depth;
      const z = step.type === "ramp" ? entryZ : entryZ - depth / 2;
      placements.push({
        key: `${section.id}-${index++}`,
        sectionId: section.id,
        type: step.type,
        position: [step.x, step.y, z],
        size: step.size,
        rise: step.rise,
        label: step.label,
      });
    }
  }
  return placements;
}

export const LEVEL_PLACEMENTS = buildPlacements();

/** Declarative obstacles; these remain independent of route step generation. */
const OBSTACLE_PLACEMENTS = [
  {
    key: "obs-A-hammer",
    Component: RotatingHammer,
    props: {
      position: [0, 0, -8.3],
      axis: "z",
      speed: 1.2,
      range: 0.55,
      phase: 0,
      armLength: 0.65,
      headSize: [0.42, 0.38, 0.42],
      accent: "cyan",
      scale: 1,
      supportOffset: -1.0,
      pivotOffset: 0.05,
    },
  },
  {
    key: "obs-B-beam",
    Component: SpinningBeam,
    props: {
      position: [0, 1.15, -28.8],
      axis: "y",
      speed: 1.0,
      phase: 0.4,
      length: 2.2,
      width: [0.28, 0.28, 0.28],
      accent: "orange",
      scale: 0.9,
    },
  },
  {
    key: "obs-C-laser",
    Component: LaserBarrier,
    props: {
      position: [0, 2.5, -37.9],
      beamLength: 2.4,
      beamHeight: 1.2,
      beamThickness: 0.06,
      accent: "cyan",
      pulseSpeed: 4.0,
      pulsePhase: 0,
      activeDuration: 2.0,
      inactiveDuration: 1.0,
      cyclePhase: 0.25,
      showWarnings: true,
      scale: 1,
    },
  },
  {
    key: "obs-D-moving",
    Component: HorizontalMovingPlatform,
    props: {
      position: [0.6, 3.2, -63],
      size: [1.8, 0.22, 1.4],
      accent: "cyan",
      axis: "x",
      travel: 1.2,
      speed: 0.8,
      phase: 0,
      scale: 1,
    },
  },
];

const COLLIDER_THICKNESS = {
  standard: 0.4,
  precision: 0.3,
  beam: 0.22,
  floating: 0.5,
  ramp: 0.3,
  reserved: 0.5,
};

export default function LevelLayout({ colliders = false }) {
  return (
    <group name="level-layout">
      {LEVEL_PLACEMENTS.map((p) => {
        const PlatformComponent = PLATFORM_TYPES[p.type];
        if (!PlatformComponent) return null;
        return (
          <PlatformComponent
            key={p.key}
            position={p.position}
            size={p.size}
            rise={p.rise}
            label={p.label}
          />
        );
      })}

      {colliders && (
        <RigidBody type="fixed" colliders={false}>
          {LEVEL_PLACEMENTS.map((p) => {
            const [width, depth] = p.size;
            const halfThickness = (COLLIDER_THICKNESS[p.type] ?? 0.3) / 2;

            if (p.type === "ramp") {
              const rise = p.rise ?? 1.5;
              const slopeLength = Math.hypot(depth, rise);
              const angle = Math.atan2(rise, depth);
              return (
                <CuboidCollider
                  key={`collider-${p.key}`}
                  args={[width / 2, halfThickness, slopeLength / 2]}
                  position={[
                    p.position[0],
                    p.position[1] + rise / 2 - halfThickness * Math.cos(angle),
                    p.position[2] - depth / 2 + halfThickness * Math.sin(angle),
                  ]}
                  rotation={[angle, 0, 0]}
                />
              );
            }

            return (
              <CuboidCollider
                key={`collider-${p.key}`}
                args={[width / 2, halfThickness, depth / 2]}
                position={[
                  p.position[0],
                  p.position[1] - halfThickness,
                  p.position[2],
                ]}
              />
            );
          })}
        </RigidBody>
      )}

      {OBSTACLE_PLACEMENTS.map(({ key, Component, props }) => (
        <Component key={key} {...props} />
      ))}
    </group>
  );
}
