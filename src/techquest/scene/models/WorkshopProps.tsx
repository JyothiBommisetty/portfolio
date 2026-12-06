import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/* ============================================================================
   HANDCRAFTED MINIATURE WORKSHOP PROPS (Rounded beveled clay-toy aesthetic)
   ============================================================================ */

export const WarmDeskLamp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Brass base */}
    <mesh position={[0, 0.025, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.13, 0.05, 16]} />
      <meshStandardMaterial color="#C98A3A" metalness={0.55} roughness={0.32} />
    </mesh>
    {/* Angled arm */}
    <mesh position={[-0.03, 0.18, 0]} rotation={[0, 0, 0.22]} castShadow>
      <cylinderGeometry args={[0.018, 0.02, 0.32, 10]} />
      <meshStandardMaterial color="#B57A2E" metalness={0.55} roughness={0.35} />
    </mesh>
    <mesh position={[0.04, 0.34, 0]} rotation={[0, 0, -0.55]} castShadow>
      <cylinderGeometry args={[0.016, 0.018, 0.22, 10]} />
      <meshStandardMaterial color="#B57A2E" metalness={0.55} roughness={0.35} />
    </mesh>
    {/* Deep teal metal shade */}
    <mesh position={[0.12, 0.36, 0]} rotation={[0, 0, -0.35]} castShadow>
      <coneGeometry args={[0.12, 0.14, 16]} />
      <meshStandardMaterial color="#2E4A43" roughness={0.42} metalness={0.25} />
    </mesh>
    {/* Glowing warm bulb inside shade */}
    <mesh position={[0.13, 0.31, 0]}>
      <sphereGeometry args={[0.048, 12, 12]} />
      <meshStandardMaterial color="#FFE2A3" emissive="#FFBA49" emissiveIntensity={2.1} />
    </mesh>
  </group>
);

export const MiniCactusPot: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.08, 0]} castShadow>
      <cylinderGeometry args={[0.095, 0.07, 0.15, 12]} />
      <meshStandardMaterial color="#B65721" roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.155, 0]}>
      <cylinderGeometry args={[0.105, 0.1, 0.03, 12]} />
      <meshStandardMaterial color="#C7672F" roughness={0.75} />
    </mesh>
    <mesh position={[0, 0.24, 0]} castShadow>
      <capsuleGeometry args={[0.058, 0.12, 8, 12]} />
      <meshStandardMaterial color="#678A32" roughness={0.72} />
    </mesh>
    <mesh position={[0.06, 0.23, 0]} rotation={[0, 0, -0.45]} castShadow>
      <capsuleGeometry args={[0.032, 0.06, 6, 10]} />
      <meshStandardMaterial color="#759B3A" roughness={0.72} />
    </mesh>
  </group>
);

export const WarmCandleCluster: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {[
      [0, 0.06, 0, 0.065, 0.12],
      [0.12, 0.045, 0.05, 0.052, 0.09],
    ].map(([cx, cy, cz, r, h], idx) => (
      <group key={idx} position={[cx, cy, cz]}>
        <mesh castShadow>
          <cylinderGeometry args={[r, r, h, 14]} />
          <meshStandardMaterial color="#F5E5CC" roughness={0.5} />
        </mesh>
        <mesh position={[0, h / 2 + 0.035, 0]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshStandardMaterial color="#FFF0B3" emissive="#FFB238" emissiveIntensity={2.4} />
        </mesh>
      </group>
    ))}
  </group>
);

export const CoffeeMug: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.065, 0]} castShadow>
      <cylinderGeometry args={[0.065, 0.058, 0.13, 14]} />
      <meshStandardMaterial color="#D98B5F" roughness={0.42} />
    </mesh>
    <mesh position={[0.072, 0.068, 0]} rotation={[0, 0, Math.PI / 2]}>
      <torusGeometry args={[0.035, 0.012, 8, 12, Math.PI]} />
      <meshStandardMaterial color="#D98B5F" roughness={0.42} />
    </mesh>
    <mesh position={[0, 0.125, 0]}>
      <cylinderGeometry args={[0.056, 0.056, 0.015, 12]} />
      <meshStandardMaterial color="#4B2B15" roughness={0.25} />
    </mesh>
  </group>
);

/* Detailed Vintage CRT Computer Desk (Chunky beveled wood, drawers, keycaps, swivel chair, accessories) */
interface DetailedCrtWorkstationProps {
  position: [number, number, number];
  rotationY?: number;
  screenTexture: THREE.Texture;
  woodTexture: THREE.Texture;
  connected?: boolean;
  highlighted?: boolean;
  hasLamp?: boolean;
  hasMug?: boolean;
  openDrawer?: boolean;
  labelTag?: string;
  onClick?: () => void;
}

