import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { InteractableObject, PersistedGameState } from '../state/gameTypes';
import { isLevelPuzzleComplete } from '../state/useGameStore';
import {
  createChalkboardTexture,
  createClockFaceTexture,
  createCrtScreenTexture,
  createPegboardTexture,
  createPosterTexture,
  createRugTexture,
  createStoneTileTexture,
  createWoodTexture,
  createWorldMapTexture,
} from './textures';
import {
  AiTestRobotPedestal,
  ArchedDoor,
  BookshelfProp,
  CollectibleKey,
  FilingCabinet,
  PottedPlant,
  SecurityBeacon,
  ServerRack,
  WallLantern,
  WoodenCratesWithCable,
} from './models/LabFurniture';
import {
  DetailedCrtWorkstation,
  DetailedSwitchRouterBench,
  VintageWallClock,
  WorkshopStorageCabinet,
  WorkshopWallStation,
  WorkshopWindow,
} from './models/WorkshopProps';
import { ROOM_THEMES } from './levels/roomConfig';

interface LabRoomProps {
  state: PersistedGameState;
  nearestId: string | null;
  onFloorClick: (point: THREE.Vector3) => void;
  onInteractObject: (obj: InteractableObject) => void;
  interactables: InteractableObject[];
}

const MovingDataPacket: React.FC<{ active: boolean }> = ({ active }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = (state.clock.elapsedTime * (active ? 0.55 : 0.22)) % 1;
    if (t < 0.5) {
      const u = t * 2;
      ref.current.position.set(
        THREE.MathUtils.lerp(-2.5, 0.2, u),
        0.18,
        THREE.MathUtils.lerp(-1.2, 1.4, u)
      );
    } else {
      const u = (t - 0.5) * 2;
      ref.current.position.set(
        THREE.MathUtils.lerp(0.2, 2.8, u),
        0.18,
        THREE.MathUtils.lerp(1.4, -1.2, u)
      );
    }
  });

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.16, 0]} />
      <meshStandardMaterial
        color={active ? '#38BDF8' : '#F59E0B'}
        emissive={active ? '#38BDF8' : '#F59E0B'}
        emissiveIntensity={2.0}
      />
    </mesh>
  );
};

