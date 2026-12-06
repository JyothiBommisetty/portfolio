import { InteractableObject, LevelId, PersistedGameState } from '../../state/gameTypes';
import { isLevelPuzzleComplete } from '../../state/useGameStore';

export interface BoxObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface RoomTheme {
  wallColor: string;
  trimColor: string;
  rugColor: string;
  rugBorder: string;
  bgColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  darkFloor?: boolean;
}

export const ROOM_THEMES: Record<LevelId, RoomTheme> = {
  1: {
    wallColor: '#768049',
    trimColor: '#8B562B',
    rugColor: '#485B28',
    rugBorder: '#D49A42',
    bgColor: '#A7AE8B',
    ambientIntensity: 0.78,
    sunColor: '#FFE0A8',
    sunIntensity: 1.65,
  },
  2: {
    wallColor: '#576E5D',
    trimColor: '#7A4E27',
    rugColor: '#2F4D46',
    rugBorder: '#D6A14B',
    bgColor: '#A7AE8B',
    ambientIntensity: 0.72,
    sunColor: '#FFE5BD',
    sunIntensity: 1.5,
  },
  3: {
    wallColor: '#6D7A50',
    trimColor: '#8F5A2B',
    rugColor: '#5B4E2C',
    rugBorder: '#E5A946',
    bgColor: '#A7AE8B',
    ambientIntensity: 0.76,
    sunColor: '#FFE8BF',
    sunIntensity: 1.6,
  },
  4: {
    wallColor: '#7A6C48',
    trimColor: '#6E4220',
    rugColor: '#5A3A24',
    rugBorder: '#D99E44',
    bgColor: '#A7AE8B',
    ambientIntensity: 0.72,
    sunColor: '#FFD9A3',
    sunIntensity: 1.5,
  },
  5: {
    wallColor: '#36463D',
    trimColor: '#52341D',
    rugColor: '#233630',
    rugBorder: '#6BA975',
    bgColor: '#A7AE8B',
    ambientIntensity: 0.58,
    sunColor: '#B8E5C5',
    sunIntensity: 1.2,
    darkFloor: true,
  },
};

export function getRoomObstacles(level: LevelId): BoxObstacle[] {
  const shared: BoxObstacle[] = [
    // Back-left bookshelf
    { minX: -5.1, maxX: -3.2, minZ: -5.1, maxZ: -3.6 },
  ];
  switch (level) {
    case 1:
      return [
        ...shared,
        { minX: -4.6, maxX: -2.6, minZ: -2.4, maxZ: -0.6 }, // PC 1 desk
        { minX: -4.6, maxX: -2.6, minZ: 0.7, maxZ: 2.5 }, // PC 2 desk
        { minX: -2.2, maxX: -0.1, minZ: -4.3, maxZ: -2.6 }, // Switch/Router workshop bench
        { minX: 2.3, maxX: 4.3, minZ: -1.9, maxZ: -0.1 }, // PC 3 desk
        { minX: 2.3, maxX: 4.3, minZ: 1.1, maxZ: 2.9 }, // PC 4 desk
        { minX: -4.5, maxX: -2.8, minZ: 3.3, maxZ: 4.5 }, // Wooden crates + hidden cable
        { minX: 3.1, maxX: 4.4, minZ: 3.4, maxZ: 4.4 }, // Workshop storage cabinet
      ];
    case 2:
      return [
        ...shared,
        { minX: -4.2, maxX: -2.4, minZ: -2.3, maxZ: -0.7 },
        { minX: -1.8, maxX: 0.2, minZ: -4.3, maxZ: -2.6 },
        { minX: -4.3, maxX: -2.5, minZ: 1.5, maxZ: 3.2 },
        { minX: 2.3, maxX: 4.2, minZ: -1.6, maxZ: 0.2 },
      ];
    case 3:
      return [
        ...shared,
        { minX: -1.0, maxX: 1.0, minZ: -1.3, maxZ: 0.7 },
        { minX: -4.2, maxX: -2.4, minZ: -2.2, maxZ: -0.6 },
        { minX: 2.2, maxX: 4.0, minZ: -1.6, maxZ: 0.2 },
      ];
    case 4:
      return [
        ...shared,
        { minX: -4.2, maxX: -2.4, minZ: -2.2, maxZ: -0.6 },
        { minX: -1.7, maxX: 0.2, minZ: -4.3, maxZ: -2.6 },
        { minX: 2.4, maxX: 4.2, minZ: -1.2, maxZ: 0.6 },
      ];
    case 5:
      return [
        ...shared,
        { minX: -4.2, maxX: -2.4, minZ: -2.2, maxZ: -0.6 },
        { minX: -1.7, maxX: 0.2, minZ: -4.3, maxZ: -2.6 },
        { minX: 2.3, maxX: 4.1, minZ: -1.4, maxZ: 0.4 },
      ];
  }
}

