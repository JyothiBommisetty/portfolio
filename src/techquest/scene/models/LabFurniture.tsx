import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DeskComputerProps {
  position: [number, number, number];
  rotationY?: number;
  screenTexture: THREE.Texture;
  woodTexture: THREE.Texture;
  connected?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
}

export const VintageDeskComputer: React.FC<DeskComputerProps> = ({
  position,
  rotationY = 0,
  screenTexture,
  woodTexture,
  connected = false,
  highlighted = false,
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
      {/* Highlight floor ring when interactive */}
      {highlighted && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.15]}>
          <ringGeometry args={[0.85, 1.0, 32]} />
          <meshBasicMaterial color="#F5B841" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Wooden Desk Top */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.55, 0.1, 0.88]} />
        <meshStandardMaterial map={woodTexture} color="#B87A44" roughness={0.68} />
      </mesh>
      {/* Desk apron & 4 legs */}
      <mesh position={[0, 0.62, -0.36]} castShadow>
        <boxGeometry args={[1.4, 0.18, 0.06]} />
        <meshStandardMaterial color="#7B4B24" roughness={0.75} />
      </mesh>
      {[
        [-0.68, 0.34, -0.35],
        [0.68, 0.34, -0.35],
        [-0.68, 0.34, 0.35],
        [0.68, 0.34, 0.35],
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 0.68, 0.1]} />
          <meshStandardMaterial color="#734520" roughness={0.75} />
        </mesh>
      ))}

      {/* Desktop horizontal beige PC case */}
      <mesh position={[0, 0.86, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.18, 0.52]} />
        <meshStandardMaterial color="#E5D1B3" roughness={0.55} />
      </mesh>
      {/* Floppy drive slot & status LED */}
      <mesh position={[0.18, 0.86, 0.165]}>
        <boxGeometry args={[0.2, 0.035, 0.02]} />
        <meshStandardMaterial color="#5D5144" roughness={0.7} />
      </mesh>
      <mesh position={[-0.24, 0.86, 0.165]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial
          color={connected ? '#52E07A' : '#F59E0B'}
          emissive={connected ? '#52E07A' : '#F59E0B'}
          emissiveIntensity={1.5}
        />
      </mesh>

      {/* Vintage Cream CRT Monitor */}
      <group position={[0, 1.2, -0.12]}>
        {/* Outer monitor shell */}
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.5, 0.42]} />
          <meshStandardMaterial color="#EFE0C6" roughness={0.48} />
        </mesh>
        {/* Rear CRT tapered housing */}
        <mesh position={[0, 0.02, -0.26]} castShadow>
          <boxGeometry args={[0.42, 0.36, 0.2]} />
          <meshStandardMaterial color="#DCC7A6" roughness={0.58} />
        </mesh>
        {/* Dark bezel inset */}
        <mesh position={[0, 0.02, 0.205]}>
          <boxGeometry args={[0.52, 0.38, 0.03]} />
          <meshStandardMaterial color="#3A342C" roughness={0.5} />
        </mesh>
        {/* Glowing CRT Screen */}
        <mesh position={[0, 0.02, 0.222]}>
          <planeGeometry args={[0.46, 0.33]} />
          <meshStandardMaterial
            map={screenTexture}
            emissiveMap={screenTexture}
            emissive="#FFFFFF"
            emissiveIntensity={connected ? 1.05 : 0.65}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Mechanical Keyboard */}
      <mesh position={[-0.06, 0.8, 0.26]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[0.56, 0.05, 0.2]} />
        <meshStandardMaterial color="#E9D8BC" roughness={0.55} />
      </mesh>
      <mesh position={[-0.06, 0.828, 0.26]} rotation={[0.12, 0, 0]}>
        <boxGeometry args={[0.5, 0.015, 0.14]} />
        <meshStandardMaterial color="#B7A387" roughness={0.7} />
      </mesh>

      {/* Mouse */}
      <mesh position={[0.38, 0.79, 0.26]} castShadow>
        <boxGeometry args={[0.1, 0.04, 0.14]} />
        <meshStandardMaterial color="#E5D3B7" roughness={0.5} />
      </mesh>

      {/* Swivel Office Chair */}
      <group position={[0, 0, 0.76]}>
        <mesh position={[0, 0.44, 0]} castShadow>
          <boxGeometry args={[0.46, 0.08, 0.44]} />
          <meshStandardMaterial color="#53565F" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.72, 0.2]} castShadow>
          <boxGeometry args={[0.44, 0.44, 0.08]} />
          <meshStandardMaterial color="#53565F" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.36, 10]} />
          <meshStandardMaterial color="#343438" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.26, 0.28, 0.06, 5]} />
          <meshStandardMaterial color="#343438" metalness={0.4} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

