export type LevelId = 1 | 2 | 3 | 4 | 5;

export type KeyId = 'network' | 'data' | 'ai' | 'database' | 'security';

export type PuzzleType =
  | 'wire-connect'
  | 'device-match'
  | 'network-maze'
  | 'ai-training'
  | 'file-sort'
  | 'data-detective'
  | 'password-builder'
  | 'phishing-spotter'
  | 'firewall-shields';

export type ByteMood = 'happy' | 'curious' | 'excited' | 'alert';

export interface InventoryItem {
  id: string;
  name: string;
  icon: 'cable' | 'chip' | 'badge' | 'folder' | 'shield' | 'key';
  description: string;
  color: string;
}

export interface LevelMeta {
  id: LevelId;
  title: string;
  shortTitle: string;
  keyId: KeyId;
  keyName: string;
  missionSummary: string;
  introMessage: string;
  accentColor: string;
}

export interface LevelProgressState {
  // Level 1
  l1FoundCable: boolean;
  l1WiresConnected: boolean;
  // Level 2
  l2DeviceMatchDone: boolean;
  l2PacketRouted: boolean;
  // Level 3
  l3AiTrained: boolean;
  // Level 4
  l4FilesSorted: boolean;
  l4DetectiveDone: boolean;
  // Level 5
  l5PasswordDone: boolean;
  l5PhishingDone: boolean;
  l5ShieldsDone: boolean;
}

export interface PersistedGameState {
  currentLevel: LevelId;
  highestUnlockedLevel: LevelId;
  xp: number;
  score: number;
  completedLevels: LevelId[];
  collectedKeys: KeyId[];
  inventory: InventoryItem[];
  progress: LevelProgressState;
  finalRestored: boolean;
  soundEnabled: boolean;
}

export interface InteractableObject {
  id: string;
  label: string;
  hint: string;
  position: [number, number, number];
  radius: number;
  kind: 'puzzle' | 'pickup' | 'key' | 'door' | 'byte' | 'info';
  puzzleType?: PuzzleType;
  completed?: boolean;
  locked?: boolean;
}

export const LEVELS: Record<LevelId, LevelMeta> = {
  1: {
    id: 1,
    title: 'Level 1 : Connection Room',
    shortTitle: 'Connection Room',
    keyId: 'network',
    keyName: 'Network Key',
    missionSummary: 'Find the hidden Ethernet cable, then connect all 4 computers to the Switch and Router.',
    introMessage: "The network is offline! Check the wooden crates for a spare cable, then visit the Switch table to connect the room.",
    accentColor: '#38BDF8',
  },
  2: {
    id: 2,
    title: 'Level 2 : Network Maze',
    shortTitle: 'Network Maze',
    keyId: 'data',
    keyName: 'Data Key',
    missionSummary: 'Match each network device to its job, then guide the glowing data packet safely across the maze.',
    introMessage: "Welcome to the Network Control Room! Visit the Device Bench first, then route a glowing data packet across the floor switches.",
    accentColor: '#60A5FA',
  },
  3: {
    id: 3,
    title: 'Level 3 : AI Training Lab',
    shortTitle: 'AI Training Lab',
    keyId: 'ai',
    keyName: 'AI Key',
    missionSummary: 'Sort cat and dog training cards, train the lab robot, and add missing examples until it recognizes every pet.',
    introMessage: "Our little lab robot forgot what cats and dogs look like! Walk to the AI Training Station and teach it with clear examples.",
    accentColor: '#F59E0B',
  },
  4: {
    id: 4,
    title: 'Level 4 : Data Detective Room',
    shortTitle: 'Data Detective Room',
    keyId: 'database',
    keyName: 'Database Key',
    missionSummary: 'Sort mixed media files into folders, then search the archive records and unlock the cipher sequence.',
    introMessage: "The archive database is all jumbled up! Organize the files at the Filing Desk, then search the Archive Console for Blueprint #402.",
    accentColor: '#D97706',
  },
  5: {
    id: 5,
    title: 'Level 5 : Cyber Security Mission',
    shortTitle: 'Cyber Security Mission',
    keyId: 'security',
    keyName: 'Security Key',
    missionSummary: 'Build a strong password, spot the phishing message, and place 3 security shields to restore the Central System.',
    introMessage: "Alert! Warning lights are flashing! Secure the Password Vault, inspect the Inbox Terminal, and deploy Firewall Shields to save the digital world!",
    accentColor: '#52E07A',
  },
};

export const KEY_ORDER: { id: KeyId; name: string; level: LevelId }[] = [
  { id: 'network', name: 'Network Key', level: 1 },
  { id: 'data', name: 'Data Key', level: 2 },
  { id: 'ai', name: 'AI Key', level: 3 },
  { id: 'database', name: 'Database Key', level: 4 },
  { id: 'security', name: 'Security Key', level: 5 },
];

export const INITIAL_PROGRESS: LevelProgressState = {
  l1FoundCable: false,
  l1WiresConnected: false,
  l2DeviceMatchDone: false,
  l2PacketRouted: false,
  l3AiTrained: false,
  l4FilesSorted: false,
  l4DetectiveDone: false,
  l5PasswordDone: false,
  l5PhishingDone: false,
  l5ShieldsDone: false,
};

export const INITIAL_PERSISTED_STATE: PersistedGameState = {
  currentLevel: 1,
  highestUnlockedLevel: 1,
  xp: 0,
  score: 0,
  completedLevels: [],
  collectedKeys: [],
  inventory: [],
  progress: { ...INITIAL_PROGRESS },
  finalRestored: false,
  soundEnabled: true,
};