export const DetailedCrtWorkstation: React.FC<DetailedCrtWorkstationProps> = ({
  position,
  rotationY = 0,
  screenTexture,
  woodTexture,
  connected = false,
  highlighted = false,
  hasLamp = false,
  hasMug = true,
  openDrawer = false,
  onClick,
}) => {
  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        if (onClick) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (onClick) document.body.style.cursor = 'default';
      }}
    >
      {/* Subtle floor highlight ring when player approaches */}
      {highlighted && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0.15]}>
          <ringGeometry args={[0.92, 1.08, 32]} />
          <meshBasicMaterial
            color="#F5B841"
            transparent
            opacity={0.9}
            side={THREE.DoubleSide}
            polygonOffset
            polygonOffsetFactor={-3}
            polygonOffsetUnits={-3}
          />
        </mesh>
      )}

      {/* Chunky Beveled Walnut Desk Top */}
      <RoundedBox args={[1.76, 0.13, 0.96]} radius={0.045} smoothness={4} position={[0, 0.74, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={woodTexture} color="#B87A46" roughness={0.62} />
      </RoundedBox>

      {/* Raised Monitor Shelf Riser (like reference desk) */}
      <RoundedBox args={[1.1, 0.06, 0.42]} radius={0.02} smoothness={3} position={[-0.08, 0.85, -0.22]} castShadow receiveShadow>
        <meshStandardMaterial color="#9E6536" roughness={0.65} />
      </RoundedBox>

      {/* Left Desk Leg Pair */}
      <RoundedBox args={[0.11, 0.72, 0.11]} radius={0.03} smoothness={3} position={[-0.76, 0.36, -0.36]} castShadow receiveShadow>
        <meshStandardMaterial color="#7C4B24" roughness={0.72} />
      </RoundedBox>
      <RoundedBox args={[0.11, 0.72, 0.11]} radius={0.03} smoothness={3} position={[-0.76, 0.36, 0.36]} castShadow receiveShadow>
        <meshStandardMaterial color="#7C4B24" roughness={0.72} />
      </RoundedBox>

      {/* Right Under-Desk Drawer Pedestal */}
      <RoundedBox args={[0.52, 0.68, 0.76]} radius={0.035} smoothness={3} position={[0.56, 0.34, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#7D4C25" roughness={0.72} />
      </RoundedBox>
      {/* Top Drawer (optionally pulled open slightly for workshop charm!) */}
      <group position={[0.56, 0.52, openDrawer ? 0.46 : 0.36]}>
        <RoundedBox args={[0.44, 0.22, 0.14]} radius={0.02} smoothness={3} castShadow>
          <meshStandardMaterial color="#9B6334" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[0.15, 0.035, 0.04]} radius={0.01} smoothness={2} position={[0, 0, 0.08]}>
          <meshStandardMaterial color="#D9A34A" metalness={0.6} roughness={0.3} />
        </RoundedBox>
        {openDrawer && (
          <RoundedBox args={[0.26, 0.05, 0.18]} radius={0.01} smoothness={2} position={[0, 0.06, -0.04]}>
            <meshStandardMaterial color="#EFE0C4" roughness={0.7} />
          </RoundedBox>
        )}
      </group>
      {/* Bottom Drawer */}
      <group position={[0.56, 0.24, 0.36]}>
        <RoundedBox args={[0.44, 0.24, 0.12]} radius={0.02} smoothness={3} castShadow>
          <meshStandardMaterial color="#945D30" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[0.15, 0.035, 0.04]} radius={0.01} smoothness={2} position={[0, 0, 0.07]}>
          <meshStandardMaterial color="#D9A34A" metalness={0.6} roughness={0.3} />
        </RoundedBox>
      </group>

      {/* Vintage Beige Horizontal PC Desktop Case */}
      <group position={[-0.08, 0.96, -0.2]}>
        <RoundedBox args={[0.76, 0.18, 0.48]} radius={0.035} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial color="#EAE0CD" roughness={0.5} />
        </RoundedBox>
        {/* Floppy bay + Drive slit */}
        <RoundedBox args={[0.24, 0.055, 0.03]} radius={0.01} smoothness={2} position={[0.18, 0.01, 0.24]}>
          <meshStandardMaterial color="#BFB199" roughness={0.6} />
        </RoundedBox>
        <mesh position={[0.18, 0.01, 0.258]}>
          <boxGeometry args={[0.18, 0.015, 0.01]} />
          <meshStandardMaterial color="#3A332A" />
        </mesh>
        {/* Ethernet port collar on side of PC */}
        <mesh position={[0.385, -0.02, 0.06]}>
          <boxGeometry args={[0.04, 0.06, 0.06]} />
          <meshStandardMaterial color="#373D47" roughness={0.4} metalness={0.4} />
        </mesh>
        <mesh position={[0.41, -0.02, 0.06]}>
          <boxGeometry args={[0.05, 0.038, 0.038]} />
          <meshStandardMaterial
            color={connected ? '#38BDF8' : '#D99B38'}
            emissive={connected ? '#38BDF8' : '#000000'}
            emissiveIntensity={connected ? 0.9 : 0}
          />
        </mesh>
        {/* Power LED */}
        <mesh position={[-0.27, 0.01, 0.246]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial
            color={connected ? '#52E07A' : '#F59E0B'}
            emissive={connected ? '#52E07A' : '#F59E0B'}
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Chunky Beveled Cream CRT Monitor */}
      <group position={[-0.08, 1.3, -0.22]}>
        <RoundedBox args={[0.68, 0.54, 0.44]} radius={0.065} smoothness={4} castShadow>
          <meshStandardMaterial color="#F2E6D0" roughness={0.44} />
        </RoundedBox>
        {/* Tapered CRT rear shell */}
        <RoundedBox args={[0.44, 0.36, 0.24]} radius={0.05} smoothness={3} position={[0, 0.02, -0.24]} castShadow>
          <meshStandardMaterial color="#DFCFAF" roughness={0.54} />
        </RoundedBox>
        {/* Dark rounded screen frame */}
        <RoundedBox args={[0.55, 0.4, 0.05]} radius={0.03} smoothness={3} position={[0, 0.02, 0.205]}>
          <meshStandardMaterial color="#3B352D" roughness={0.42} />
        </RoundedBox>
        {/* Glowing CRT Screen */}
        <mesh position={[0, 0.02, 0.233]}>
          <planeGeometry args={[0.48, 0.34]} />
          <meshStandardMaterial
            map={screenTexture}
            emissiveMap={screenTexture}
            emissive="#FFFFFF"
            emissiveIntensity={connected ? 1.1 : 0.72}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Detailed Mechanical Keyboard with Warm Multi-Tone Keycaps */}
      <group position={[-0.14, 0.835, 0.22]} rotation={[0.1, 0, 0]}>
        <RoundedBox args={[0.62, 0.055, 0.23]} radius={0.02} smoothness={3} castShadow>
          <meshStandardMaterial color="#E6D5BA" roughness={0.5} />
        </RoundedBox>
        {[-0.06, 0, 0.06].map((rz, row) =>
          Array.from({ length: 9 }).map((_, col) => {
            const isAccent = col === 0 || col === 8 || (row === 2 && col === 4);
            return (
              <mesh
                key={`${row}-${col}`}
                position={[-0.24 + col * 0.06, 0.035, rz]}
                castShadow
              >
                <boxGeometry args={[0.046, 0.022, 0.045]} />
                <meshStandardMaterial
                  color={isAccent ? '#C98A3A' : '#F8EFE0'}
                  roughness={0.55}
                />
              </mesh>
            );
          })
        )}
      </group>

      {/* Circular Mousepad & Rounded Mouse */}
      <mesh position={[0.42, 0.812, 0.23]} receiveShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.012, 20]} />
        <meshStandardMaterial color="#5C692B" roughness={0.85} />
      </mesh>
      <RoundedBox args={[0.095, 0.042, 0.135]} radius={0.02} smoothness={3} position={[0.42, 0.838, 0.22]} castShadow>
        <meshStandardMaterial color="#F1E5CF" roughness={0.42} />
      </RoundedBox>

      {/* Desk Storytelling Accessories */}
      {hasLamp && <WarmDeskLamp position={[-0.68, 0.805, -0.22]} rotationY={0.4} />}
      {hasMug && <CoffeeMug position={[0.64, 0.805, -0.18]} />}
      <MiniCactusPot position={[-0.64, 0.805, 0.22]} scale={0.92} />

      {/* Cozy Rounded Swivel Chair with Curved Wooden Back & Padded Cushion + Chair Mat */}
      <group position={[-0.06, 0, 0.82]}>
        {/* Soft circular chair mat (like reference) */}
        <mesh position={[0, 0.018, 0]} receiveShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.022, 28]} />
          <meshStandardMaterial
            color="#B8936A"
            roughness={0.88}
            polygonOffset
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
          />
        </mesh>
        {/* Chrome gas lift & 5-spoke caster base */}
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.048, 0.34, 12]} />
          <meshStandardMaterial color="#7C776E" metalness={0.7} roughness={0.28} />
        </mesh>
        {[0, 1, 2, 3, 4].map((spoke) => {
          const ang = (spoke / 5) * Math.PI * 2;
          return (
            <group key={spoke} rotation={[0, ang, 0]}>
              <mesh position={[0.14, 0.09, 0]} rotation={[0, 0, -0.15]} castShadow>
                <boxGeometry args={[0.28, 0.04, 0.05]} />
                <meshStandardMaterial color="#9E9484" metalness={0.65} roughness={0.32} />
              </mesh>
              <mesh position={[0.26, 0.045, 0]}>
                <cylinderGeometry args={[0.036, 0.036, 0.04, 10]} />
                <meshStandardMaterial color="#2C2622" roughness={0.5} />
              </mesh>
            </group>
          );
        })}
        {/* Plush Round Cushion Seat */}
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.26, 0.12, 20]} />
          <meshStandardMaterial color="#4D665E" roughness={0.82} />
        </mesh>
        {/* Curved Walnut Wooden Backrest + Cream Inner Pad */}
        <RoundedBox args={[0.48, 0.44, 0.1]} radius={0.045} smoothness={4} position={[0, 0.78, 0.22]} castShadow>
          <meshStandardMaterial color="#8B562B" roughness={0.62} />
        </RoundedBox>
        <RoundedBox args={[0.4, 0.36, 0.06]} radius={0.035} smoothness={4} position={[0, 0.78, 0.165]}>
          <meshStandardMaterial color="#E6DAC4" roughness={0.8} />
        </RoundedBox>
      </group>
    </group>
  );
};