interface SwitchRouterBenchProps {
  position: [number, number, number];
  woodTexture: THREE.Texture;
  connected: boolean;
  highlighted?: boolean;
  onClick?: () => void;
}

export const SwitchRouterWorkbench: React.FC<SwitchRouterBenchProps> = ({
  position,
  woodTexture,
  connected,
  highlighted = false,
  onClick,
}) => {
  const cableCurves = useMemo(() => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.45, 0.84, 0.15),
      new THREE.Vector3(-0.75, 0.65, 0.35),
      new THREE.Vector3(-1.35, 0.45, 0.25),
    ]);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 0.84, 0.15),
      new THREE.Vector3(0.75, 0.65, 0.35),
      new THREE.Vector3(1.35, 0.45, 0.25),
    ]);
    const uplink = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.88, -0.05),
      new THREE.Vector3(0, 1.05, -0.25),
      new THREE.Vector3(0, 1.24, -0.35),
    ]);
    return { c1, c2, uplink };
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
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[1.0, 1.18, 32]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Lower Switch Table */}
      <mesh position={[0, 0.68, 0.18]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 0.1, 0.82]} />
        <meshStandardMaterial map={woodTexture} color="#AF703B" roughness={0.68} />
      </mesh>
      {[
        [-0.62, 0.32, 0.5],
        [0.62, 0.32, 0.5],
        [-0.62, 0.32, -0.14],
        [0.62, 0.32, -0.14],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.09, 0.64, 0.09]} />
          <meshStandardMaterial color="#734520" roughness={0.75} />
        </mesh>
      ))}

      {/* Upper Router Stand */}
      <mesh position={[0, 1.12, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.09, 0.62]} />
        <meshStandardMaterial map={woodTexture} color="#B87740" roughness={0.65} />
      </mesh>
      {[
        [-0.46, 0.54, -0.58],
        [0.46, 0.54, -0.58],
        [-0.46, 0.54, -0.12],
        [0.46, 0.54, -0.12],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.08, 1.08, 0.08]} />
          <meshStandardMaterial color="#6D401D" roughness={0.75} />
        </mesh>
      ))}

      {/* Network Switch Box */}
      <group position={[0, 0.84, 0.18]}>
        <mesh castShadow>
          <boxGeometry args={[0.92, 0.22, 0.52]} />
          <meshStandardMaterial color="#3D434F" roughness={0.42} metalness={0.35} />
        </mesh>
        {/* Switch LEDs */}
        {[-0.3, -0.15, 0, 0.15, 0.3].map((lx, idx) => (
          <mesh key={idx} position={[lx, 0.01, 0.268]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial
              color={connected ? '#52E07A' : idx === 0 ? '#F59E0B' : '#334155'}
              emissive={connected ? '#52E07A' : idx === 0 ? '#F59E0B' : '#000000'}
              emissiveIntensity={connected ? 1.8 : 0.8}
            />
          </mesh>
        ))}
      </group>

      {/* Router with Twin Antennas */}
      <group position={[0, 1.27, -0.35]}>
        <mesh castShadow>
          <boxGeometry args={[0.72, 0.2, 0.44]} />
          <meshStandardMaterial color="#464556" roughness={0.4} metalness={0.3} />
        </mesh>
        {/* Left & right vertical antennas */}
        <mesh position={[-0.24, 0.28, -0.1]} castShadow>
          <cylinderGeometry args={[0.022, 0.032, 0.42, 10]} />
          <meshStandardMaterial color="#272932" roughness={0.4} metalness={0.4} />
        </mesh>
        <mesh position={[0.24, 0.28, -0.1]} castShadow>
          <cylinderGeometry args={[0.022, 0.032, 0.42, 10]} />
          <meshStandardMaterial color="#272932" roughness={0.4} metalness={0.4} />
        </mesh>
        {/* Router status lights */}
        {[-0.2, -0.07, 0.07, 0.2].map((lx, idx) => (
          <mesh key={idx} position={[lx, 0, 0.228]}>
            <sphereGeometry args={[0.026, 10, 10]} />
            <meshStandardMaterial
              color={connected ? '#52E07A' : '#FBBF24'}
              emissive={connected ? '#52E07A' : '#FBBF24'}
              emissiveIntensity={connected ? 1.8 : 0.6}
            />
          </mesh>
        ))}
      </group>

      {/* 3D Glowing Ethernet Cables */}
      {[cableCurves.c1, cableCurves.c2, cableCurves.uplink].map((curve, idx) => (
        <mesh key={idx}>
          <tubeGeometry args={[curve, 18, 0.028, 8, false]} />
          <meshStandardMaterial
            color={connected ? '#38BDF8' : '#4C6473'}
            emissive={connected ? '#38BDF8' : '#000000'}
            emissiveIntensity={connected ? 1.15 : 0}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
};

export const BookshelfProp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({ position, rotationY = 0 }) => {
  const bookColors = ['#B65721', '#2E4A43', '#C98A3A', '#5C692B', '#7E4F26', '#3B6678', '#A6452C'];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main wooden frame */}
      <mesh position={[0, 1.15, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[1.55, 2.3, 0.08]} />
        <meshStandardMaterial color="#6D3E1C" roughness={0.8} />
      </mesh>
      <mesh position={[-0.75, 1.15, 0]} castShadow>
        <boxGeometry args={[0.1, 2.3, 0.44]} />
        <meshStandardMaterial color="#7D4923" roughness={0.75} />
      </mesh>
      <mesh position={[0.75, 1.15, 0]} castShadow>
        <boxGeometry args={[0.1, 2.3, 0.44]} />
        <meshStandardMaterial color="#7D4923" roughness={0.75} />
      </mesh>
      {/* Shelves */}
      {[0.12, 0.66, 1.2, 1.74, 2.26].map((sy, idx) => (
        <mesh key={idx} position={[0, sy, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.56, 0.08, 0.44]} />
          <meshStandardMaterial color="#8A542A" roughness={0.72} />
        </mesh>
      ))}
      {/* Low-poly book rows */}
      {[0.38, 0.92, 1.46, 2.0].map((by, row) =>
        Array.from({ length: 7 }).map((_, i) => {
          const h = 0.34 + ((row * 3 + i * 5) % 4) * 0.03;
          const color = bookColors[(row * 4 + i * 2) % bookColors.length];
          return (
            <mesh key={`${row}-${i}`} position={[-0.56 + i * 0.18, by - (0.42 - h) / 2, 0.02]} castShadow>
              <boxGeometry args={[0.14, h, 0.28]} />
              <meshStandardMaterial color={color} roughness={0.78} />
            </mesh>
          );
        })
      )}
    </group>
  );
};

export const PottedPlant: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    {/* Terracotta pot */}
    <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.22, 0.15, 0.38, 10]} />
      <meshStandardMaterial color="#B65721" roughness={0.82} />
    </mesh>
    <mesh position={[0, 0.39, 0]} castShadow>
      <cylinderGeometry args={[0.25, 0.24, 0.07, 10]} />
      <meshStandardMaterial color="#C6652D" roughness={0.78} />
    </mesh>
    {/* Soil */}
    <mesh position={[0, 0.39, 0]}>
      <cylinderGeometry args={[0.19, 0.19, 0.03, 10]} />
      <meshStandardMaterial color="#3E2817" roughness={0.95} />
    </mesh>
    {/* Layered leafy tufts */}
    {[
      [0, 0.56, 0, 0.2, '#5F822A'],
      [-0.14, 0.5, 0.1, 0.16, '#719834'],
      [0.15, 0.52, -0.08, 0.17, '#4F7223'],
      [0.08, 0.64, 0.12, 0.14, '#7FA63C'],
      [-0.12, 0.62, -0.1, 0.15, '#587A27'],
    ].map(([lx, ly, lz, r, col], idx) => (
      <mesh key={idx} position={[lx as number, ly as number, lz as number]} castShadow>
        <dodecahedronGeometry args={[r as number, 0]} />
        <meshStandardMaterial color={col as string} roughness={0.78} />
      </mesh>
    ))}
  </group>
);