export function getLevelInteractables(state: PersistedGameState): InteractableObject[] {
  const lvl = state.currentLevel;
  const p = state.progress;
  const puzzleDone = isLevelPuzzleComplete(lvl, p);
  const keyId = (['network', 'data', 'ai', 'database', 'security'] as const)[lvl - 1];
  const hasKey = state.collectedKeys.includes(keyId);
  const items: InteractableObject[] = [];

  if (lvl === 1) {
    if (!p.l1FoundCable) {
      items.push({
        id: 'l1-crate-cable',
        label: 'Inspect Crate · Hidden Cable',
        hint: 'Pick up spare Blue Ethernet Cable',
        position: [-3.65, 0, 3.85],
        radius: 1.9,
        kind: 'pickup',
      });
    }
    items.push({
      id: 'l1-wire-bench',
      label: p.l1WiresConnected ? 'View Network Switch & Router' : 'Connect Switch & Router',
      hint: p.l1WiresConnected ? 'All 4 PCs and Router connected' : 'Wire all 4 computers to Switch & Router',
      position: [-1.1, 0, -3.45],
      radius: 2.15,
      kind: 'puzzle',
      puzzleType: 'wire-connect',
      completed: p.l1WiresConnected,
    });
    items.push({
      id: 'l1-pc-west',
      label: 'Inspect Vintage Workstation',
      hint: p.l1WiresConnected
        ? 'PC 1 & PC 2 are online and humming softly!'
        : 'These CRT computers need Ethernet cables plugged into the Switch.',
      position: [-3.3, 0, -1.45],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'wire-connect',
      completed: p.l1WiresConnected,
    });
    items.push({
      id: 'l1-pc-east',
      label: 'Inspect East CRT Desk',
      hint: p.l1WiresConnected
        ? 'PC 3 & PC 4 show green signal lights!'
        : 'Open the Switch workbench to connect PC 3 & PC 4.',
      position: [3.1, 0, -0.95],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'wire-connect',
      completed: p.l1WiresConnected,
    });
    items.push({
      id: 'l1-cabinet',
      label: 'Check Workshop Cabinet',
      hint: p.l1FoundCable
        ? 'Workshop ledger: "All spare parts accounted for! Great organizing!"'
        : 'Workshop note inside the drawer: "Left the spare blue Router uplink cable on the wooden crates in the left corner!"',
      position: [3.65, 0, 3.8],
      radius: 1.75,
      kind: 'info',
    });
  } else if (lvl === 2) {
    items.push({
      id: 'l2-device-bench',
      label: 'Device Lab Bench',
      hint: p.l2DeviceMatchDone ? 'Devices calibrated' : 'Match network devices to their roles',
      position: [-0.8, 0, -3.45],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'device-match',
      completed: p.l2DeviceMatchDone,
    });
    items.push({
      id: 'l2-maze-console',
      label: 'Packet Routing Console',
      hint: p.l2PacketRouted ? 'Packet route active' : 'Guide the glowing data packet across the maze',
      position: [-3.3, 0, 2.3],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'network-maze',
      completed: p.l2PacketRouted,
    });
  } else if (lvl === 3) {
    items.push({
      id: 'l3-ai-pedestal',
      label: 'AI Robot Training Station',
      hint: p.l3AiTrained ? 'Robot trained to 100%' : 'Teach the lab robot to recognize cats & dogs',
      position: [0, 0, -0.35],
      radius: 2.1,
      kind: 'puzzle',
      puzzleType: 'ai-training',
      completed: p.l3AiTrained,
    });
  } else if (lvl === 4) {
    items.push({
      id: 'l4-sort-desk',
      label: 'Media Filing Desk',
      hint: p.l4FilesSorted ? 'All folders organized' : 'Sort photos, videos, audio & documents',
      position: [-3.2, 0, -1.4],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'file-sort',
      completed: p.l4FilesSorted,
    });
    items.push({
      id: 'l4-archive-console',
      label: 'Archive Search Console',
      hint: p.l4DetectiveDone ? 'Blueprint #402 unlocked' : 'Search records & unlock sequence cipher',
      position: [-0.75, 0, -3.45],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'data-detective',
      completed: p.l4DetectiveDone,
    });
  } else if (lvl === 5) {
    items.push({
      id: 'l5-password-console',
      label: 'Password Vault',
      hint: p.l5PasswordDone ? 'Strong password active' : 'Create a strong password',
      position: [-3.2, 0, -1.4],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'password-builder',
      completed: p.l5PasswordDone,
    });
    items.push({
      id: 'l5-phishing-console',
      label: 'Inbox Security Terminal',
      hint: p.l5PhishingDone ? 'Phishing blocked' : 'Inspect messages & spot the phishing trap',
      position: [-0.75, 0, -3.45],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'phishing-spotter',
      completed: p.l5PhishingDone,
    });
    items.push({
      id: 'l5-firewall-console',
      label: 'Firewall Shield Console',
      hint: p.l5ShieldsDone ? 'All 3 shields online' : 'Place security shields on the network',
      position: [3.1, 0, -0.5],
      radius: 2.05,
      kind: 'puzzle',
      puzzleType: 'firewall-shields',
      completed: p.l5ShieldsDone,
    });
  }

  // Collectible Key appears on the cozy center rug once room puzzles are complete
  if (puzzleDone && !hasKey) {
    items.push({
      id: `key-${lvl}`,
      label: `Collect Golden Key`,
      hint: `Pick up the golden key!`,
      position: [0.35, 0, 1.35],
      radius: 1.7,
      kind: 'key',
    });
  }

  // Arched Door mounted cleanly on the unobstructed Back-Right Wall!
  items.push({
    id: `door-${lvl}`,
    label: lvl === 5 ? 'Central System Door' : `Door to Level ${lvl + 1}`,
    hint:
      lvl === 5
        ? state.collectedKeys.length >= 5
          ? 'Open Central System & Restore Digital World!'
          : `Requires all 5 Keys (${state.collectedKeys.length}/5)`
        : hasKey
          ? `Enter Level ${lvl + 1}`
          : 'Collect this room’s Key to unlock',
    position: [3.15, 0, -4.5],
    radius: 2.1,
    kind: 'door',
    locked: lvl === 5 ? state.collectedKeys.length < 5 : !hasKey,
  });

  return items;
}