/* Detailed Switch & Router Workshop Bench with RJ-45 Ports, Lamps, and Physical 3D Cables */
interface DetailedSwitchRouterBenchProps {
  position: [number, number, number];
  woodTexture: THREE.Texture;
  connected: boolean;
  highlighted?: boolean;
  onClick?: () => void;
}

export const DetailedSwitchRouterBench: React.FC<DetailedSwitchRouterBenchProps> = ({
  position,
  woodTexture,
  connected,
  highlighted = false,
  onClick,
}) => {
  const cableCurves = useMemo(() => {
    return {
      left1: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, 0.87, 0.41),
        new THREE.Vector3(-0.56, 0.74, 0.56),
        new THREE.Vector3(-1.15, 0.52, 0.48),
      ]),
      left2: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.18, 0.87, 0.41),
        new THREE.Vector3(-0.32, 0.7, 0.62),
        new THREE.Vector3(-0.95, 0.38, 0.72),
      ]),
      right1: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.18, 0.87, 0.41),
        new THREE.Vector3(0.45, 0.72, 0.55),
        new THREE.Vector3(1.1, 0.5, 0.4),
      ]),
      right2: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.36, 0.87, 0.41),
        new THREE.Vector3(0.62, 0.75, 0.52),
        new THREE.Vector3(1.28, 0.58, 0.25),
      ]),
      uplink: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.92, 0.04),
        new THREE.Vector3(0, 1.12, -0.18),
        new THREE.Vector3(0, 1.32, -0.28),
      ]),
    };
  }, []);

  return (
    <group
      position={position}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        if (onClick) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (onClick) document.body.style.cursor = 'default';
      }}
    >
      {highlighted && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0.1]}>
          <ringGeometry args={[1.1, 1.28, 32]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.95}
            side={THREE.DoubleSide}
            polygonOffset
            polygonOffsetFactor={-3}
            polygonOffsetUnits={-3}
          />
        </mesh>
      )}

      {/* Lower Chunky Walnut Switch Workbench */}
      <RoundedBox args={[1.82, 0.12, 0.96]} radius={0.04} smoothness={4} position={[0, 0.72, 0.16]} castShadow receiveShadow>
        <meshStandardMaterial map={woodTexture} color="#B3723C" roughness={0.62} />
      </RoundedBox>
      {/* Lower shelf for spare coils & tool box */}
      <RoundedBox args={[1.6, 0.06, 0.76]} radius={0.02} smoothness={3} position={[0, 0.24, 0.16]} receiveShadow>
        <meshStandardMaterial color="#875228" roughness={0.72} />
      </RoundedBox>
      {[
        [-0.78, 0.36, 0.54],
        [0.78, 0.36, 0.54],
        [-0.78, 0.36, -0.22],
        [0.78, 0.36, -0.22],
      ].map(([x, y, z], i) => (
        <RoundedBox key={i} args={[0.11, 0.7, 0.11]} radius={0.03} smoothness={3} position={[x, y, z]} castShadow>
          <meshStandardMaterial color="#734520" roughness={0.72} />
        </RoundedBox>
      ))}

      {/* Upper Tier Stand for Vintage Router */}
      <RoundedBox args={[1.18, 0.09, 0.58]} radius={0.03} smoothness={4} position={[0, 1.18, -0.34]} castShadow receiveShadow>
        <meshStandardMaterial map={woodTexture} color="#BE7D45" roughness={0.6} />
      </RoundedBox>
      {[
        [-0.48, 0.94, -0.54],
        [0.48, 0.94, -0.54],
        [-0.48, 0.94, -0.14],
        [0.48, 0.94, -0.14],
      ].map(([x, y, z], i) => (
        <RoundedBox key={i} args={[0.08, 0.44, 0.08]} radius={0.02} smoothness={3} position={[x, y, z]} castShadow>
          <meshStandardMaterial color="#6D401D" roughness={0.75} />
        </RoundedBox>
      ))}

      {/* Detailed Network Switch with Visible Recessed Ports & LEDs */}
      <group position={[0, 0.9, 0.16]}>
        <RoundedBox args={[1.04, 0.24, 0.52]} radius={0.04} smoothness={4} castShadow>
          <meshStandardMaterial color="#383F4B" roughness={0.38} metalness={0.42} />
        </RoundedBox>
        {/* Front brushed bezel plate */}
        <RoundedBox args={[0.94, 0.16, 0.04]} radius={0.015} smoothness={2} position={[0, 0, 0.25]}>
          <meshStandardMaterial color="#252A33" roughness={0.45} metalness={0.35} />
        </RoundedBox>
        {/* 5 Visible Ethernet Port Sockets + LEDs */}
        {[-0.36, -0.18, 0, 0.18, 0.36].map((px, idx) => (
          <group key={idx} position={[px, -0.02, 0.275]}>
            {/* Port socket */}
            <mesh>
              <boxGeometry args={[0.1, 0.075, 0.03]} />
              <meshStandardMaterial color="#14181F" roughness={0.5} />
            </mesh>
            {/* Plugged yellow/blue RJ-45 connector head */}
            <mesh position={[0, 0, 0.028]}>
              <boxGeometry args={[0.072, 0.052, 0.045]} />
              <meshStandardMaterial color={connected ? '#38BDF8' : '#D9A34A'} roughness={0.35} />
            </mesh>
            {/* Port Activity LED */}
            <mesh position={[0, 0.065, 0]}>
              <sphereGeometry args={[0.022, 10, 10]} />
              <meshStandardMaterial
                color={connected ? '#52E07A' : idx === 0 ? '#F59E0B' : '#334155'}
                emissive={connected ? '#52E07A' : idx === 0 ? '#F59E0B' : '#000000'}
                emissiveIntensity={connected ? 2.0 : 0.9}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Detailed Vintage Router with Twin Antennas */}
      <group position={[0, 1.34, -0.34]}>
        <RoundedBox args={[0.78, 0.22, 0.44]} radius={0.045} smoothness={4} castShadow>
          <meshStandardMaterial color="#464558" roughness={0.38} metalness={0.35} />
        </RoundedBox>
        {/* Twin antennas with gold ring collars */}
        {[-0.25, 0.25].map((ax, i) => (
          <group key={i} position={[ax, 0.1, -0.12]}>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.042, 0.045, 0.06, 12]} />
              <meshStandardMaterial color="#C98A3A" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.26, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.034, 0.44, 10]} />
              <meshStandardMaterial color="#252832" roughness={0.4} metalness={0.45} />
            </mesh>
          </group>
        ))}
        {/* Router status lights */}
        {[-0.22, -0.07, 0.07, 0.22].map((lx, idx) => (
          <mesh key={idx} position={[lx, 0.01, 0.228]}>
            <sphereGeometry args={[0.026, 10, 10]} />
            <meshStandardMaterial
              color={connected ? '#52E07A' : '#FBBF24'}
              emissive={connected ? '#52E07A' : '#FBBF24'}
              emissiveIntensity={connected ? 2.0 : 0.7}
            />
          </mesh>
        ))}
      </group>

      {/* Cozy Workbench Lamp + Candle + Tool Box on lower shelf */}
      <WarmDeskLamp position={[-0.72, 0.78, 0.12]} rotationY={-0.3} />
      <WarmCandleCluster position={[0.66, 0.78, 0.2]} />
      <RoundedBox args={[0.52, 0.22, 0.34]} radius={0.03} smoothness={3} position={[-0.36, 0.38, 0.16]} castShadow>
        <meshStandardMaterial color="#B65721" roughness={0.62} />
      </RoundedBox>
      <RoundedBox args={[0.42, 0.14, 0.3]} radius={0.025} smoothness={3} position={[0.35, 0.34, 0.16]} castShadow>
        <meshStandardMaterial color="#2E4A43" roughness={0.65} />
      </RoundedBox>

      {/* Physical 3D Ethernet Cables */}
      {Object.values(cableCurves).map((curve, idx) => (
        <mesh key={idx} castShadow>
          <tubeGeometry args={[curve, 18, 0.028, 8, false]} />
          <meshStandardMaterial
            color={connected ? '#38BDF8' : '#516A78'}
            emissive={connected ? '#38BDF8' : '#000000'}
            emissiveIntensity={connected ? 1.1 : 0}
            roughness={0.32}
          />
        </mesh>
      ))}
    </group>
  );
};

