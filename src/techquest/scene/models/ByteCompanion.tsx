import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ByteMood } from '../../state/gameTypes';

interface ByteCompanionProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
  mood: ByteMood;
  isCelebrating: boolean;
  isInteracting: boolean;
  onClick?: () => void;
}

const _target = new THREE.Vector3();

export const ByteCompanion: React.FC<ByteCompanionProps> = ({
  playerPositionRef,
  mood,
  isCelebrating,
  isInteracting,
  onClick,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const posRef = useRef(new THREE.Vector3(1.25, 0, 1.5));

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const g = groupRef.current;
    if (!g) return;

    const p = playerPositionRef.current;
    _target.set(
      THREE.MathUtils.clamp(p.x + 1.15, -4.1, 4.1),
      0,
      THREE.MathUtils.clamp(p.z + 0.85, -4.1, 4.1)
    );

    const dist = posRef.current.distanceTo(_target);
    if (dist > 0.14) {
      posRef.current.x = THREE.MathUtils.damp(posRef.current.x, _target.x, 3.4, dt);
      posRef.current.z = THREE.MathUtils.damp(posRef.current.z, _target.z, 3.4, dt);
    }

    g.position.set(posRef.current.x, 0, posRef.current.z);

    const angleToPlayer = Math.atan2(p.x - posRef.current.x, p.z - posRef.current.z);
    let diff = angleToPlayer - g.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    g.rotation.y += diff * (1 - Math.exp(-5 * dt));

    if (bodyRef.current) {
      const bob = isCelebrating
        ? Math.abs(Math.sin(t * 9.5)) * 0.26 + 0.08
        : isInteracting
          ? Math.sin(t * 10) * 0.07 + 0.1
          : Math.sin(t * 3.2) * 0.065 + 0.06;
      bodyRef.current.position.y = bob;
      bodyRef.current.rotation.z = isCelebrating
        ? Math.sin(t * 9.5) * 0.14
        : Math.sin(t * 1.8) * 0.045;
    }

    if (leftArmRef.current && rightArmRef.current) {
      const wave = isCelebrating || isInteracting ? Math.sin(t * 12) * 0.65 : Math.sin(t * 2.5) * 0.12;
      leftArmRef.current.rotation.z = 0.4 + wave;
      rightArmRef.current.rotation.z = -0.4 - wave;
    }
  });

  const eyeColor = mood === 'alert' ? '#FF7B54' : mood === 'excited' || isCelebrating ? '#67E8F9' : '#38BDF8';
  const antennaGlow = mood === 'alert' ? '#FF5E3A' : '#FFBF47';

  return (
    <group
      ref={groupRef}
      scale={1.16}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Grounded contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
        <circleGeometry args={[0.32, 20]} />
        <meshBasicMaterial
          color="#1A1009"
          transparent
          opacity={0.3}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      <group ref={bodyRef}>
        {/* Tiny rounded boots */}
        <mesh position={[-0.095, 0.08, 0]} castShadow>
          <capsuleGeometry args={[0.052, 0.06, 8, 12]} />
          <meshStandardMaterial color="#363D45" roughness={0.42} metalness={0.35} />
        </mesh>
        <mesh position={[0.095, 0.08, 0]} castShadow>
          <capsuleGeometry args={[0.052, 0.06, 8, 12]} />
          <meshStandardMaterial color="#363D45" roughness={0.42} metalness={0.35} />
        </mesh>

        {/* Rounded Cream Torso */}
        <RoundedBox args={[0.32, 0.28, 0.25]} radius={0.07} smoothness={4} position={[0, 0.28, 0]} castShadow>
          <meshStandardMaterial color="#EFE0C6" roughness={0.4} metalness={0.08} />
        </RoundedBox>
        {/* Golden chest badge */}
        <RoundedBox args={[0.11, 0.065, 0.03]} radius={0.015} smoothness={2} position={[0, 0.29, 0.125]}>
          <meshStandardMaterial color="#F5B841" emissive="#F5B841" emissiveIntensity={0.45} roughness={0.28} />
        </RoundedBox>

        {/* Articulated stubby arms */}
        <mesh ref={leftArmRef} position={[-0.21, 0.28, 0]} rotation={[0, 0, 0.4]} castShadow>
          <capsuleGeometry args={[0.048, 0.11, 8, 12]} />
          <meshStandardMaterial color="#E6CEAE" roughness={0.42} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.21, 0.28, 0]} rotation={[0, 0, -0.4]} castShadow>
          <capsuleGeometry args={[0.048, 0.11, 8, 12]} />
          <meshStandardMaterial color="#E6CEAE" roughness={0.42} />
        </mesh>

        {/* Smooth Rounded-Monitor Head */}
        <group position={[0, 0.65, 0]}>
          <RoundedBox args={[0.56, 0.43, 0.43]} radius={0.11} smoothness={4} castShadow>
            <meshStandardMaterial color="#F5E7CF" roughness={0.35} metalness={0.06} />
          </RoundedBox>
          {/* Side ear-discs */}
          <mesh position={[-0.295, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.065, 18]} />
            <meshStandardMaterial color="#DEC7A4" roughness={0.42} />
          </mesh>
          <mesh position={[0.295, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.065, 18]} />
            <meshStandardMaterial color="#DEC7A4" roughness={0.42} />
          </mesh>

          {/* Glossy dark rounded visor */}
          <RoundedBox args={[0.44, 0.31, 0.05]} radius={0.065} smoothness={4} position={[0, 0, 0.198]}>
            <meshStandardMaterial color="#131C24" roughness={0.12} metalness={0.5} />
          </RoundedBox>

          {/* Expressive Glowing Cyan Eyes */}
          {mood === 'excited' || isCelebrating || isInteracting ? (
            <>
              <mesh position={[-0.1, 0.02, 0.228]}>
                <torusGeometry args={[0.048, 0.016, 10, 18, Math.PI]} />
                <meshBasicMaterial color={eyeColor} />
              </mesh>
              <mesh position={[0.1, 0.02, 0.228]}>
                <torusGeometry args={[0.048, 0.016, 10, 18, Math.PI]} />
                <meshBasicMaterial color={eyeColor} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[-0.1, 0.02, 0.228]}>
                <capsuleGeometry args={[0.034, 0.052, 8, 12]} />
                <meshBasicMaterial color={eyeColor} />
              </mesh>
              <mesh position={[0.1, 0.02, 0.228]}>
                <capsuleGeometry args={[0.034, 0.052, 8, 12]} />
                <meshBasicMaterial color={eyeColor} />
              </mesh>
            </>
          )}
          {/* Friendly smile */}
          <mesh position={[0, -0.075, 0.228]}>
            <boxGeometry args={[0.075, 0.02, 0.01]} />
            <meshBasicMaterial color={eyeColor} />
          </mesh>

          {/* Twin Antennas with Glowing Amber Bulbs */}
          {[-0.145, 0.145].map((ax, idx) => (
            <group key={idx} position={[ax, 0.26, 0]} rotation={[0, 0, idx === 0 ? 0.14 : -0.14]}>
              <mesh>
                <cylinderGeometry args={[0.02, 0.026, 0.15, 10]} />
                <meshStandardMaterial color="#5A4738" roughness={0.48} />
              </mesh>
              <mesh position={[0, 0.1, 0]}>
                <sphereGeometry args={[0.052, 14, 14]} />
                <meshStandardMaterial
                  color={antennaGlow}
                  emissive={antennaGlow}
                  emissiveIntensity={1.6}
                  roughness={0.2}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};
