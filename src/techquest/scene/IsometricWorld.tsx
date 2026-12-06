import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ByteMood, InteractableObject, PersistedGameState } from '../state/gameTypes';
import { soundEngine } from '../audio/soundEngine';
import { ExplorerCharacter } from './models/ExplorerCharacter';
import { ByteCompanion } from './models/ByteCompanion';
import { LabRoom } from './LabRoom';
import { BoxObstacle, getRoomObstacles, ROOM_THEMES } from './levels/roomConfig';
import { detectSoftwareWebGL } from './webglGuard';
import { PixelBackdrop } from './PixelBackdrop';

export interface JoystickVector {
  x: number;
  y: number;
}

interface IsometricWorldProps {
  state: PersistedGameState;
  interactables: InteractableObject[];
  byteMood: ByteMood;
  isCelebrating: boolean;
  isInteracting: boolean;
  isPaused: boolean;
  hasActiveModal: boolean;
  joystickRef: React.MutableRefObject<JoystickVector>;
  onNearestChange: (obj: InteractableObject | null) => void;
  onTriggerInteract: (obj: InteractableObject) => void;
  onByteClick: () => void;
  interactSignalRef: React.MutableRefObject<number>;
}

const _moveDir = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = new RoomEnvironment();
    const rt = pmrem.fromScene(env, 0.04);
    scene.environment = rt.texture;
    env.dispose();
    pmrem.dispose();
    return () => {
      rt.dispose();
    };
  }, [gl, scene]);
  return null;
}

function collidesWithAny(x: number, z: number, obstacles: BoxObstacle[], pad = 0.34): boolean {
  if (x < -4.75 || x > 4.7 || z < -4.65 || z > 4.7) return true;
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    if (x > o.minX - pad && x < o.maxX + pad && z > o.minZ - pad && z < o.maxZ + pad) {
      return true;
    }
  }
  return false;
}

interface SceneControllerProps extends IsometricWorldProps {
  isSoftwareGl: boolean;
}

