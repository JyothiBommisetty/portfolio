import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface ExplorerCharacterProps {
  positionRef: React.MutableRefObject<THREE.Vector3>;
  rotationYRef: React.MutableRefObject<number>;
  isMovingRef: React.MutableRefObject<boolean>;
  isCelebrating: boolean;
  isInteracting: boolean;
}

export const ExplorerCharacter: React.FC<ExplorerCharacterProps> = ({
  positionRef,
  rotationYRef,
  isMovingRef,
  isCelebrating,
  isInteracting,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const walkPhase = useRef(0);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const root = rootRef.current;
    if (!root) return;

    root.position.copy(positionRef.current);

    let diff = rotationYRef.current - root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    root.rotation.y += diff * (1 - Math.exp(-14 * dt));

    // Natural eye blink every ~3.8 seconds
    if (eyesRef.current) {
      const blinkCycle = t % 3.8;
      const blinkScale = blinkCycle > 3.68 ? 0.15 : 1;
      eyesRef.current.scale.y = blinkScale;
    }

    const moving = isMovingRef.current;

    if (isCelebrating) {
      const jump = Math.abs(Math.sin(t * 7.5)) * 0.3;
      if (bodyRef.current) {
        bodyRef.current.position.y = jump;
        bodyRef.current.rotation.z = Math.sin(t * 7.5) * 0.07;
        bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, 0, 12, dt);
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.z = 2.45 + Math.sin(t * 14) * 0.28;
        leftArmRef.current.rotation.x = 0;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.z = -2.45 - Math.sin(t * 14) * 0.28;
        rightArmRef.current.rotation.x = 0;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(t * 7.5) * 0.28;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(t * 7.5) * 0.28;
      if (headRef.current) headRef.current.rotation.y = Math.sin(t * 5) * 0.16;
      return;
    }

    if (isInteracting) {
      // Tactile workshop interaction animation: lean slightly forward and tinker with hands
      const tinker = Math.sin(t * 13) * 0.22;
      if (bodyRef.current) {
        bodyRef.current.position.y = THREE.MathUtils.damp(bodyRef.current.position.y, 0.02, 12, dt);
        bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, 0.18, 12, dt);
        bodyRef.current.rotation.z = THREE.MathUtils.damp(bodyRef.current.rotation.z, 0, 12, dt);
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = -0.95 + tinker;
        leftArmRef.current.rotation.z = 0.2;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -1.1 - tinker;
        rightArmRef.current.rotation.z = -0.2;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, 0, 12, dt);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, 0, 12, dt);
      if (headRef.current) headRef.current.rotation.y = Math.sin(t * 6) * 0.08;
      return;
    }

    if (moving) {
      walkPhase.current += dt * 11.5;
      const s = Math.sin(walkPhase.current);
      const bob = Math.abs(Math.cos(walkPhase.current)) * 0.075;
      if (bodyRef.current) {
        bodyRef.current.position.y = THREE.MathUtils.damp(bodyRef.current.position.y, bob, 16, dt);
        bodyRef.current.rotation.z = THREE.MathUtils.damp(bodyRef.current.rotation.z, s * 0.045, 14, dt);
        bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, 0.06, 12, dt);
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = s * 0.68;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -s * 0.68;
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = -s * 0.6;
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, 0.14, 12, dt);
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = s * 0.6;
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, -0.14, 12, dt);
      }
      if (headRef.current) headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, 0, 10, dt);
    } else {
      const breath = Math.sin(t * 2.5) * 0.02;
      if (bodyRef.current) {
        bodyRef.current.position.y = THREE.MathUtils.damp(bodyRef.current.position.y, breath, 10, dt);
        bodyRef.current.rotation.z = THREE.MathUtils.damp(bodyRef.current.rotation.z, 0, 10, dt);
        bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, 0, 10, dt);
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, 0, 12, dt);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, 0, 12, dt);
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, 0, 12, dt);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, 0.1 + breath, 12, dt);
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, 0, 12, dt);
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, -0.1 - breath, 12, dt);
      }
      if (headRef.current) {
        headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, Math.sin(t * 1.1) * 0.1, 6, dt);
      }
    }
  });

  return (
    <group ref={rootRef} scale={1.16}>
      {/* Soft grounded contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial
          color="#1A1009"
          transparent
          opacity={0.36}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      <group ref={bodyRef}>
        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.12, 0.38, 0]}>
          <RoundedBox args={[0.16, 0.29, 0.17]} radius={0.04} smoothness={3} position={[0, -0.14, 0]} castShadow>
            <meshStandardMaterial color="#383E48" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.14, 0.25]} radius={0.045} smoothness={3} position={[0, -0.31, 0.03]} castShadow>
            <meshStandardMaterial color="#733E1E" roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[0.19, 0.04, 0.26]} radius={0.015} smoothness={2} position={[0, -0.365, 0.03]}>
            <meshStandardMaterial color="#382012" roughness={0.9} />
          </RoundedBox>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.12, 0.38, 0]}>
          <RoundedBox args={[0.16, 0.29, 0.17]} radius={0.04} smoothness={3} position={[0, -0.14, 0]} castShadow>
            <meshStandardMaterial color="#383E48" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.14, 0.25]} radius={0.045} smoothness={3} position={[0, -0.31, 0.03]} castShadow>
            <meshStandardMaterial color="#733E1E" roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[0.19, 0.04, 0.26]} radius={0.015} smoothness={2} position={[0, -0.365, 0.03]}>
            <meshStandardMaterial color="#382012" roughness={0.9} />
          </RoundedBox>
        </group>

        {/* Rounded Explorer Jacket Torso */}
        <RoundedBox args={[0.45, 0.45, 0.28]} radius={0.075} smoothness={4} position={[0, 0.62, 0]} castShadow>
          <meshStandardMaterial color="#DFA949" roughness={0.72} />
        </RoundedBox>
        {/* Olive vest shirt & collar */}
        <RoundedBox args={[0.16, 0.38, 0.04]} radius={0.02} smoothness={2} position={[0, 0.63, 0.13]}>
          <meshStandardMaterial color="#627333" roughness={0.8} />
        </RoundedBox>
        {/* Cozy Scarf Collar */}
        <mesh position={[0, 0.84, 0]} castShadow>
          <torusGeometry args={[0.15, 0.045, 10, 18]} />
          <meshStandardMaterial color="#B65721" roughness={0.78} />
        </mesh>
        {/* Belt & Brass Buckle */}
        <RoundedBox args={[0.46, 0.075, 0.3]} radius={0.025} smoothness={3} position={[0, 0.42, 0]}>
          <meshStandardMaterial color="#59321A" roughness={0.65} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.065, 0.03]} radius={0.015} smoothness={2} position={[0, 0.42, 0.145]}>
          <meshStandardMaterial color="#F0B93A" metalness={0.65} roughness={0.28} />
        </RoundedBox>

        {/* Detailed Leather Explorer Backpack */}
        <group position={[0, 0.64, -0.22]}>
          <RoundedBox args={[0.36, 0.38, 0.2]} radius={0.06} smoothness={4} castShadow>
            <meshStandardMaterial color="#AC4E22" roughness={0.68} />
          </RoundedBox>
          <RoundedBox args={[0.37, 0.13, 0.22]} radius={0.045} smoothness={3} position={[0, 0.12, -0.015]} castShadow>
            <meshStandardMaterial color="#8F3E18" roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[0.055, 0.12, 0.03]} radius={0.01} smoothness={2} position={[-0.085, 0.05, -0.11]}>
            <meshStandardMaterial color="#E5A83B" metalness={0.55} roughness={0.32} />
          </RoundedBox>
          <RoundedBox args={[0.055, 0.12, 0.03]} radius={0.01} smoothness={2} position={[0.085, 0.05, -0.11]}>
            <meshStandardMaterial color="#E5A83B" metalness={0.55} roughness={0.32} />
          </RoundedBox>
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.29, 0.78, 0]}>
          <RoundedBox args={[0.14, 0.29, 0.15]} radius={0.045} smoothness={3} position={[0, -0.14, 0]} castShadow>
            <meshStandardMaterial color="#DFA949" roughness={0.72} />
          </RoundedBox>
          <mesh position={[0, -0.31, 0]} castShadow>
            <sphereGeometry args={[0.068, 12, 12]} />
            <meshStandardMaterial color="#F4C29F" roughness={0.65} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.29, 0.78, 0]}>
          <RoundedBox args={[0.14, 0.29, 0.15]} radius={0.045} smoothness={3} position={[0, -0.14, 0]} castShadow>
            <meshStandardMaterial color="#DFA949" roughness={0.72} />
          </RoundedBox>
          <mesh position={[0, -0.31, 0]} castShadow>
            <sphereGeometry args={[0.068, 12, 12]} />
            <meshStandardMaterial color="#F4C29F" roughness={0.65} />
          </mesh>
        </group>

        {/* Rounded Expressive Head, Fluffy Hair & Brass Explorer Goggles */}
        <group ref={headRef} position={[0, 1.09, 0]}>
          <RoundedBox args={[0.5, 0.45, 0.45]} radius={0.12} smoothness={4} castShadow>
            <meshStandardMaterial color="#F5C4A0" roughness={0.64} />
          </RoundedBox>
          {/* Ears */}
          <mesh position={[-0.25, -0.02, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#EDB58E" roughness={0.68} />
          </mesh>
          <mesh position={[0.25, -0.02, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#EDB58E" roughness={0.68} />
          </mesh>

          {/* Animated Blinking Eyes */}
          <group ref={eyesRef} position={[0, 0.01, 0.225]}>
            <mesh position={[-0.1, 0, 0]}>
              <capsuleGeometry args={[0.032, 0.038, 6, 10]} />
              <meshStandardMaterial color="#23160E" roughness={0.15} />
            </mesh>
            <mesh position={[0.1, 0, 0]}>
              <capsuleGeometry args={[0.032, 0.038, 6, 10]} />
              <meshStandardMaterial color="#23160E" roughness={0.15} />
            </mesh>
            <mesh position={[-0.088, 0.022, 0.028]}>
              <sphereGeometry args={[0.013, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0.112, 0.022, 0.028]}>
              <sphereGeometry args={[0.013, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>

          {/* Warm Smile & Rosy Cheeks */}
          <mesh position={[-0.16, -0.065, 0.218]}>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshBasicMaterial color="#E58B76" />
          </mesh>
          <mesh position={[0.16, -0.065, 0.218]}>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshBasicMaterial color="#E58B76" />
          </mesh>

          {/* Fluffy Layered Hair */}
          <RoundedBox args={[0.58, 0.2, 0.54]} radius={0.08} smoothness={4} position={[0, 0.2, -0.03]} castShadow>
            <meshStandardMaterial color="#4A2E1E" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[0.6, 0.44, 0.18]} radius={0.07} smoothness={4} position={[0, -0.02, -0.23]} castShadow>
            <meshStandardMaterial color="#4A2E1E" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[0.14, 0.36, 0.34]} radius={0.05} smoothness={3} position={[-0.27, 0.02, -0.06]} castShadow>
            <meshStandardMaterial color="#4A2E1E" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[0.14, 0.36, 0.34]} radius={0.05} smoothness={3} position={[0.27, 0.02, -0.06]} castShadow>
            <meshStandardMaterial color="#4A2E1E" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[0.2, 0.12, 0.09]} radius={0.04} smoothness={3} position={[-0.12, 0.15, 0.21]}>
            <meshStandardMaterial color="#4A2E1E" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[0.22, 0.1, 0.09]} radius={0.04} smoothness={3} position={[0.12, 0.16, 0.21]}>
            <meshStandardMaterial color="#4A2E1E" roughness={0.82} />
          </RoundedBox>

          {/* Explorer Amber Goggles on forehead */}
          <group position={[0, 0.25, 0.19]} rotation={[-0.35, 0, 0]}>
            <RoundedBox args={[0.6, 0.08, 0.44]} radius={0.03} smoothness={3} position={[0, 0, -0.22]}>
              <meshStandardMaterial color="#C87E2C" roughness={0.55} />
            </RoundedBox>
            {[-0.12, 0.12].map((gx, i) => (
              <group key={i} position={[gx, 0.01, 0.03]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.088, 0.088, 0.09, 16]} />
                  <meshStandardMaterial color="#E29534" metalness={0.4} roughness={0.35} />
                </mesh>
                <mesh position={[0, 0, 0.048]}>
                  <circleGeometry args={[0.064, 16]} />
                  <meshStandardMaterial color="#4B7B8A" metalness={0.7} roughness={0.15} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
};
