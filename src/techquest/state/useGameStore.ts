import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  ByteMood,
  INITIAL_PERSISTED_STATE,
  INITIAL_PROGRESS,
  InventoryItem,
  KeyId,
  LEVELS,
  LevelId,
  PersistedGameState,
  PuzzleType,
} from './gameTypes';

const DEFAULT_STORAGE_KEY = 'techquest_lost_digital_world_v1';

function loadSavedState(storageKey: string): PersistedGameState {
  if (typeof window === 'undefined') return INITIAL_PERSISTED_STATE;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return INITIAL_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedGameState>;
    return {
      ...INITIAL_PERSISTED_STATE,
      ...parsed,
      progress: {
        ...INITIAL_PROGRESS,
        ...(parsed.progress ?? {}),
      },
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      collectedKeys: Array.isArray(parsed.collectedKeys) ? parsed.collectedKeys : [],
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
    };
  } catch {
    return INITIAL_PERSISTED_STATE;
  }
}

export function isLevelPuzzleComplete(level: LevelId, p: PersistedGameState['progress']): boolean {
  switch (level) {
    case 1:
      return p.l1FoundCable && p.l1WiresConnected;
    case 2:
      return p.l2DeviceMatchDone && p.l2PacketRouted;
    case 3:
      return p.l3AiTrained;
    case 4:
      return p.l4FilesSorted && p.l4DetectiveDone;
    case 5:
      return p.l5PasswordDone && p.l5PhishingDone && p.l5ShieldsDone;
  }
}