/* Sunlit Vintage Window with Rolled Fabric Blinds & Potted Plants on Sill (Inspired by Reference!) */
export const WorkshopWindow: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  darkMode?: boolean;
}> = ({ position, rotationY = Math.PI / 2, darkMode = false }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Outer chunky cream window frame */}
    <RoundedBox args={[2.35, 2.1, 0.24]} radius={0.05} smoothness={4} castShadow>
      <meshStandardMaterial color="#EFE3CE" roughness={0.55} />
    </RoundedBox>
    {/* Deep window sill shelf */}
    <RoundedBox args={[2.48, 0.12, 0.42]} radius={0.04} smoothness={3} position={[0, -1.04, 0.12]} castShadow receiveShadow>
      <meshStandardMaterial color="#F2E6D0" roughness={0.5} />
    </RoundedBox>
    {/* Warm glowing window glass panes */}
    <mesh position={[0, -0.05, 0.08]}>
      <planeGeometry args={[1.98, 1.72]} />
      <meshStandardMaterial
        color={darkMode ? '#3B5E51' : '#FFF1C9'}
        emissive={darkMode ? '#294A3E' : '#FFD98E'}
        emissiveIntensity={darkMode ? 0.85 : 1.55}
      />
    </mesh>
    {/* Mullions */}
    <RoundedBox args={[0.1, 1.82, 0.08]} radius={0.02} smoothness={2} position={[0, -0.05, 0.11]}>
      <meshStandardMaterial color="#F2E6D0" roughness={0.5} />
    </RoundedBox>
    <RoundedBox args={[2.06, 0.1, 0.08]} radius={0.02} smoothness={2} position={[0, -0.08, 0.11]}>
      <meshStandardMaterial color="#F2E6D0" roughness={0.5} />
    </RoundedBox>
    {/* Rolled Linen Fabric Shade across the top (direct nod to reference image!) */}
    <group position={[0, 0.72, 0.18]}>
      <RoundedBox args={[2.24, 0.34, 0.16]} radius={0.07} smoothness={4} castShadow>
        <meshStandardMaterial color="#E5D7C1" roughness={0.85} />
      </RoundedBox>
      <mesh position={[0, -0.14, 0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.095, 0.095, 2.26, 16]} />
        <meshStandardMaterial color="#DDD0BA" roughness={0.88} />
      </mesh>
      {/* Pull cord */}
      <mesh position={[-0.95, -0.45, 0.04]}>
        <cylinderGeometry args={[0.012, 0.012, 0.62, 8]} />
        <meshStandardMaterial color="#9E8A71" roughness={0.8} />
      </mesh>
      <mesh position={[-0.95, -0.78, 0.04]}>
        <sphereGeometry args={[0.032, 10, 10]} />
        <meshStandardMaterial color="#C98A3A" roughness={0.5} />
      </mesh>
    </group>
    {/* Mini Potted Plants sitting on the warm window sill */}
    <MiniCactusPot position={[-0.65, -0.97, 0.2]} scale={0.95} />
    <MiniCactusPot position={[0.72, -0.97, 0.2]} scale={0.82} />
  </group>
);

