import Block from "./Block.jsx";
import { getHazardGeometry, materials } from "./environmentAssets.js";

const SIDES = [-1, 1];
const STRIP = 0.05;
const ACCENTS = { cyan: materials.cyanGlow, orange: materials.orangeGlow };

// Conventions for every platform below:
// - `position` is [x, topY, z]: the center of the top (walkable) surface.
// - `size` is [width (x), depth (z)] of the top surface.
// - Geometry hangs below the top surface; nothing rises above y + 0.08.

// Surface families: dark brushed-metal decking with a plate, or bare concrete.
const SURFACES = {
  metal: { body: materials.deck, plate: materials.panel, plateTop: 0.02 },
  concrete: { body: materials.concrete, plate: null, plateTop: 0 },
};

function HazardStrip({ position, length, width }) {
  return (
    <mesh
      geometry={getHazardGeometry(length, width)}
      material={materials.hazard}
      position={position}
      receiveShadow
    />
  );
}

// hazardEdges: 1 = near (+z) edge, -1 = far (-z) edge.
export function StandardPlatform({
  position = [0, 0, 0],
  size = [4, 4],
  thickness = 0.4,
  accent = "cyan",
  surface = "metal",
  hazardEdges = [-1],
}) {
  const [width, depth] = size;
  const glow = ACCENTS[accent];
  const { body, plate, plateTop } = SURFACES[surface];
  const seamTop = plateTop + 0.004;
  const seams = depth >= 6 ? [-depth / 4, depth / 4] : [0];
  const hasCornerPlates = plate && width >= 3 && depth >= 3;

  return (
    <group position={position}>
      <Block
        position={[0, -thickness / 2, 0]}
        size={[width, thickness, depth]}
        material={body}
        receiveShadow
      />
      <Block
        position={[0, -thickness - 0.15, 0]}
        size={[width * 0.8, 0.3, depth * 0.8]}
        material={materials.hull}
      />
      {plate && (
        <Block
          position={[0, 0.01, 0]}
          size={[width - 0.5, 0.02, depth - 0.5]}
          material={plate}
          receiveShadow
        />
      )}
      {SIDES.map((side) => (
        <Block
          key={side}
          position={[side * (width / 2 - 0.1), 0.02, 0]}
          size={[STRIP, 0.04, depth - 0.3]}
          material={glow}
        />
      ))}
      {seams.map((z) => (
        <Block
          key={z}
          position={[0, seamTop / 2, z]}
          size={[width - 0.5, seamTop, 0.03]}
          material={materials.joint}
        />
      ))}
      {hasCornerPlates &&
        SIDES.flatMap((sx) =>
          SIDES.map((sz) => (
            <Block
              key={`${sx}${sz}`}
              position={[
                sx * (width / 2 - 0.45),
                0.013,
                sz * (depth / 2 - 0.45),
              ]}
              size={[0.3, 0.026, 0.3]}
              material={materials.joint}
            />
          )),
        )}
      {hazardEdges.map((end) => (
        <HazardStrip
          key={end}
          position={[0, plateTop + 0.003, end * (depth / 2 - 0.25)]}
          length={Math.max(0.6, width - 0.9)}
        />
      ))}
    </group>
  );
}

// Concrete slab on a dark joint collar: reads as a heavier, fixed jump marker.
export function PrecisionPad({
  position = [0, 0, 0],
  size = [1.8, 1.8],
  thickness = 0.3,
  accent = "orange",
}) {
  const [width, depth] = size;
  const glow = ACCENTS[accent];

  return (
    <group position={position}>
      <Block
        position={[0, -thickness / 2, 0]}
        size={[width, thickness, depth]}
        material={materials.concrete}
        receiveShadow
      />
      <Block
        position={[0, -thickness - 0.18, 0]}
        size={[width * 0.5, 0.36, depth * 0.5]}
        material={materials.joint}
      />
      {SIDES.map((side) => (
        <Block
          key={`end-${side}`}
          position={[0, 0.015, side * (depth / 2 - 0.1)]}
          size={[width - 0.2, 0.03, STRIP]}
          material={glow}
        />
      ))}
      {SIDES.map((side) => (
        <Block
          key={`side-${side}`}
          position={[side * (width / 2 - 0.1), 0.015, 0]}
          size={[STRIP, 0.03, depth - 0.3]}
          material={glow}
        />
      ))}
    </group>
  );
}

