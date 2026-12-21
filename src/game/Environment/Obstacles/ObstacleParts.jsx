import { forwardRef } from 'react'
import Block from '../Block.jsx'
import { materials, unitBox, unitCylinder } from '../environmentAssets.js'

/**
 * Shared visual building blocks for obstacle components.
 *
 * Conventions established here (used by Tasks 2–4):
 *  - Obstacle components own a top-level <group> positioned at their world anchor.
 *  - The anchor group receives `position` (world), optionally `rotation`, and is the
 *    reference point later tasks animate. Animations mutate the ref's group, never
 *    React state.
 *  - Sub-parts use these helpers so mesh counts, materials, and pivots stay consistent.
 *  - Materials come only from `environmentAssets.materials`; geometries only from
 *    `unitBox` / `unitCylinder` (scaled via `scale` on the mesh, or via Block's `size`).
 *
 * All helpers are visual-only. No physics, collision, or gameplay logic lives here.
 */

/**
 * Anchor group for an obstacle.
 * Forwards a ref so a parent obstacle can drive transform animation via useFrame.
 * The child `position` is world-space; the group is the pivot for any rotation/translation.
 */
export const ObstacleAnchor = forwardRef(function ObstacleAnchor(
  { position = [0, 0, 0], rotation = [0, 0, 0], name, children },
  ref
) {
  return (
    <group ref={ref} name={name} position={position} rotation={rotation}>
      {children}
    </group>
  )
})

/**
 * Box sub-part positioned relative to its parent anchor.
 * Thin wrapper over Block so obstacle code stays terse and consistently uses shared assets.
 * `position`, `size`, `material` match Block's API.
 */
export function ObstacleBox({ position, size, material = materials.hull, ...rest }) {
  return <Block position={position} size={size} material={material} {...rest} />
}

/**
 * Cylinder sub-part (shafts, pivots, drums) using the shared unitCylinder geometry.
 * `size` is [radiusXZ, height, radiusXZ] applied via scale, matching how Block scales
 * unitBox. `rotation` is local to the parent anchor.
 */
export function ObstacleCylinder({ position, size, material = materials.joint, rotation, ...rest }) {
  return (
    <mesh
      geometry={unitCylinder}
      material={material}
      position={position}
      rotation={rotation}
      scale={size}
      {...rest}
    />
  )
}

/**
 * Pivot hub: a short cylinder plus a small box cap, used as a visual anchor point for
 * rotating obstacles (hammers, beams). Sits at the local origin of its parent.
 * Sizing is fixed relative to the anchor; scale the parent to resize.
 */
export function ObstaclePivotHub({ material = materials.joint, accent = materials.cyanSoft }) {
  return (
    <group>
      <ObstacleCylinder position={[0, 0, 0]} size={[0.18, 0.24, 0.18]} material={material} />
      <ObstacleBox position={[0, 0.14, 0]} size={[0.22, 0.04, 0.22]} material={accent} />
    </group>
  )
}

/**
 * Accessory stripe block: a thin box intended for restrained accent details
 * (rail/hazard strips on hammer heads, beam ends, emitter housings).
 * Kept as a helper so later tasks reuse one shape instead of re-deriving scale.
 */
export function ObstacleStripe({ position, size, material = materials.hazard, ...rest }) {
  return <Block position={position} size={size} material={material} {...rest} />
}

/**
 * Factory for an obstacle anchor group with a stable default name.
 * Optional; useful when several instances of the same obstacle type are placed.
 * Not required for use — ObstacleAnchor can be used directly.
 */
export function createObstacleAnchor(defaultName) {
  return forwardRef(function NamedObstacleAnchor({ position, rotation, children }, ref) {
    return (
      <ObstacleAnchor ref={ref} name={defaultName} position={position} rotation={rotation}>
        {children}
      </ObstacleAnchor>
    )
  })
}