/* Workshop Pegboard, Floating Walnut Shelves, Hanging Keyboard, Binders & Candles (Inspired by Reference!) */
export const WorkshopWallStation: React.FC<{
  position: [number, number, number];
  pegboardTexture: THREE.Texture;
  posterTexture: THREE.Texture;
}> = ({ position, pegboardTexture, posterTexture }) => (
  <group position={position}>
    {/* Floating Top Walnut Shelf */}
    <RoundedBox args={[3.4, 0.11, 0.44]} radius={0.03} smoothness={4} position={[0, 3.02, 0.2]} castShadow receiveShadow>
      <meshStandardMaterial color="#8A5428" roughness={0.62} />
    </RoundedBox>
    {/* Ring Binders with Brass Bands */}
    {[-1.32, -1.12, -0.92].map((bx, i) => (
      <group key={i} position={[bx, 3.3, 0.18]} rotation={[0, 0, 0.08]}>
        <RoundedBox args={[0.14, 0.44, 0.32]} radius={0.025} smoothness={3} castShadow>
          <meshStandardMaterial color={i === 1 ? '#D6C4A8' : '#EADCC3'} roughness={0.65} />
        </RoundedBox>
        <mesh position={[0, -0.06, 0.165]}>
          <boxGeometry args={[0.15, 0.08, 0.02]} />
          <meshStandardMaterial color="#C98A3A" metalness={0.55} roughness={0.35} />
        </mesh>
      </group>
    ))}
    {/* Candles + Mini Retro Console + Stacked Books on Upper Shelf */}
    <WarmCandleCluster position={[-0.35, 3.08, 0.2]} />
    {/* Tiny Retro Handheld / Mini-Mac Ornament */}
    <group position={[0.35, 3.24, 0.2]}>
      <RoundedBox args={[0.26, 0.3, 0.2]} radius={0.04} smoothness={3} castShadow>
        <meshStandardMaterial color="#EFE0C6" roughness={0.45} />
      </RoundedBox>
      <mesh position={[0, 0.04, 0.105]}>
        <planeGeometry args={[0.18, 0.14]} />
        <meshStandardMaterial color="#2E4A43" emissive="#52E07A" emissiveIntensity={0.4} />
      </mesh>
    </group>
    {/* Stacked colorful books */}
    {[
      [1.08, 3.12, 0.2, '#2E4A43'],
      [1.06, 3.21, 0.2, '#B65721'],
      [1.1, 3.3, 0.2, '#C98A3A'],
    ].map(([x, y, z, col], i) => (
      <RoundedBox key={i} args={[0.42, 0.085, 0.3]} radius={0.018} smoothness={3} position={[x as number, y as number, z as number]} castShadow>
        <meshStandardMaterial color={col as string} roughness={0.72} />
      </RoundedBox>
    ))}
    <MiniCactusPot position={[1.48, 3.08, 0.2]} scale={0.95} />

    {/* Cream Pegboard with Hanging Keyboard & Tool Cups */}
    <group position={[-0.82, 2.02, 0.06]}>
      <RoundedBox args={[1.38, 1.1, 0.06]} radius={0.03} smoothness={3} castShadow>
        <meshStandardMaterial map={pegboardTexture} roughness={0.68} />
      </RoundedBox>
      {/* Mounted Spare Mechanical Keyboard */}
      <group position={[-0.25, 0.24, 0.06]} rotation={[0, 0, -0.06]}>
        <RoundedBox args={[0.64, 0.26, 0.05]} radius={0.025} smoothness={3} castShadow>
          <meshStandardMaterial color="#E6D7BE" roughness={0.5} />
        </RoundedBox>
        {[-0.06, 0.04].map((ry, r) =>
          [-0.22, -0.11, 0, 0.11, 0.22].map((rx, c) => (
            <mesh key={`${r}-${c}`} position={[rx, ry, 0.035]}>
              <boxGeometry args={[0.08, 0.07, 0.02]} />
              <meshStandardMaterial color={c === 0 || c === 4 ? '#5C692B' : '#9EB5C0'} roughness={0.55} />
            </mesh>
          ))
        )}
      </group>
      {/* Tool Organizer Cup with Scissors & Pens */}
      <group position={[0.36, -0.18, 0.1]}>
        <RoundedBox args={[0.34, 0.24, 0.14]} radius={0.025} smoothness={3} castShadow>
          <meshStandardMaterial color="#DFCBB0" roughness={0.6} />
        </RoundedBox>
        {[-0.08, 0, 0.08].map((px, i) => (
          <mesh key={i} position={[px, 0.18, 0]} rotation={[0, 0, (i - 1) * 0.12]}>
            <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
            <meshStandardMaterial color={['#B65721', '#2E4A43', '#C98A3A'][i]} roughness={0.5} />
          </mesh>
        ))}
      </group>
      {/* Coiled Spare Cable Hook */}
      <mesh position={[-0.35, -0.22, 0.07]}>
        <torusGeometry args={[0.14, 0.025, 8, 16]} />
        <meshStandardMaterial color="#38BDF8" roughness={0.4} />
      </mesh>
    </group>

    {/* Framed Vintage Network Poster right beside Pegboard */}
    <group position={[0.82, 2.02, 0.06]}>
      <RoundedBox args={[1.22, 1.38, 0.06]} radius={0.025} smoothness={3} castShadow>
        <meshStandardMaterial color="#6D411E" roughness={0.7} />
      </RoundedBox>
      <mesh position={[0, 0, 0.036]}>
        <planeGeometry args={[1.08, 1.24]} />
        <meshStandardMaterial map={posterTexture} roughness={0.75} />
      </mesh>
    </group>
  </group>
);