const SceneController: React.FC<SceneControllerProps> = ({
  state,
  interactables,
  byteMood,
  isCelebrating,
  isInteracting,
  isPaused,
  hasActiveModal,
  joystickRef,
  onNearestChange,
  onTriggerInteract,
  onByteClick,
  interactSignalRef,
  isSoftwareGl,
}) => {
  const { camera, size } = useThree();
  const playerPosRef = useRef(new THREE.Vector3(-0.35, 0, 1.9));
  const playerRotYRef = useRef(0.35);
  const isMovingRef = useRef(false);
  const keysRef = useRef<Record<string, boolean>>({});
  const walkTargetRef = useRef<THREE.Vector3 | null>(null);
  const pendingInteractRef = useRef<InteractableObject | null>(null);
  const lastInteractSignalRef = useRef(interactSignalRef.current);
  const nearestObjRef = useRef<InteractableObject | null>(null);
  const [nearestObj, setNearestObj] = useState<InteractableObject | null>(null);

  const obstacles = useMemo(() => getRoomObstacles(state.currentLevel), [state.currentLevel]);
  const theme = ROOM_THEMES[state.currentLevel];

  useEffect(() => {
    playerPosRef.current.set(-0.35, 0, 1.9);
    playerRotYRef.current = 0.35;
    walkTargetRef.current = null;
    pendingInteractRef.current = null;
  }, [state.currentLevel]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        keysRef.current[code] = true;
        walkTargetRef.current = null;
        pendingInteractRef.current = null;
      }

      if ((code === 'KeyE' || code === 'Space') && !isPaused && !hasActiveModal) {
        if (nearestObjRef.current) {
          e.preventDefault();
          onTriggerInteract(nearestObjRef.current);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [hasActiveModal, isPaused, onTriggerInteract]);

  const handleFloorClick = (pt: THREE.Vector3) => {
    if (isPaused || hasActiveModal) return;
    walkTargetRef.current = new THREE.Vector3(
      THREE.MathUtils.clamp(pt.x, -4.5, 4.45),
      0,
      THREE.MathUtils.clamp(pt.z, -4.4, 4.45)
    );
    pendingInteractRef.current = null;
  };

  const handleObjectClick = (obj: InteractableObject) => {
    if (isPaused || hasActiveModal) return;
    const dx = playerPosRef.current.x - obj.position[0];
    const dz = playerPosRef.current.z - obj.position[2];
    const dist = Math.hypot(dx, dz);
    if (dist <= obj.radius + 0.85) {
      // Turn Explorer warmly toward the object before interacting
      playerRotYRef.current = Math.atan2(
        obj.position[0] - playerPosRef.current.x,
        obj.position[2] - playerPosRef.current.z
      );
      onTriggerInteract(obj);
    } else {
      walkTargetRef.current = new THREE.Vector3(obj.position[0], 0, obj.position[2]);
      pendingInteractRef.current = obj;
    }
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (interactSignalRef.current !== lastInteractSignalRef.current) {
      lastInteractSignalRef.current = interactSignalRef.current;
      if (!isPaused && !hasActiveModal && nearestObjRef.current) {
        onTriggerInteract(nearestObjRef.current);
      }
    }

    let screenX = 0;
    let screenY = 0;

    if (!isPaused && !hasActiveModal) {
      const k = keysRef.current;
      if (k['KeyW'] || k['ArrowUp']) screenY -= 1;
      if (k['KeyS'] || k['ArrowDown']) screenY += 1;
      if (k['KeyA'] || k['ArrowLeft']) screenX -= 1;
      if (k['KeyD'] || k['ArrowRight']) screenX += 1;

      if (Math.abs(joystickRef.current.x) > 0.08 || Math.abs(joystickRef.current.y) > 0.08) {
        screenX = joystickRef.current.x;
        screenY = joystickRef.current.y;
        walkTargetRef.current = null;
        pendingInteractRef.current = null;
      }
    }

    _moveDir.set(0, 0, 0);

    if (Math.abs(screenX) > 0.05 || Math.abs(screenY) > 0.05) {
      const wx = screenX + screenY;
      const wz = -screenX + screenY;
      _moveDir.set(wx, 0, wz);
      if (_moveDir.lengthSq() > 0.001) {
        _moveDir.normalize();
      }
    } else if (walkTargetRef.current && !isPaused && !hasActiveModal) {
      const dx = walkTargetRef.current.x - playerPosRef.current.x;
      const dz = walkTargetRef.current.z - playerPosRef.current.z;
      const dist = Math.hypot(dx, dz);

      if (pendingInteractRef.current && dist <= pendingInteractRef.current.radius + 0.15) {
        const target = pendingInteractRef.current;
        walkTargetRef.current = null;
        pendingInteractRef.current = null;
        playerRotYRef.current = Math.atan2(
          target.position[0] - playerPosRef.current.x,
          target.position[2] - playerPosRef.current.z
        );
        onTriggerInteract(target);
      } else if (dist > 0.25) {
        _moveDir.set(dx / dist, 0, dz / dist);
      } else {
        walkTargetRef.current = null;
      }
    }

    const speed = 3.95;
    const moving = _moveDir.lengthSq() > 0.01;
    isMovingRef.current = moving;

    if (moving) {
      const nextX = playerPosRef.current.x + _moveDir.x * speed * dt;
      const nextZ = playerPosRef.current.z + _moveDir.z * speed * dt;

      if (!collidesWithAny(nextX, playerPosRef.current.z, obstacles)) {
        playerPosRef.current.x = nextX;
      }
      if (!collidesWithAny(playerPosRef.current.x, nextZ, obstacles)) {
        playerPosRef.current.z = nextZ;
      }

      playerRotYRef.current = Math.atan2(_moveDir.x, _moveDir.z);
      soundEngine.footstep();
    }

    // Proximity check for nearest interactable
    let best: InteractableObject | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < interactables.length; i++) {
      const item = interactables[i];
      const d = Math.hypot(
        playerPosRef.current.x - item.position[0],
        playerPosRef.current.z - item.position[2]
      );
      if (d <= item.radius && d < bestDist) {
        best = item;
        bestDist = d;
      }
    }

    if ((best?.id ?? null) !== (nearestObjRef.current?.id ?? null)) {
      nearestObjRef.current = best;
      setNearestObj(best);
      onNearestChange(best);
    }

    // Refined Miniature Diorama Isometric Camera Framing (keeps entire workshop readable!)
    const aspect = size.width / Math.max(size.height, 1);
    const isPortrait = aspect < 0.85;
    const isCompact = size.width < 820;
    const zoomDist = isPortrait ? 16.5 : isCompact ? 14.0 : 12.6;

    const focusX = playerPosRef.current.x * 0.32;
    const focusZ = playerPosRef.current.z * 0.32;

    _camTargetPos.set(focusX + zoomDist, zoomDist * 0.92, focusZ + zoomDist);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 4.0, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 4.0, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 4.0, dt);

    _lookTarget.set(focusX - 0.15, 0.72, focusZ - 0.15);
    camera.lookAt(_lookTarget);
  });

  const restoredGlow = state.finalRestored && state.currentLevel === 5;

  return (
    <>
      <StudioEnvironment />

      {/* Soft atmospheric ambient lift + existing warm miniature workshop lighting rig */}
      <ambientLight intensity={0.14} color="#E3E9D0" />
      <hemisphereLight
        args={[
          restoredGlow ? '#FFF2C8' : '#F3E8D8',
          '#5C381E',
          restoredGlow ? 0.95 : theme.ambientIntensity,
        ]}
      />
      <directionalLight
        position={[-9, 14, 5]}
        intensity={restoredGlow ? 1.9 : theme.sunIntensity}
        color={restoredGlow ? '#FFE5A3' : theme.sunColor}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-9.5}
        shadow-camera-right={9.5}
        shadow-camera-top={9.5}
        shadow-camera-bottom={-9.5}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      {/* Cozy amber workshop lamp fills */}
      <pointLight
        position={[-1.6, 2.3, -3.2]}
        intensity={2.4}
        distance={10}
        decay={2}
        color="#FFBE63"
      />
      <pointLight
        position={[3.0, 2.5, -3.8]}
        intensity={restoredGlow ? 3.5 : 2.1}
        distance={10}
        decay={2}
        color={restoredGlow ? '#FEF08A' : '#FFB954'}
      />
      <pointLight
        position={[2.4, 2.0, 1.2]}
        intensity={1.4}
        distance={9}
        decay={2}
        color="#FFC573"
      />

      {/* Open-Front Miniature Workshop Room */}
      <LabRoom
        state={state}
        nearestId={nearestObj?.id ?? null}
        onFloorClick={handleFloorClick}
        onInteractObject={handleObjectClick}
        interactables={interactables}
      />

      {/* Subtle click-to-walk ground marker */}
      {walkTargetRef.current && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[walkTargetRef.current.x, 0.038, walkTargetRef.current.z]}
        >
          <ringGeometry args={[0.18, 0.26, 20]} />
          <meshBasicMaterial
            color="#F6E3C5"
            transparent
            opacity={0.7}
            side={THREE.DoubleSide}
            polygonOffset
            polygonOffsetFactor={-3}
            polygonOffsetUnits={-3}
          />
        </mesh>
      )}

      {/* Upgraded Explorer & Byte Companion */}
      <ExplorerCharacter
        positionRef={playerPosRef}
        rotationYRef={playerRotYRef}
        isMovingRef={isMovingRef}
        isCelebrating={isCelebrating}
        isInteracting={isInteracting}
      />
      <ByteCompanion
        playerPositionRef={playerPosRef}
        mood={byteMood}
        isCelebrating={isCelebrating}
        isInteracting={isInteracting}
        onClick={onByteClick}
      />

      {/* Crisp Subtle Interaction Tooltip above nearest station */}
      {nearestObj && !hasActiveModal && !isPaused && (
        <Html
          position={[nearestObj.position[0], 2.35, nearestObj.position[2]]}
          center
          distanceFactor={14.5}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTriggerInteract(nearestObj);
            }}
            className="flex items-center gap-2 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shadow-lg cursor-pointer"
            style={{
              background: 'rgba(43, 27, 16, 0.94)',
              color: '#F6E3C5',
              border: '1.5px solid #E8B458',
            }}
          >
            <span
              className="inline-flex items-center justify-center w-4 h-4 rounded text-[10px] font-extrabold"
              style={{ background: '#E8B458', color: '#2B1B10' }}
            >
              E
            </span>
            <span>{nearestObj.label}</span>
          </button>
        </Html>
      )}
    </>
  );
};