export const WallLantern: React.FC<{
  position: [number, number, number];
  color?: string;
}> = ({ position, color = '#FFBC57' }) => (
  <group position={position}>
    <mesh position={[0, 0.12, -0.06]}>
      <boxGeometry args={[0.08, 0.26, 0.12]} />
      <meshStandardMaterial color="#3C2D22" metalness={0.5} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0, 0.06]}>
      <boxGeometry args={[0.22, 0.28, 0.22]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.6}
        roughness={0.2}
      />
    </mesh>
    <mesh position={[0, 0.16, 0.06]}>
      <coneGeometry args={[0.17, 0.1, 4]} />
      <meshStandardMaterial color="#3C2D22" roughness={0.6} />
    </mesh>
  </group>
);

export const ServerRack: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  active?: boolean;
}> = ({ position, rotationY = 0, active = true }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.92, 2.1, 0.72]} />
      <meshStandardMaterial color="#343742" roughness={0.55} metalness={0.35} />
    </mesh>
    {[0.4, 0.78, 1.16, 1.54, 1.88].map((y, idx) => (
      <group key={idx} position={[0, y, 0.365]}>
        <mesh>
          <boxGeometry args={[0.76, 0.26, 0.03]} />
          <meshStandardMaterial color="#23262F" roughness={0.6} />
        </mesh>
        {[-0.24, -0.12, 0, 0.18].map((lx, li) => (
          <mesh key={li} position={[lx, 0, 0.02]}>
            <boxGeometry args={[0.05, 0.04, 0.02]} />
            <meshStandardMaterial
              color={active ? (li % 2 === 0 ? '#38BDF8' : '#52E07A') : '#F59E0B'}
              emissive={active ? (li % 2 === 0 ? '#38BDF8' : '#52E07A') : '#F59E0B'}
              emissiveIntensity={1.5}
            />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

export const WoodenCratesWithCable: React.FC<{
  position: [number, number, number];
  showCable: boolean;
  highlighted?: boolean;
  onClick?: () => void;
}> = ({ position, showCable, highlighted = false, onClick }) => {
  const cableRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (cableRef.current) {
      cableRef.current.rotation.y = state.clock.elapsedTime * 1.4;
      cableRef.current.position.y = 0.85 + Math.sin(state.clock.elapsedTime * 3) * 0.06;
    }
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        if (onClick && showCable) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (onClick) document.body.style.cursor = 'default';
      }}
    >
      {highlighted && showCable && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.72, 0.88, 28]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.68, 0.72]} />
        <meshStandardMaterial color="#B57B43" roughness={0.82} />
      </mesh>
      <mesh position={[0.66, 0.26, 0.16]} rotation={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 0.52, 0.52]} />
        <meshStandardMaterial color="#A36C37" roughness={0.85} />
      </mesh>

      {showCable && (
        <group ref={cableRef} position={[0, 0.85, 0]}>
          <mesh rotation={[Math.PI / 2.6, 0, 0]}>
            <torusGeometry args={[0.2, 0.045, 10, 20]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#38BDF8"
              emissiveIntensity={1.2}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0.18, 0.05, 0.06]}>
            <boxGeometry args={[0.09, 0.06, 0.06]} />
            <meshStandardMaterial color="#F5B841" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const FilingCabinet: React.FC<{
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.1]}>
        <ringGeometry args={[0.75, 0.9, 28]} />
        <meshBasicMaterial color="#F5B841" transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
    )}
    <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.88, 1.56, 0.68]} />
      <meshStandardMaterial color="#5F6E4A" roughness={0.62} metalness={0.2} />
    </mesh>
    {[0.32, 0.78, 1.24].map((dy, idx) => (
      <group key={idx} position={[0, dy, 0.35]}>
        <mesh>
          <boxGeometry args={[0.76, 0.38, 0.04]} />
          <meshStandardMaterial color="#515F3F" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.06, 0.03]}>
          <boxGeometry args={[0.24, 0.08, 0.02]} />
          <meshStandardMaterial color="#EFE0C6" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.06, 0.04]}>
          <boxGeometry args={[0.2, 0.04, 0.04]} />
          <meshStandardMaterial color="#D9A74A" metalness={0.65} roughness={0.3} />
        </mesh>
      </group>
    ))}
  </group>
);