/* Animated Ticking Vintage Wall Clock */
export const VintageWallClock: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  clockFaceTexture: THREE.Texture;
}> = ({ position, rotationY = 0, clockFaceTexture }) => {
  const minHandRef = useRef<THREE.Mesh>(null);
  const secHandRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (secHandRef.current) secHandRef.current.rotation.z = -t * 0.8;
    if (minHandRef.current) minHandRef.current.rotation.z = -t * 0.04 - 0.8;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.44, 0.1, 24]} />
        <meshStandardMaterial color="#7C4B24" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.055]}>
        <circleGeometry args={[0.36, 24]} />
        <meshStandardMaterial map={clockFaceTexture} roughness={0.4} />
      </mesh>
      {/* Hour Hand */}
      <mesh position={[0, 0.06, 0.068]} rotation={[0, 0, 0.65]}>
        <boxGeometry args={[0.032, 0.16, 0.015]} />
        <meshStandardMaterial color="#2C1B10" />
      </mesh>
      {/* Minute Hand */}
      <mesh ref={minHandRef} position={[0, 0, 0.075]}>
        <boxGeometry args={[0.024, 0.24, 0.015]} />
        <meshStandardMaterial color="#3B2314" />
      </mesh>
      {/* Second Hand */}
      <mesh ref={secHandRef} position={[0, 0, 0.082]}>
        <boxGeometry args={[0.012, 0.28, 0.01]} />
        <meshStandardMaterial color="#B65721" />
      </mesh>
      <mesh position={[0, 0, 0.088]}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshStandardMaterial color="#D9A34A" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
};