// Brushed steel girder with clamp bands at both ends and the middle.
export function NarrowBeam({
  position = [0, 0, 0],
  size = [0.6, 6],
  thickness = 0.22,
  rotationY = 0,
  accent = "cyan",
}) {
  const [width, length] = size;
  const glow = ACCENTS[accent];
  const clampZ = [-(length / 2 - 0.06), 0, length / 2 - 0.06];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Block
        position={[0, -thickness / 2, 0]}
        size={[width, thickness, length]}
        material={materials.rail}
        receiveShadow
      />
      <Block
        position={[0, -thickness - 0.06, 0]}
        size={[width * 0.4, 0.12, length * 0.9]}
        material={materials.hull}
      />
      {clampZ.map((z) => (
        <Block
          key={z}
          position={[0, -thickness / 2, z]}
          size={[width + 0.06, thickness + 0.04, 0.1]}
          material={materials.joint}
        />
      ))}
      {SIDES.map((side) => (
        <Block
          key={side}
          position={[side * (width / 2 - 0.06), 0.012, 0]}
          size={[0.03, 0.024, length - 0.2]}
          material={glow}
        />
      ))}
    </group>
  );
}

// Metal deck with a lit glass inlay and underglow. No hazard stripes: it is a safe landing.
export function FloatingPlatform({
  position = [0, 0, 0],
  size = [6, 6],
  thickness = 0.5,
  accent = "cyan",
}) {
  const [width, depth] = size;

  return (
    <group position={position}>
      <StandardPlatform
        size={size}
        thickness={thickness}
        accent={accent}
        hazardEdges={[]}
      />
      <Block
        position={[0, 0.022, 0]}
        size={[width * 0.28, 0.004, depth * 0.28]}
        material={materials.cyanSoft}
      />
      <Block
        position={[0, 0.03, 0]}
        size={[width * 0.3, 0.01, depth * 0.3]}
        material={materials.glass}
      />
      <Block
        position={[0, -thickness - 0.55, 0]}
        size={[width * 0.5, 0.5, depth * 0.5]}
        material={materials.hull}
      />
      <Block
        position={[0, -thickness - 0.82, 0]}
        size={[width * 0.34, 0.04, depth * 0.34]}
        material={materials.cyanGlow}
      />
      {SIDES.map((end) => (
        <Block
          key={end}
          position={[0, 0.015, end * (depth / 2 - 0.15)]}
          size={[width * 0.5, 0.03, STRIP]}
          material={materials.orangeGlow}
        />
      ))}
    </group>
  );
}

// `position` is the center of the LOW edge of the ramp's top surface.
// The ramp runs toward -Z and rises by `rise`; `size` is [width, horizontal length].
export function SlopedRamp({
  position = [0, 0, 0],
  size = [2.4, 5],
  rise = 1.5,
  thickness = 0.3,
  accent = "cyan",
}) {
  const [width, length] = size;
  const [x, y, z] = position;
  const slopeLength = Math.hypot(length, rise);
  const angle = Math.atan2(rise, length);
  const glow = ACCENTS[accent];

  return (
    <group position={[x, y + rise / 2, z - length / 2]}>
      <group rotation={[angle, 0, 0]}>
        <Block
          position={[0, -thickness / 2, 0]}
          size={[width, thickness, slopeLength]}
          material={materials.panel}
          receiveShadow
        />
        {SIDES.map((band) => (
          <Block
            key={band}
            position={[0, -thickness / 2, band * (slopeLength / 4)]}
            size={[width + 0.04, thickness + 0.03, 0.08]}
            material={materials.joint}
          />
        ))}
        {SIDES.map((side) => (
          <Block
            key={side}
            position={[side * (width / 2 - 0.1), 0.02, 0]}
            size={[STRIP, 0.04, slopeLength - 0.2]}
            material={glow}
          />
        ))}
        <HazardStrip
          position={[0, 0.003, slopeLength / 2 - 0.25]}
          length={Math.max(0.6, width - 0.6)}
        />
      </group>
    </group>
  );
}

// Open concrete apron reserved for future obstacles. Only the outline and edge marks are drawn.
export function ReservedArea({
  position = [0, 0, 0],
  size = [10, 14],
  thickness = 0.5,
}) {
  const [width, depth] = size;

  return (
    <group position={position}>
      <StandardPlatform
        size={size}
        thickness={thickness}
        accent="orange"
        surface="concrete"
        hazardEdges={[-1, 1]}
      />
      {SIDES.map((end) => (
        <Block
          key={end}
          position={[0, 0.02, end * (depth / 2 - 0.15)]}
          size={[width - 0.3, 0.04, STRIP]}
          material={materials.orangeGlow}
        />
      ))}
    </group>
  );
}

export const PLATFORM_TYPES = {
  standard: StandardPlatform,
  precision: PrecisionPad,
  beam: NarrowBeam,
  floating: FloatingPlatform,
  ramp: SlopedRamp,
  reserved: ReservedArea,
};