export const AiTestRobotPedestal: React.FC<{
  position: [number, number, number];
  trained: boolean;
  highlighted?: boolean;
  onClick?: () => void;
}> = ({ position, trained, highlighted = false, onClick }) => {
  const botRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (botRef.current) {
      botRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 1.3) * 0.45;
      botRef.current.position.y = 0.98 + (trained ? Math.abs(Math.sin(state.clock.elapsedTime * 4)) * 0.08 : 0);
    }
  });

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
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.82, 0.98, 28]} />
          <meshBasicMaterial color="#F5B841" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.72, 0.9, 12]} />
        <meshStandardMaterial color="#87542A" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 0.06, 16]} />
        <meshStandardMaterial
          color={trained ? '#52E07A' : '#F59E0B'}
          emissive={trained ? '#52E07A' : '#F59E0B'}
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Cute mini AI trainee robot */}
      <group ref={botRef} position={[0, 0.98, 0]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.38, 0.34, 0.32]} />
          <meshStandardMaterial color="#E6D2B5" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[0.48, 0.36, 0.36]} />
          <meshStandardMaterial color="#F2E2C9" roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.56, 0.185]}>
          <boxGeometry args={[0.38, 0.24, 0.03]} />
          <meshStandardMaterial color="#182026" roughness={0.2} />
        </mesh>
        <mesh position={[-0.08, 0.57, 0.205]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshBasicMaterial color={trained ? '#52E07A' : '#F59E0B'} />
        </mesh>
        <mesh position={[0.08, 0.57, 0.205]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshBasicMaterial color={trained ? '#52E07A' : '#F59E0B'} />
        </mesh>
      </group>
    </group>
  );
};