export function useGameStore(storageKey = DEFAULT_STORAGE_KEY) {
  const [state, setState] = useState<PersistedGameState>(() => loadSavedState(storageKey));
  const [activePuzzle, setActivePuzzle] = useState<PuzzleType | null>(null);
  const [byteMessage, setByteMessage] = useState<string>(() => LEVELS[loadSavedState(storageKey).currentLevel].introMessage);
  const [byteMood, setByteMood] = useState<ByteMood>('happy');
  const [celebratingUntil, setCelebratingUntil] = useState<number>(0);
  const [toastText, setToastText] = useState<string | null>(null);

  useEffect(() => {
    soundEngine.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in sandboxed iframes
    }
  }, [state, storageKey]);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const t = window.setTimeout(() => setToastText(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastText]);

  const triggerCelebration = useCallback((ms = 2400) => {
    setCelebratingUntil(Date.now() + ms);
  }, []);

  const sayByte = useCallback((msg: string, mood: ByteMood = 'happy') => {
    setByteMessage(msg);
    setByteMood(mood);
  }, []);

  const addInventoryItem = useCallback((item: InventoryItem) => {
    setState((prev) => {
      if (prev.inventory.some((i) => i.id === item.id)) return prev;
      return { ...prev, inventory: [...prev.inventory, item] };
    });
  }, []);

  const awardXp = useCallback((xpGain: number, scoreGain = xpGain * 2) => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + xpGain,
      score: prev.score + scoreGain,
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.setEnabled(next);
      if (next) soundEngine.click();
      return { ...prev, soundEnabled: next };
    });
  }, []);

  // Sub-objective completions
  const collectHiddenCable = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l1FoundCable) return prev;
      const hasCable = prev.inventory.some((i) => i.id === 'ethernet-cable');
      return {
        ...prev,
        xp: prev.xp + 40,
        score: prev.score + 80,
        inventory: hasCable
          ? prev.inventory
          : [
              ...prev.inventory,
              {
                id: 'ethernet-cable',
                name: 'Blue Ethernet Cable',
                icon: 'cable',
                description: 'A spare uplink cable found near the wooden crates.',
                color: '#38BDF8',
              },
            ],
        progress: { ...prev.progress, l1FoundCable: true },
      };
    });
    soundEngine.pickup();
    triggerCelebration(1400);
    showToast('Found Blue Ethernet Cable! (+40 XP)');
    sayByte("Nice find! Now head to the Switch & Router table to wire all 4 computers and plug in the Router uplink.", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const completeWireConnect = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l1WiresConnected) return prev;
      return {
        ...prev,
        xp: prev.xp + 120,
        score: prev.score + 250,
        progress: { ...prev.progress, l1WiresConnected: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(2400);
    showToast('Network Restored! Network Key appeared (+120 XP)');
    sayByte("All 4 computers are talking through the Switch and Router! Grab the glowing Network Key to unlock the door!", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const completeDeviceMatch = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l2DeviceMatchDone) return prev;
      const hasChip = prev.inventory.some((i) => i.id === 'switch-module');
      return {
        ...prev,
        xp: prev.xp + 80,
        score: prev.score + 160,
        inventory: hasChip
          ? prev.inventory
          : [
              ...prev.inventory,
              {
                id: 'switch-module',
                name: 'Routing Chip',
                icon: 'chip',
                description: 'Calibrates the floor switches in the Network Maze.',
                color: '#60A5FA',
              },
            ],
        progress: { ...prev.progress, l2DeviceMatchDone: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(1600);
    showToast('Devices Matched! (+80 XP)');
    sayByte("Great work! Now walk over to the Signal Control Terminal to guide the glowing data packet to the destination computer.", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const completePacketRoute = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l2PacketRouted) return prev;
      return {
        ...prev,
        xp: prev.xp + 130,
        score: prev.score + 260,
        progress: { ...prev.progress, l2PacketRouted: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(2400);
    showToast('Data Packet Delivered! Data Key appeared (+130 XP)');
    sayByte("The data packet arrived safely across the right path! Collect the Data Key to unlock the AI Training Lab!", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const completeAiTraining = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l3AiTrained) return prev;
      const hasBadge = prev.inventory.some((i) => i.id === 'ai-lens');
      return {
        ...prev,
        xp: prev.xp + 160,
        score: prev.score + 320,
        inventory: hasBadge
          ? prev.inventory
          : [
              ...prev.inventory,
              {
                id: 'ai-lens',
                name: 'Vision Core',
                icon: 'badge',
                description: 'Trained pattern recognition module from the AI Lab.',
                color: '#F59E0B',
              },
            ],
        progress: { ...prev.progress, l3AiTrained: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(2500);
    showToast('Lab Robot Trained to 100%! AI Key appeared (+160 XP)');
    sayByte("Look how happy the little lab robot is! Adding better training examples helped it learn. Pick up the AI Key!", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const completeFileSort = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l4FilesSorted) return prev;
      const hasFolder = prev.inventory.some((i) => i.id === 'archive-index');
      return {
        ...prev,
        xp: prev.xp + 90,
        score: prev.score + 180,
        inventory: hasFolder
          ? prev.inventory
          : [
              ...prev.inventory,
              {
                id: 'archive-index',
                name: 'Archive Index',
                icon: 'folder',
                description: 'Clean directory map for searching lab records.',
                color: '#D97706',
              },
            ],
        progress: { ...prev.progress, l4FilesSorted: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(1600);
    showToast('Files Organized! (+90 XP)');
    sayByte("Every photo, video, audio clip, and document is neatly filed! Next, check the Archive Search Console for Blueprint #402.", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const completeDataDetective = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l4DetectiveDone) return prev;
      return {
        ...prev,
        xp: prev.xp + 140,
        score: prev.score + 280,
        progress: { ...prev.progress, l4DetectiveDone: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(2400);
    showToast('Archive Unlocked! Database Key appeared (+140 XP)');
    sayByte("Blueprint #402 found and the sequence lock opened! Grab the glowing Database Key to head to the final room!", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const completePasswordBuilder = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l5PasswordDone) return prev;
      return {
        ...prev,
        xp: prev.xp + 80,
        score: prev.score + 160,
        progress: { ...prev.progress, l5PasswordDone: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(1400);
    showToast('Vault Password Secured! (+80 XP)');
    sayByte("Strong password locked in! Check the Inbox Terminal next to catch the sneaky phishing email.", 'happy');
  }, [sayByte, showToast, triggerCelebration]);

  const completePhishingSpotter = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l5PhishingDone) return prev;
      return {
        ...prev,
        xp: prev.xp + 90,
        score: prev.score + 180,
        progress: { ...prev.progress, l5PhishingDone: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(1400);
    showToast('Phishing Message Blocked! (+90 XP)');
    sayByte("Sharp eye! Now visit the Firewall Shield Console to place the 3 security shields and protect the network.", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const completeFirewallShields = useCallback(() => {
    setState((prev) => {
      if (prev.progress.l5ShieldsDone) return prev;
      const hasShield = prev.inventory.some((i) => i.id === 'shield-core');
      return {
        ...prev,
        xp: prev.xp + 160,
        score: prev.score + 350,
        inventory: hasShield
          ? prev.inventory
          : [
              ...prev.inventory,
              {
                id: 'shield-core',
                name: 'Security Shield Core',
                icon: 'shield',
                description: 'Protects every gateway in the Lost Digital World.',
                color: '#52E07A',
              },
            ],
        progress: { ...prev.progress, l5ShieldsDone: true },
      };
    });
    setActivePuzzle(null);
    soundEngine.puzzleSolved();
    triggerCelebration(2600);
    showToast('All Shields Active! Security Key appeared (+160 XP)');
    sayByte("All warning lights turned green! Collect the final Security Key and open the Central System Door!", 'excited');
  }, [sayByte, showToast, triggerCelebration]);

  const collectLevelKey = useCallback(
    (levelId: LevelId) => {
      const meta = LEVELS[levelId];
      setState((prev) => {
        if (prev.collectedKeys.includes(meta.keyId)) return prev;
        const nextUnlocked = Math.min(5, Math.max(prev.highestUnlockedLevel, levelId + 1)) as LevelId;
        const nextCompleted = prev.completedLevels.includes(levelId)
          ? prev.completedLevels
          : [...prev.completedLevels, levelId];
        return {
          ...prev,
          xp: prev.xp + 100,
          score: prev.score + 200,
          collectedKeys: [...prev.collectedKeys, meta.keyId],
          completedLevels: nextCompleted,
          highestUnlockedLevel: nextUnlocked,
        };
      });
      soundEngine.keyCollect();
      triggerCelebration(2600);
      showToast(`Collected ${meta.keyName}! (+100 XP)`);
      if (levelId < 5) {
        sayByte(
          `You got the ${meta.keyName}! The arched door is unlocked — walk up to it to enter Level ${levelId + 1}!`,
          'excited'
        );
      } else {
        sayByte(
          "You collected all 5 Keys! Walk to the Central System Door to restore the entire Digital World!",
          'excited'
        );
      }
    },
    [sayByte, showToast, triggerCelebration]
  );

  const enterLevel = useCallback(
    (levelId: LevelId) => {
      soundEngine.doorOpen();
      setActivePuzzle(null);
      setState((prev) => ({ ...prev, currentLevel: levelId }));
      sayByte(LEVELS[levelId].introMessage, levelId === 5 ? 'alert' : 'happy');
    },
    [sayByte]
  );

  const restoreCentralSystem = useCallback(() => {
    setState((prev) => ({
      ...prev,
      finalRestored: true,
      xp: prev.finalRestored ? prev.xp : prev.xp + 250,
      score: prev.finalRestored ? prev.score : prev.score + 500,
    }));
    soundEngine.grandVictory();
    triggerCelebration(6000);
    sayByte("We did it! The Central System is shining again and the whole Digital World is restored!", 'excited');
  }, [sayByte, triggerCelebration]);

  const restartCurrentLevel = useCallback(() => {
    setActivePuzzle(null);
    setState((prev) => {
      const lvl = prev.currentLevel;
      const keyId: KeyId = LEVELS[lvl].keyId;
      const nextProgress = { ...prev.progress };
      if (lvl === 1) {
        nextProgress.l1FoundCable = false;
        nextProgress.l1WiresConnected = false;
      } else if (lvl === 2) {
        nextProgress.l2DeviceMatchDone = false;
        nextProgress.l2PacketRouted = false;
      } else if (lvl === 3) {
        nextProgress.l3AiTrained = false;
      } else if (lvl === 4) {
        nextProgress.l4FilesSorted = false;
        nextProgress.l4DetectiveDone = false;
      } else if (lvl === 5) {
        nextProgress.l5PasswordDone = false;
        nextProgress.l5PhishingDone = false;
        nextProgress.l5ShieldsDone = false;
      }
      return {
        ...prev,
        collectedKeys: prev.collectedKeys.filter((k) => k !== keyId),
        finalRestored: lvl === 5 ? false : prev.finalRestored,
        progress: nextProgress,
      };
    });
    soundEngine.click();
    sayByte(LEVELS[state.currentLevel].introMessage, 'curious');
    showToast(`Restarted ${LEVELS[state.currentLevel].shortTitle}`);
  }, [sayByte, showToast, state.currentLevel]);

  const resetEntireGame = useCallback(() => {
    setActivePuzzle(null);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    setState({ ...INITIAL_PERSISTED_STATE, progress: { ...INITIAL_PROGRESS } });
    soundEngine.click();
    sayByte(LEVELS[1].introMessage, 'happy');
    showToast('Game progress reset to Level 1');
  }, [sayByte, showToast, storageKey]);

  return {
    state,
    activePuzzle,
    setActivePuzzle,
    byteMessage,
    byteMood,
    sayByte,
    celebratingUntil,
    triggerCelebration,
    toastText,
    showToast,
    toggleSound,
    addInventoryItem,
    awardXp,
    collectHiddenCable,
    completeWireConnect,
    completeDeviceMatch,
    completePacketRoute,
    completeAiTraining,
    completeFileSort,
    completeDataDetective,
    completePasswordBuilder,
    completePhishingSpotter,
    completeFirewallShields,
    collectLevelKey,
    enterLevel,
    restoreCentralSystem,
    restartCurrentLevel,
    resetEntireGame,
  };
}