/* Rounded Storage Cubby Cabinet with Stacked Notebooks & Binders (Inspired by Reference bottom-right!) */
export const WorkshopStorageCabinet: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  highlighted?: boolean;
  onClick?: () => void;
}> = ({ position, rotationY = 0, highlighted = false, onClick }) => (
  <group
    position={position}
    rotation={[0, rotationY, 0]}
    onClick={(e) => {
      if (!onClick) return;
      e.stopPropagation();
      onClick();
    }}
    onPointerOver={() => {
      if (onClick) document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      if (onClick) document.body.style.cursor = 'default';
    }}
  >
    {highlighted && (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[0.72, 0.86, 28]} />
        <meshBasicMaterial
          color="#F5B841"
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
          polygonOffset
          polygonOffsetFactor={-3}
          polygonOffsetUnits={-3}
        />
      </mesh>
    )}
    {/* Cabinet body */}
    <RoundedBox args={[0.92, 0.86, 0.64]} radius={0.04} smoothness={4} position={[0, 0.45, 0]} castShadow receiveShadow>
      <meshStandardMaterial color="#8B562B" roughness={0.66} />
    </RoundedBox>
    {/* Recessed cubby interior */}
    <mesh position={[0, 0.44, 0.24]}>
      <boxGeometry args={[0.76, 0.68, 0.2]} />
      <meshStandardMaterial color="#4D2E16" roughness={0.85} />
    </mesh>
    {/* Middle divider shelf */}
    <RoundedBox args={[0.78, 0.05, 0.52]} radius={0.015} smoothness={2} position={[0, 0.4, 0.06]}>
      <meshStandardMaterial color="#9E6536" roughness={0.68} />
    </RoundedBox>
    {/* Books & Storage Box inside cubbies */}
    {[-0.24, -0.12, 0, 0.14].map((bx, i) => (
      <RoundedBox key={i} args={[0.09, 0.28, 0.26]} radius={0.015} smoothness={2} position={[bx, 0.58, 0.16]}>
        <meshStandardMaterial color={['#EFE0C4', '#5C692B', '#2E4A43', '#C98A3A'][i]} roughness={0.72} />
      </RoundedBox>
    ))}
    <RoundedBox args={[0.58, 0.2, 0.3]} radius={0.025} smoothness={3} position={[0, 0.22, 0.18]}>
      <meshStandardMaterial color="#C69158" roughness={0.75} />
    </RoundedBox>
    {/* Stacked Spiral Notebooks + Candle on top of Cabinet */}
    <RoundedBox args={[0.42, 0.07, 0.34]} radius={0.02} smoothness={3} position={[-0.12, 0.91, 0.04]} rotation={[0, 0.15, 0]} castShadow>
      <meshStandardMaterial color="#F2E4CC" roughness={0.65} />
    </RoundedBox>
    <RoundedBox args={[0.36, 0.06, 0.28]} radius={0.02} smoothness={3} position={[-0.1, 0.97, 0.04]} rotation={[0, 0.05, 0]} castShadow>
      <meshStandardMaterial color="#2E4A43" roughness={0.68} />
    </RoundedBox>
    <MiniCactusPot position={[0.26, 0.88, -0.1]} scale={0.9} />
  </group>
);
