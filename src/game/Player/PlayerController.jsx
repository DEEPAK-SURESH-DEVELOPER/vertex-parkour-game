import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, useRapier } from "@react-three/rapier";
import * as THREE from "three";

const SPEED = 4.2;
const ACCEL = 28;
const DECEL = 22;
const JUMP_SPEED = 6.2;
const GRAVITY = 18;
const MAX_DELTA = 0.05;
const CAPSULE_RADIUS = 0.28;
const CAPSULE_HALF_HEIGHT = 0.55;
const BODY_CENTER_HEIGHT = CAPSULE_RADIUS + CAPSULE_HALF_HEIGHT;
const PLAYER_BASE_Y = 0.05;
const CAM_LOOK_HEIGHT = 1.1;
const CAM_SMOOTHING = 10;

const _wish = new THREE.Vector3();
const _forward = new THREE.Vector3(0, 0, -1);
const _right = new THREE.Vector3(1, 0, 0);
const _move = new THREE.Vector3();
const _desiredCam = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _camOffset = new THREE.Vector3(0, 2.6, 5.5);

export default function PlayerController() {
  const bodyRef = useRef(null);
  const visualRef = useRef(null);
  const { world } = useRapier();
  const { camera } = useThree();
  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    jumpPressed: false,
  });
  const grounded = useRef(false);
  const horizontalVelocity = useRef(new THREE.Vector3());
  const verticalVelocity = useRef(0);
  const controllerRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.code === "Space") {
        event.preventDefault();
        // Only arm a jump from a grounded key press. Holding Space in the air
        // will not create a buffered jump on landing.
        if (!event.repeat && grounded.current) keys.current.jumpPressed = true;
        return;
      }
      if (event.code === "KeyW") keys.current.forward = true;
      if (event.code === "KeyS") keys.current.backward = true;
      if (event.code === "KeyA") keys.current.left = true;
      if (event.code === "KeyD") keys.current.right = true;
    };
    const onKeyUp = (event) => {
      if (event.code === "KeyW") keys.current.forward = false;
      if (event.code === "KeyS") keys.current.backward = false;
      if (event.code === "KeyA") keys.current.left = false;
      if (event.code === "KeyD") keys.current.right = false;
      if (event.code === "Space") keys.current.jumpPressed = false;
    };
    const clearKeys = () => {
      keys.current.forward = false;
      keys.current.backward = false;
      keys.current.left = false;
      keys.current.right = false;
      keys.current.jumpPressed = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearKeys);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearKeys);
    };
  }, []);

  useEffect(() => {
    if (!world) return undefined;
    const characterController = world.createCharacterController(0.02);
    characterController.setUp({ x: 0, y: 1, z: 0 });
    characterController.setMaxSlopeClimbAngle(THREE.MathUtils.degToRad(45));
    characterController.enableAutostep(0.25, 0.1, true);
    characterController.enableSnapToGround(0.3);
    controllerRef.current = characterController;

    return () => {
      world.removeCharacterController(characterController);
      controllerRef.current = null;
    };
  }, [world]);

  useFrame((_, rawDelta) => {
    const body = bodyRef.current;
    const controller = controllerRef.current;
    if (!body || !controller) return;

    const delta = Math.min(rawDelta, MAX_DELTA);
    _wish.set(0, 0, 0);
    if (keys.current.forward) _wish.add(_forward);
    if (keys.current.backward) _wish.sub(_forward);
    if (keys.current.right) _wish.add(_right);
    if (keys.current.left) _wish.sub(_right);
    const hasInput = _wish.lengthSq() > 0;
    if (hasInput) _wish.normalize();

    const targetVx = _wish.x * SPEED;
    const targetVz = _wish.z * SPEED;
    const response = Math.min(1, (hasInput ? ACCEL : DECEL) * delta);
    horizontalVelocity.current.x +=
      (targetVx - horizontalVelocity.current.x) * response;
    horizontalVelocity.current.z +=
      (targetVz - horizontalVelocity.current.z) * response;

    if (
      grounded.current &&
      verticalVelocity.current <= 0 &&
      keys.current.jumpPressed
    ) {
      verticalVelocity.current = JUMP_SPEED;
      keys.current.jumpPressed = false;
    }
    verticalVelocity.current = Math.max(
      -30,
      verticalVelocity.current - GRAVITY * delta,
    );

    _move.set(
      horizontalVelocity.current.x * delta,
      verticalVelocity.current * delta,
      horizontalVelocity.current.z * delta,
    );
    controller.computeColliderMovement(body.collider(0), _move);
    const corrected = controller.computedMovement();
    const position = body.translation();
    body.setNextKinematicTranslation({
      x: position.x + corrected.x,
      y: position.y + corrected.y,
      z: position.z + corrected.z,
    });

    grounded.current = controller.computedGrounded();
    if (grounded.current && verticalVelocity.current < 0)
      verticalVelocity.current = 0;

    if (visualRef.current && horizontalVelocity.current.lengthSq() > 0.01) {
      visualRef.current.rotation.y = Math.atan2(
        horizontalVelocity.current.x,
        horizontalVelocity.current.z,
      );
    }

    _desiredCam.set(position.x, position.y, position.z).add(_camOffset);
    _lookTarget.set(
      position.x,
      position.y - BODY_CENTER_HEIGHT + CAM_LOOK_HEIGHT,
      position.z,
    );
    camera.position.lerp(_desiredCam, 1 - Math.exp(-CAM_SMOOTHING * delta));
    camera.lookAt(_lookTarget);
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      gravityScale={0}
      position={[0, BODY_CENTER_HEIGHT, 0]}
      enabledRotations={[false, false, false]}
    >
      <CapsuleCollider args={[CAPSULE_HALF_HEIGHT, CAPSULE_RADIUS]} />
      {/* Body origin is at the capsule center; place the avatar at deck level. */}
      <group
        ref={visualRef}
        position={[0, PLAYER_BASE_Y - BODY_CENTER_HEIGHT, 0]}
      >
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
    </RigidBody>
  );
}