export const LabRoom: React.FC<LabRoomProps> = ({
  state,
  nearestId,
  onFloorClick,
  onInteractObject,
  interactables,
}) => {
  const lvl = state.currentLevel;
  const theme = ROOM_THEMES[lvl];
  const p = state.progress;
  const puzzleDone = isLevelPuzzleComplete(lvl, p);
  const keyId = (['network', 'data', 'ai', 'database', 'security'] as const)[lvl - 1];
  const hasKey = state.collectedKeys.includes(keyId);

  const textures = useMemo(() => {
    return {
      stoneLight: createStoneTileTexture(false),
      stoneDark: createStoneTileTexture(true),
      wood: createWoodTexture('#A46837', '#784821'),
      rug1: createRugTexture('#465A29', '#D69C42'),
      rug2: createRugTexture('#2F4D46', '#D6A14B'),
      rug3: createRugTexture('#5B4E2C', '#E5A946'),
      rug4: createRugTexture('#5A3A24', '#D99E44'),
      rug5: createRugTexture('#233630', '#52E07A'),
      crtOnline: createCrtScreenTexture('online'),
      crtOffline: createCrtScreenTexture('offline'),
      crtAlert: createCrtScreenTexture('alert'),
      crtAi: createCrtScreenTexture('ai'),
      crtArchive: createCrtScreenTexture('archive'),
      worldMap: createWorldMapTexture(),
      pegboard: createPegboardTexture(),
      posterNet: createPosterTexture('network'),
      posterRetro: createPosterTexture('retro'),
      posterBlueprint: createPosterTexture('blueprint'),
      clockFace: createClockFaceTexture(),
      chalkNet: createChalkboardTexture('network'),
      chalkAi: createChalkboardTexture('ai'),
      chalkSec: createChalkboardTexture('security'),
    };
  }, []);

  const findInteractable = (id: string) => interactables.find((i) => i.id === id);

  const clickById = (id: string) => {
    const obj = findInteractable(id);
    if (obj) onInteractObject(obj);
  };

  const rugTex = [textures.rug1, textures.rug2, textures.rug3, textures.rug4, textures.rug5][lvl - 1];
  const floorTex = theme.darkFloor ? textures.stoneDark : textures.stoneLight;
  const isFinalRestored = state.finalRestored && lvl === 5;
  const effectiveWallColor = isFinalRestored ? '#5B7652' : theme.wallColor;

  return (
    <group>
      {/* ================= OPEN-FRONT MINIATURE DIORAMA SHELL ================= */}

      {/* Chunky Beveled Walnut & Stone Diorama Plinth Base (sits cleanly below y=0 -> ZERO blinking!) */}
      <RoundedBox
        args={[11.65, 0.72, 11.65]}
        radius={0.14}
        smoothness={4}
        position={[0, -0.44, 0]}
      >
        <meshStandardMaterial color="#6D4526" roughness={0.82} />
      </RoundedBox>
      <RoundedBox
        args={[11.2, 0.18, 11.2]}
        radius={0.06}
        smoothness={3}
        position={[0, -0.14, 0]}
      >
        <meshStandardMaterial map={textures.wood} color="#A66D3E" roughness={0.72} />
      </RoundedBox>

      {/* Tiled Walkable Floor (y = 0.0) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onFloorClick(e.point.clone());
        }}
      >
        <planeGeometry args={[10.8, 10.8]} />
        <meshStandardMaterial map={floorTex} roughness={0.82} />
      </mesh>

      {/* Cozy Center Woven Area Rug (cleanly offset with polygonOffset) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.1, 0.025, 0.9]} receiveShadow>
        <planeGeometry args={[3.8, 4.4]} />
        <meshStandardMaterial
          map={rugTex}
          roughness={0.94}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>

      {/* ONLY 2 BACK WALLS (Open front & open right edge — zero foreground occlusion!) */}
      {/* Back-Left Wall (along x = -5.4) */}
      <RoundedBox
        args={[0.42, 4.25, 11.22]}
        radius={0.07}
        smoothness={4}
        position={[-5.45, 2.05, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color={effectiveWallColor} roughness={0.86} />
      </RoundedBox>

      {/* Back-Right Wall (along z = -5.4) */}
      <RoundedBox
        args={[11.22, 4.25, 0.42]}
        radius={0.07}
        smoothness={4}
        position={[0, 2.05, -5.45]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color={effectiveWallColor} roughness={0.86} />
      </RoundedBox>

      {/* Chunky Warm Oak Top Wall Caps (direct nod to reference diorama!) */}
      <RoundedBox
        args={[0.62, 0.24, 11.55]}
        radius={0.08}
        smoothness={4}
        position={[-5.45, 4.22, 0]}
        castShadow
      >
        <meshStandardMaterial map={textures.wood} color="#BD8450" roughness={0.58} />
      </RoundedBox>
      <RoundedBox
        args={[11.55, 0.24, 0.62]}
        radius={0.08}
        smoothness={4}
        position={[0, 4.22, -5.45]}
        castShadow
      >
        <meshStandardMaterial map={textures.wood} color="#BD8450" roughness={0.58} />
      </RoundedBox>

      {/* Rounded Walnut Baseboard Trim */}
      <RoundedBox args={[0.1, 0.42, 10.85]} radius={0.025} smoothness={3} position={[-5.2, 0.21, 0]}>
        <meshStandardMaterial color={theme.trimColor} roughness={0.72} />
      </RoundedBox>
      <RoundedBox args={[10.85, 0.42, 0.1]} radius={0.025} smoothness={3} position={[0, 0.21, -5.2]}>
        <meshStandardMaterial color={theme.trimColor} roughness={0.72} />
      </RoundedBox>

      {/* Sunlit Vintage Window with Rolled Fabric Blind on Left Wall */}
      <WorkshopWindow
        position={[-5.2, 2.28, -0.7]}
        rotationY={Math.PI / 2}
        darkMode={lvl === 5 && !isFinalRestored}
      />

      {/* Soft Warm Sunlight Pool falling onto the floor from the window */}
      {lvl !== 5 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.9, 0.018, -0.5]}>
          <planeGeometry args={[2.4, 2.1]} />
          <meshBasicMaterial
            color="#FFE2A3"
            transparent
            opacity={0.14}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
          />
        </mesh>
      )}

      {/* Ticking Vintage Wall Clock & Framed Retro Poster on Left Wall */}
      <VintageWallClock
        position={[-5.18, 2.75, 2.3]}
        rotationY={Math.PI / 2}
        clockFaceTexture={textures.clockFace}
      />
      <group position={[-5.2, 1.75, 3.6]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.08, 1.32, 0.06]} radius={0.025} smoothness={3} castShadow>
          <meshStandardMaterial color="#6D411E" roughness={0.7} />
        </RoundedBox>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[0.94, 1.18]} />
          <meshStandardMaterial map={textures.posterRetro} roughness={0.75} />
        </mesh>
      </group>

      {/* Hanging Vine Ivy along upper diorama walls */}
      {[
        [-5.08, 3.72, -3.15],
        [-5.08, 3.78, 1.1],
        [-5.08, 3.62, 3.4],
        [-2.85, 3.74, -5.08],
        [0.8, 3.72, -5.08],
        [4.55, 3.65, -5.08],
      ].map(([vx, vy, vz], idx) => (
        <group key={idx} position={[vx, vy, vz]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#5F822B' : '#739836'} roughness={0.8} />
          </mesh>
          <mesh position={[0.14, -0.3, 0.05]}>
            <dodecahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color="#4D6E22" roughness={0.8} />
          </mesh>
          <mesh position={[-0.1, -0.54, 0]}>
            <dodecahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#7BA23B" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Back-Left Cozy Bookshelf & Potted Plants */}
      <BookshelfProp position={[-4.2, 0, -4.75]} />
      <PottedPlant position={[-2.95, 0, -4.65]} scale={1.12} />
      <PottedPlant position={[4.7, 0, -4.55]} scale={1.08} />
      <PottedPlant position={[4.55, 0, 0.55]} scale={0.95} />
      <WallLantern position={[-2.65, 3.05, -5.18]} />

      {/* ================= LEVEL 1: MINIATURE TECHNOLOGY WORKSHOP ================= */}
      {lvl === 1 && (
        <>
          {/* Pegboard, Upper Walnut Shelf, Hanging Keyboard, Binders, Candles & Framed Network Poster */}
          <WorkshopWallStation
            position={[-0.75, 0, -5.18]}
            pegboardTexture={textures.pegboard}
            posterTexture={textures.posterNet}
          />

          {/* Hero Switch & Router Workshop Bench */}
          <DetailedSwitchRouterBench
            position={[-1.1, 0, -3.55]}
            woodTexture={textures.wood}
            connected={p.l1WiresConnected}
            highlighted={nearestId === 'l1-wire-bench'}
            onClick={() => clickById('l1-wire-bench')}
          />

          {/* 4 Detailed Vintage Beige CRT Computer Workstations */}
          {/* PC 1 (West Back, bathed in window light, pulled-out workshop drawer & warm lamp) */}
          <DetailedCrtWorkstation
            position={[-3.7, 0, -1.5]}
            rotationY={Math.PI / 2}
            screenTexture={p.l1WiresConnected ? textures.crtOnline : textures.crtOffline}
            woodTexture={textures.wood}
            connected={p.l1WiresConnected}
            highlighted={nearestId === 'l1-pc-west'}
            hasLamp
            hasMug
            openDrawer
            onClick={() => clickById('l1-pc-west')}
          />
          {/* PC 2 (West Front) */}
          <DetailedCrtWorkstation
            position={[-3.7, 0, 1.55]}
            rotationY={Math.PI / 2}
            screenTexture={p.l1WiresConnected ? textures.crtOnline : textures.crtOffline}
            woodTexture={textures.wood}
            connected={p.l1WiresConnected}
            highlighted={nearestId === 'l1-pc-west'}
            hasLamp={false}
            hasMug
            onClick={() => clickById('l1-pc-west')}
          />
          {/* PC 3 (East Back, open unobstructed side!) */}
          <DetailedCrtWorkstation
            position={[3.35, 0, -1.0]}
            rotationY={-Math.PI / 2}
            screenTexture={p.l1WiresConnected ? textures.crtOnline : textures.crtOffline}
            woodTexture={textures.wood}
            connected={p.l1WiresConnected}
            highlighted={nearestId === 'l1-pc-east'}
            hasLamp
            hasMug
            onClick={() => clickById('l1-pc-east')}
          />
          {/* PC 4 (East Front) */}
          <DetailedCrtWorkstation
            position={[3.35, 0, 2.0]}
            rotationY={-Math.PI / 2}
            screenTexture={p.l1WiresConnected ? textures.crtOnline : textures.crtOffline}
            woodTexture={textures.wood}
            connected={p.l1WiresConnected}
            highlighted={nearestId === 'l1-pc-east'}
            hasLamp={false}
            hasMug={false}
            openDrawer
            onClick={() => clickById('l1-pc-east')}
          />

          {/* Interactive Wooden Crates with Hidden Glowing Blue Ethernet Cable */}
          <WoodenCratesWithCable
            position={[-3.7, 0, 3.9]}
            showCable={!p.l1FoundCable}
            highlighted={nearestId === 'l1-crate-cable'}
            onClick={() => clickById('l1-crate-cable')}
          />

          {/* Cozy Open-Cubby Storage Cabinet with Notebooks & Note Clue */}
          <WorkshopStorageCabinet
            position={[3.75, 0, 3.85]}
            rotationY={-Math.PI / 4}
            highlighted={nearestId === 'l1-cabinet'}
            onClick={() => clickById('l1-cabinet')}
          />
        </>
      )}

      {/* ================= LEVELS 2–5 PRESERVED FOR FULL PROGRESSION ================= */}
      {lvl === 2 && (
        <>
          <mesh position={[-0.75, 2.55, -5.18]}>
            <planeGeometry args={[2.6, 1.65]} />
            <meshStandardMaterial map={textures.chalkNet} roughness={0.85} />
          </mesh>
          <DetailedCrtWorkstation
            position={[-3.4, 0, -1.5]}
            rotationY={Math.PI / 2}
            screenTexture={p.l2PacketRouted ? textures.crtOnline : textures.crtOffline}
            woodTexture={textures.wood}
            connected={p.l2PacketRouted}
            hasLamp
          />
          <DetailedCrtWorkstation
            position={[3.3, 0, -0.7]}
            rotationY={-Math.PI / 2}
            screenTexture={p.l2PacketRouted ? textures.crtOnline : textures.crtOffline}
            woodTexture={textures.wood}
            connected={p.l2PacketRouted}
          />
          <DetailedSwitchRouterBench
            position={[-0.8, 0, -3.55]}
            woodTexture={textures.wood}
            connected={p.l2DeviceMatchDone}
            highlighted={nearestId === 'l2-device-bench'}
            onClick={() => clickById('l2-device-bench')}
          />
          <DetailedCrtWorkstation
            position={[-3.4, 0, 2.3]}
            rotationY={Math.PI / 2}
            screenTexture={p.l2PacketRouted ? textures.crtOnline : textures.crtAi}
            woodTexture={textures.wood}
            connected={p.l2PacketRouted}
            highlighted={nearestId === 'l2-maze-console'}
            onClick={() => clickById('l2-maze-console')}
          />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.8, 0.038, 0.1]}>
            <planeGeometry args={[4.4, 0.14]} />
            <meshBasicMaterial
              color={p.l2PacketRouted ? '#38BDF8' : '#7E6444'}
              polygonOffset
              polygonOffsetFactor={-2}
              polygonOffsetUnits={-2}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[1.4, 0.038, -0.9]}>
            <planeGeometry args={[2.4, 0.14]} />
            <meshBasicMaterial
              color={p.l2PacketRouted ? '#38BDF8' : '#7E6444'}
              polygonOffset
              polygonOffsetFactor={-2}
              polygonOffsetUnits={-2}
            />
          </mesh>
          <MovingDataPacket active={p.l2PacketRouted} />
          <ServerRack position={[-4.55, 0, 3.8]} rotationY={Math.PI / 2} active={p.l2DeviceMatchDone} />
        </>
      )}

      {lvl === 3 && (
        <>
          <mesh position={[-0.75, 2.55, -5.18]}>
            <planeGeometry args={[2.6, 1.65]} />
            <meshStandardMaterial map={textures.chalkAi} roughness={0.85} />
          </mesh>
          <AiTestRobotPedestal
            position={[0, 0, -0.35]}
            trained={p.l3AiTrained}
            highlighted={nearestId === 'l3-ai-pedestal'}
            onClick={() => clickById('l3-ai-pedestal')}
          />
          <DetailedCrtWorkstation
            position={[-3.4, 0, -1.4]}
            rotationY={Math.PI / 2}
            screenTexture={p.l3AiTrained ? textures.crtOnline : textures.crtAi}
            woodTexture={textures.wood}
            connected={p.l3AiTrained}
            hasLamp
            onClick={() => clickById('l3-ai-pedestal')}
          />
          <DetailedCrtWorkstation
            position={[3.1, 0, -0.7]}
            rotationY={-Math.PI / 2}
            screenTexture={p.l3AiTrained ? textures.crtOnline : textures.crtAi}
            woodTexture={textures.wood}
            connected={p.l3AiTrained}
            onClick={() => clickById('l3-ai-pedestal')}
          />
          <BookshelfProp position={[-4.55, 0, 2.2]} rotationY={Math.PI / 2} />
        </>
      )}

      {lvl === 4 && (
        <>
          <mesh position={[-0.75, 2.55, -5.18]}>
            <planeGeometry args={[2.8, 1.75]} />
            <meshStandardMaterial map={textures.worldMap} roughness={0.85} />
          </mesh>
          <DetailedCrtWorkstation
            position={[-3.4, 0, -1.4]}
            rotationY={Math.PI / 2}
            screenTexture={p.l4FilesSorted ? textures.crtOnline : textures.crtArchive}
            woodTexture={textures.wood}
            connected={p.l4FilesSorted}
            highlighted={nearestId === 'l4-sort-desk'}
            hasLamp
            onClick={() => clickById('l4-sort-desk')}
          />
          <DetailedCrtWorkstation
            position={[-0.75, 0, -3.5]}
            rotationY={0}
            screenTexture={p.l4DetectiveDone ? textures.crtOnline : textures.crtArchive}
            woodTexture={textures.wood}
            connected={p.l4DetectiveDone}
            highlighted={nearestId === 'l4-archive-console'}
            onClick={() => clickById('l4-archive-console')}
          />
          <FilingCabinet
            position={[3.2, 0, -0.6]}
            rotationY={-Math.PI / 2}
            highlighted={nearestId === 'l4-archive-console'}
            onClick={() => clickById('l4-archive-console')}
          />
          <FilingCabinet position={[3.2, 0, 0.5]} rotationY={-Math.PI / 2} onClick={() => clickById('l4-sort-desk')} />
          <BookshelfProp position={[-4.55, 0, 2.1]} rotationY={Math.PI / 2} />
        </>
      )}

      {lvl === 5 && (
        <>
          <mesh position={[-0.75, 2.55, -5.18]}>
            <planeGeometry args={[2.6, 1.65]} />
            <meshStandardMaterial map={textures.chalkSec} roughness={0.85} />
          </mesh>
          <DetailedCrtWorkstation
            position={[-3.4, 0, -1.4]}
            rotationY={Math.PI / 2}
            screenTexture={p.l5PasswordDone ? textures.crtOnline : textures.crtAlert}
            woodTexture={textures.wood}
            connected={p.l5PasswordDone}
            highlighted={nearestId === 'l5-password-console'}
            onClick={() => clickById('l5-password-console')}
          />
          <DetailedCrtWorkstation
            position={[-0.75, 0, -3.5]}
            rotationY={0}
            screenTexture={p.l5PhishingDone ? textures.crtOnline : textures.crtAlert}
            woodTexture={textures.wood}
            connected={p.l5PhishingDone}
            highlighted={nearestId === 'l5-phishing-console'}
            onClick={() => clickById('l5-phishing-console')}
          />
          <DetailedCrtWorkstation
            position={[3.2, 0, -0.5]}
            rotationY={-Math.PI / 2}
            screenTexture={p.l5ShieldsDone ? textures.crtOnline : textures.crtAlert}
            woodTexture={textures.wood}
            connected={p.l5ShieldsDone}
            highlighted={nearestId === 'l5-firewall-console'}
            onClick={() => clickById('l5-firewall-console')}
          />
          <ServerRack position={[-4.55, 0, 2.2]} rotationY={Math.PI / 2} active={p.l5ShieldsDone} />
          <SecurityBeacon position={[-4.4, 0, -4.0]} safe={p.l5PasswordDone} />
          <SecurityBeacon position={[1.1, 0, -4.6]} safe={p.l5PhishingDone} />
          <SecurityBeacon position={[4.5, 0, -2.5]} safe={p.l5ShieldsDone} />
        </>
      )}

      {/* Collectible Floating Golden Key (center of cozy rug!) */}
      {puzzleDone && !hasKey && (
        <CollectibleKey position={[0.35, 0, 1.35]} onClick={() => clickById(`key-${lvl}`)} />
      )}

      {/* Arched Exit Door mounted cleanly on Back-Right Wall facing +Z (100% Unobstructed!) */}
      <ArchedDoor
        position={[3.15, 0, -5.2]}
        rotationY={0}
        unlocked={lvl === 5 ? state.collectedKeys.length >= 5 : hasKey}
        isFinalDoor={lvl === 5}
        collectedKeyCount={state.collectedKeys.length}
        highlighted={nearestId === `door-${lvl}`}
        onClick={() => clickById(`door-${lvl}`)}
      />
    </group>
  );
};
