import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { InteractableObject, LevelId, LEVELS } from './state/gameTypes';
import { useGameStore } from './state/useGameStore';
import { IsometricWorld, JoystickVector } from './scene/IsometricWorld';
import { getLevelInteractables } from './scene/levels/roomConfig';
import { GameHUD } from './ui/GameHUD';
import { PauseMenu, StartOverlay, VictoryOverlay } from './ui/GameOverlays';
import { WireConnectionPuzzle } from './puzzles/WireConnectionPuzzle';
import { DeviceMatchPuzzle } from './puzzles/DeviceMatchPuzzle';
import { NetworkMazePuzzle } from './puzzles/NetworkMazePuzzle';
import { AITrainingPuzzle } from './puzzles/AITrainingPuzzle';
import { FileSortPuzzle } from './puzzles/FileSortPuzzle';
import { DataDetectivePuzzle } from './puzzles/DataDetectivePuzzle';
import { PasswordBuilderPuzzle } from './puzzles/PasswordBuilderPuzzle';
import { PhishingSpotterPuzzle } from './puzzles/PhishingSpotterPuzzle';
import { FirewallShieldPuzzle } from './puzzles/FirewallShieldPuzzle';

export interface TechQuestGameProps {
  /** Optional callback for closing the game when embedded inside a portfolio window */
  onClose?: () => void;
  /** Start directly in paused state if desired */
  initialPaused?: boolean;
  /** Optional custom LocalStorage key */
  storageKey?: string;
  /** Optional wrapper classes */
  className?: string;
}

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    window.innerWidth < 900
  );
}