export const SecurityBeacon: React.FC<{
  position: [number, number, number];
  safe: boolean;
}> = ({ position, safe }) => {
  const lampRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((state) => {
    if (lampRef.current) {
      lampRef.current.emissiveIntensity = safe
        ? 1.1
        : 0.7 + Math.abs(Math.sin(state.clock.elapsedTime * 4.5)) * 1.4;
    }
  });
  const col = safe ? '#52E07A' : '#EF4444';
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.16, 12]} />
        <meshStandardMaterial color="#2C2E36" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.2, 12]} />
        <meshStandardMaterial ref={lampRef} color={col} emissive={col} emissiveIntensity={1.4} roughness={0.2} />
      </mesh>
    </group>
  );
};

interface ArchedDoorProps {
  position: [number, number, number];
  rotationY?: number;
  unlocked: boolean;
  isFinalDoor?: boolean;
  collectedKeyCount?: number;
  highlighted?: boolean;
  onClick?: () => void;
}

export const ArchedDoor: React.FC<ArchedDoorProps> = ({
  position,
  rotationY = 0,
  unlocked,
  isFinalDoor = false,
  collectedKeyCount = 0,
  highlighted = false,
  onClick,
}) => {
  const doorPivotRef = useRef<THREE.Group>(null);
  const lockRef = useRef<THREE.Group>(null);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (doorPivotRef.current) {
      const targetAngle = unlocked ? -1.15 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.damp(
        doorPivotRef.current.rotation.y,
        targetAngle,
        4.5,
        dt
      );
    }
    if (lockRef.current && !unlocked) {
      lockRef.current.position.y = 1.2 + Math.sin(state.clock.elapsedTime * 2.5) * 0.03;
    }
  });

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
      {highlighted && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0.72]}>
          <ringGeometry args={[0.68, 0.86, 28]} />
          <meshBasicMaterial color={unlocked ? '#52E07A' : '#F5B841'} transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Stone step */}
      <mesh position={[0, 0.07, 0.25]} receiveShadow>
        <boxGeometry args={[2.1, 0.14, 0.65]} />
        <meshStandardMaterial color="#B9A386" roughness={0.85} />
      </mesh>

      {/* Stone pillars & arch */}
      {[-0.86, 0.86].map((x, idx) => (
        <mesh key={idx} position={[x, 1.15, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[0.34, 2.15, 0.34]} />
          <meshStandardMaterial color="#C8AE8B" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 2.28, 0.08]} castShadow>
        <boxGeometry args={[2.08, 0.36, 0.38]} />
        <meshStandardMaterial color="#D1B793" roughness={0.82} />
      </mesh>

      {/* Glowing portal interior visible when unlocked */}
      <mesh position={[0, 1.12, -0.05]}>
        <planeGeometry args={[1.4, 2.02]} />
        <meshBasicMaterial color={unlocked ? (isFinalDoor ? '#FEF08A' : '#FFDF91') : '#1B120C'} />
      </mesh>

      {/* Swinging wooden door leaf */}
      <group ref={doorPivotRef} position={[-0.68, 0.12, 0.02]}>
        <mesh position={[0.68, 1.0, 0]} castShadow>
          <boxGeometry args={[1.36, 2.0, 0.12]} />
          <meshStandardMaterial color={isFinalDoor ? '#4A311C' : '#714320'} roughness={0.75} />
        </mesh>
        {/* Brass door handle */}
        <mesh position={[1.15, 0.96, 0.09]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#F5B841" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* 5 key emblem gems for Central System Door in Level 5 */}
        {isFinalDoor &&
          [-0.4, -0.2, 0, 0.2, 0.4].map((kx, idx) => {
            const lit = idx < collectedKeyCount;
            return (
              <mesh key={idx} position={[0.68 + kx, 1.56, 0.08]}>
                <octahedronGeometry args={[0.075, 0]} />
                <meshStandardMaterial
                  color={lit ? '#FBBF24' : '#3C3228'}
                  emissive={lit ? '#FBBF24' : '#000000'}
                  emissiveIntensity={lit ? 1.8 : 0}
                  metalness={0.5}
                  roughness={0.25}
                />
              </mesh>
            );
          })}
      </group>

      {/* Golden Padlock when locked */}
      {!unlocked && (
        <group ref={lockRef} position={[0, 1.2, 0.2]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.3, 0.1]} />
            <meshStandardMaterial
              color="#F5B841"
              emissive="#D98A1A"
              emissiveIntensity={0.45}
              metalness={0.65}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <torusGeometry args={[0.11, 0.032, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#F7C95C" metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.02, 0.055]}>
            <boxGeometry args={[0.055, 0.11, 0.02]} />
            <meshBasicMaterial color="#3B2314" />
          </mesh>
        </group>
      )}

      {/* Warm twin wall lanterns flanking the door */}
      <WallLantern position={[-1.24, 1.55, 0.12]} color={unlocked ? '#6EE7B7' : '#FFBC57'} />
      <WallLantern position={[1.24, 1.55, 0.12]} color={unlocked ? '#6EE7B7' : '#FFBC57'} />
    </group>
  );
};

export const CollectibleKey: React.FC<{
  position: [number, number, number];
  onClick?: () => void;
}> = ({ position, onClick }) => {
  const keyRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (keyRef.current) {
      keyRef.current.rotation.y = t * 1.9;
      keyRef.current.position.y = 0.85 + Math.sin(t * 3.2) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.9;
    }
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Glowing floor beacon ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[0.45, 0.62, 24]} />
        <meshBasicMaterial color="#FBBF24" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      <group ref={keyRef} position={[0, 0.85, 0]} rotation={[0, 0, -0.35]}>
        {/* Key bow (head) */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <torusGeometry args={[0.18, 0.055, 10, 18]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#F59E0B"
            emissiveIntensity={0.85}
            metalness={0.8}
            roughness={0.18}
          />
        </mesh>
        {/* Key shaft */}
        <mesh position={[0, -0.14, 0]} castShadow>
          <cylinderGeometry args={[0.048, 0.048, 0.48, 10]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#F59E0B"
            emissiveIntensity={0.75}
            metalness={0.8}
            roughness={0.18}
          />
        </mesh>
        {/* Key teeth */}
        <mesh position={[0.1, -0.26, 0]}>
          <boxGeometry args={[0.16, 0.07, 0.06]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.8} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0.09, -0.36, 0]}>
          <boxGeometry args={[0.14, 0.06, 0.06]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.8} metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Sparkle stars */}
        {[
          [-0.35, 0.25, 0.1],
          [0.34, 0.1, -0.12],
          [-0.25, -0.25, -0.1],
          [0.28, -0.2, 0.15],
        ].map(([sx, sy, sz], i) => (
          <mesh key={i} position={[sx, sy, sz]}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshBasicMaterial color="#FEF08A" />
          </mesh>
        ))}
      </group>
    </group>
  );
};