export const IsometricWorld: React.FC<IsometricWorldProps> = (props) => {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);

  return (
    <div className="tq-diorama-backdrop relative w-full h-full">
      {/* Subtle 16-bit retro pixel-art sage & olive atmospheric backdrop behind the 3D room */}
      <PixelBackdrop />

      {contextLost ? (
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#362011]">
          <div className="tq-panel rounded-2xl p-6 max-w-sm text-[#F6E3C5]">
            <p className="tq-display text-xl font-bold mb-2">3D Display Paused</p>
            <p className="text-sm opacity-85">
              WebGL graphics context was interrupted. Tap below to resume your workshop adventure.
            </p>
            <button
              type="button"
              onClick={() => setContextLost(false)}
              className="mt-4 px-5 py-2.5 rounded-lg tq-btn-amber font-semibold text-sm cursor-pointer"
            >
              Resume Workshop
            </button>
          </div>
        </div>
      ) : (
        <Canvas
          className="relative z-[2]"
          shadows={!isSoftwareGl}
          dpr={isSoftwareGl ? 1 : [1, 2]}
          camera={{ position: [12.8, 11.8, 12.8], fov: 31, near: 0.5, far: 80 }}
          gl={{
            alpha: true,
            antialias: !isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            const canvas = gl.domElement;
            canvas.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            canvas.addEventListener('webglcontextrestored', () => {
              setContextLost(false);
            });
          }}
        >
          <SceneController {...props} isSoftwareGl={isSoftwareGl} />
        </Canvas>
      )}
    </div>
  );
};