export const TechQuestGame: React.FC<TechQuestGameProps> = ({
  onClose,
  initialPaused = false,
  storageKey,
  className = '',
}) => {
  const store = useGameStore(storageKey);
  const { state, activePuzzle, setActivePuzzle, sayByte } = store;

  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(initialPaused);
  const [showVictory, setShowVictory] = useState(false);
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() => detectTouchDevice());
  const [nearestObj, setNearestObj] = useState<InteractableObject | null>(null);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [interactingUntil, setInteractingUntil] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  const joystickRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const interactSignalRef = useRef(0);

  const triggerInteraction = useCallback((durationMs = 900) => {
    setInteractingUntil(Date.now() + durationMs);
  }, []);

  // Sync celebration animation timer cleanly
  useEffect(() => {
    const remaining = store.celebratingUntil - Date.now();
    if (remaining <= 0) {
      setIsCelebrating(false);
      return;
    }
    setIsCelebrating(true);
    const t = window.setTimeout(() => setIsCelebrating(false), remaining);
    return () => window.clearTimeout(t);
  }, [store.celebratingUntil]);

  // Sync interaction tinkering animation timer cleanly
  useEffect(() => {
    const remaining = interactingUntil - Date.now();
    if (remaining <= 0) {
      setIsInteracting(false);
      return;
    }
    setIsInteracting(true);
    const t = window.setTimeout(() => setIsInteracting(false), remaining);
    return () => window.clearTimeout(t);
  }, [interactingUntil]);

  // Update touch controls visibility gracefully on viewport resize
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 900) {
        setShowTouchControls(true);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Scoped Escape key handler (closes puzzle or toggles pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Escape' && hasStarted) {
        if (activePuzzle) {
          setActivePuzzle(null);
        } else if (showVictory) {
          setShowVictory(false);
        } else {
          setIsPaused((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePuzzle, hasStarted, setActivePuzzle, showVictory]);

  const interactables = useMemo(() => getLevelInteractables(state), [state]);

  const giveContextualByteHint = useCallback(() => {
    soundEngine.interact();
    const lvl = state.currentLevel;
    const p = state.progress;
    const keyId = LEVELS[lvl].keyId;
    const hasKey = state.collectedKeys.includes(keyId);

    if (lvl === 1) {
      if (!p.l1FoundCable) {
        sayByte("Check the wooden crates in the front-left corner — there's a glowing Blue Ethernet Cable tucked inside!", 'curious');
      } else if (!p.l1WiresConnected) {
        sayByte("Head to the Switch & Router Bench along the back wall to link all 4 computers and the Router!", 'happy');
      } else if (!hasKey) {
        sayByte("Grab the floating golden Network Key over the woven center rug!", 'excited');
      } else {
        sayByte("The arched door on the back-right wall is unlocked! Walk over to enter Level 2: Network Maze.", 'excited');
      }
    } else if (lvl === 2) {
      if (!p.l2DeviceMatchDone) {
        sayByte("Visit the Device Lab Bench at the back table to calibrate what each network machine does.", 'curious');
      } else if (!p.l2PacketRouted) {
        sayByte("Head to the Packet Routing Console on the left to guide the glowing data packet across the middle path!", 'happy');
      } else if (!hasKey) {
        sayByte("Pick up the glowing golden Data Key in the center of the room!", 'excited');
      } else {
        sayByte("Head through the open arched door on the back-right wall to enter the AI Training Lab!", 'excited');
      }
    } else if (lvl === 3) {
      if (!p.l3AiTrained) {
        sayByte("Tap the little lab robot pedestal in the middle of the room to train it on cat and dog pictures!", 'curious');
      } else if (!hasKey) {
        sayByte("The AI Key has appeared! Pick it up to unlock the Data Detective Room.", 'excited');
      } else {
        sayByte("Walk through the unlocked arched door on the back-right wall to visit Level 4!", 'excited');
      }
    } else if (lvl === 4) {
      if (!p.l4FilesSorted) {
        sayByte("Visit the Media Filing Desk on the left to sort photos, videos, audio, and documents.", 'curious');
      } else if (!p.l4DetectiveDone) {
        sayByte("Check the Archive Search Console at the back desk to locate Blueprint #402 and unlock the cipher!", 'happy');
      } else if (!hasKey) {
        sayByte("Grab the golden Database Key right here in the room!", 'excited');
      } else {
        sayByte("One final room left! Walk through the open door to reach the Cyber Security Mission!", 'excited');
      }
    } else if (lvl === 5) {
      if (!p.l5PasswordDone) {
        sayByte("Start at the Password Vault on the left desk to choose a strong password!", 'alert');
      } else if (!p.l5PhishingDone) {
        sayByte("Check the middle Inbox Terminal to catch the sneaky phishing email.", 'alert');
      } else if (!p.l5ShieldsDone) {
        sayByte("Visit the right Firewall Console to place all 3 Security Shields!", 'happy');
      } else if (!hasKey) {
        sayByte("Collect the final Security Key floating in the room!", 'excited');
      } else if (state.collectedKeys.length < 5) {
        sayByte("Open the Pause menu to revisit any earlier room where you missed a key — we need all 5!", 'curious');
      } else {
        sayByte("All 5 keys are ready! Walk to the Central System Door on the back-right wall to restore the Digital World!", 'excited');
      }
    }
  }, [sayByte, state]);

  const handleTriggerInteract = useCallback(
    (obj: InteractableObject) => {
      if (obj.kind === 'info') {
        soundEngine.interact();
        triggerInteraction(950);
        sayByte(obj.hint, 'curious');
        return;
      }

      if (obj.kind === 'pickup' && obj.id === 'l1-crate-cable') {
        triggerInteraction(900);
        store.collectHiddenCable();
        return;
      }

      if (obj.kind === 'puzzle' && obj.puzzleType) {
        soundEngine.interact();
        triggerInteraction(850);
        setActivePuzzle(obj.puzzleType);
        return;
      }

      if (obj.kind === 'key') {
        triggerInteraction(800);
        store.collectLevelKey(state.currentLevel);
        return;
      }

      if (obj.kind === 'door') {
        triggerInteraction(850);
        if (obj.locked) {
          soundEngine.gentleError();
          sayByte(obj.hint, 'curious');
          return;
        }
        if (state.currentLevel < 5) {
          store.enterLevel((state.currentLevel + 1) as LevelId);
        } else {
          store.restoreCentralSystem();
          setShowVictory(true);
        }
      }
    },
    [sayByte, setActivePuzzle, state.currentLevel, store, triggerInteraction]
  );

  const handleMobileInteract = useCallback(() => {
    interactSignalRef.current += 1;
  }, []);

  const hasActiveModal = !hasStarted || Boolean(activePuzzle) || showVictory;

  return (
    <div
      className={`tq-root tq-diorama-backdrop relative w-full h-full overflow-hidden select-none ${className}`}
    >
      {/* Interactive 3D Isometric World */}
      <IsometricWorld
        state={state}
        interactables={interactables}
        byteMood={store.byteMood}
        isCelebrating={isCelebrating}
        isInteracting={isInteracting}
        isPaused={isPaused}
        hasActiveModal={hasActiveModal}
        joystickRef={joystickRef}
        onNearestChange={setNearestObj}
        onTriggerInteract={handleTriggerInteract}
        onByteClick={giveContextualByteHint}
        interactSignalRef={interactSignalRef}
      />

      {/* Responsive Desktop & Mobile HUD */}
      {hasStarted && (
        <GameHUD
          state={state}
          byteMessage={store.byteMessage}
          byteMood={store.byteMood}
          nearestObj={nearestObj}
          showTouchControls={showTouchControls}
          joystickRef={joystickRef}
          toastText={store.toastText}
          onToggleSound={store.toggleSound}
          onOpenPause={() => {
            soundEngine.click();
            setIsPaused(true);
          }}
          onCloseApp={onClose}
          onInteractPress={handleMobileInteract}
        />
      )}

      {/* Interactive Puzzle Modals */}
      {activePuzzle === 'wire-connect' && (
        <WireConnectionPuzzle
          hasFoundCable={state.progress.l1FoundCable}
          alreadySolved={state.progress.l1WiresConnected}
          onSolve={store.completeWireConnect}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {activePuzzle === 'device-match' && (
        <DeviceMatchPuzzle
          alreadySolved={state.progress.l2DeviceMatchDone}
          onSolve={store.completeDeviceMatch}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {activePuzzle === 'network-maze' && (
        <NetworkMazePuzzle
          alreadySolved={state.progress.l2PacketRouted}
          onSolve={store.completePacketRoute}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {activePuzzle === 'ai-training' && (
        <AITrainingPuzzle
          alreadySolved={state.progress.l3AiTrained}
          onSolve={store.completeAiTraining}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {activePuzzle === 'file-sort' && (
        <FileSortPuzzle
          alreadySolved={state.progress.l4FilesSorted}
          onSolve={store.completeFileSort}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {activePuzzle === 'data-detective' && (
        <DataDetectivePuzzle
          alreadySolved={state.progress.l4DetectiveDone}
          onSolve={store.completeDataDetective}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {activePuzzle === 'password-builder' && (
        <PasswordBuilderPuzzle
          alreadySolved={state.progress.l5PasswordDone}
          onSolve={store.completePasswordBuilder}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {activePuzzle === 'phishing-spotter' && (
        <PhishingSpotterPuzzle
          alreadySolved={state.progress.l5PhishingDone}
          onSolve={store.completePhishingSpotter}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {activePuzzle === 'firewall-shields' && (
        <FirewallShieldPuzzle
          alreadySolved={state.progress.l5ShieldsDone}
          onSolve={store.completeFirewallShields}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {/* Start Overlay */}
      {!hasStarted && (
        <StartOverlay
          state={state}
          onStart={() => {
            soundEngine.interact();
            setHasStarted(true);
            setIsPaused(false);
          }}
        />
      )}

      {/* Pause Menu */}
      {hasStarted && isPaused && (
        <PauseMenu
          state={state}
          showTouchControls={showTouchControls}
          onToggleTouchControls={() => {
            soundEngine.click();
            setShowTouchControls((v) => !v);
          }}
          onResume={() => {
            soundEngine.click();
            setIsPaused(false);
          }}
          onSelectLevel={(lvl) => store.enterLevel(lvl)}
          onRestartLevel={store.restartCurrentLevel}
          onResetGame={store.resetEntireGame}
          onCloseApp={onClose}
        />
      )}

      {/* Grand Central System Restoration Overlay */}
      {showVictory && (
        <VictoryOverlay
          state={state}
          onContinueExploring={() => setShowVictory(false)}
          onPlayAgain={() => {
            store.resetEntireGame();
            setShowVictory(false);
          }}
        />
      )}
    </div>
  );
};

export default TechQuestGame;
