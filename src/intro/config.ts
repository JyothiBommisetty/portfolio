export interface ModelSpec {
  url: string;
  w?: number;
  h?: number;
  stretch?: [number, number, number];
  pos: [number, number, number];
  rotY?: number;
  wood?: boolean;
  drop?: string[];
  dropMat?: string;
  hide?: string[];
}

export const PORTFOLIO_URL = ''; // Opt-in: set to a URL to render a live iframe inside CRT screen
export const USE_LIVE_IFRAME = false; // Default: false (uses public/portfolio-screenshot.png)
export const SCREENSHOT_PATH = `${import.meta.env.BASE_URL}portfolio-screenshot.png`;
export const SESSION_STORAGE_KEY = 'intro_seen_v2';

export const COLORS = {
  ivory: 0xF5F0E6,
  walnut: 0x8B6849,
  olive: 0x899078,
  cream: 0xD6C5A5,
  charcoal: 0x30332E,
  copper: 0xA66F45,
  green: 0x4F7A3A,
};

// Aspect ratio of the computer screen (1024 x 534 ~= 1.9176 : 1)
export const SCREEN_ASPECT_RATIO = 1024 / 534;

// CRT Screen target coordinates and dimensions in 3D scene units
// h matches the exact aspect ratio of the computer screen so it fits completely without letterboxing
export const SCR = {
  w: 1.2,
  h: 1.2 / (1024 / 534), // ~0.6258
  y: 1.84,
  z: 0.36,
};

// Reference screenshot native resolution
export const STAGE_W = 1024;
export const STAGE_H = 534;

// GLB model assets mapping located in /public/models/
export const MODELS: Record<string, ModelSpec> = {
  table: {
    url: `${import.meta.env.BASE_URL}models/table.glb`,
    stretch: [7, 0.8, 2.0],
    pos: [0, 0, 0.2],
    wood: true,
    hide: ['desk'],
  },
  radio: {
    url: `${import.meta.env.BASE_URL}models/carvaan_music_player.glb`,
    w: 1.9,
    pos: [2.0, 0.8, -0.55],
    hide: ['radio'],
  },
  plant: {
    url: `${import.meta.env.BASE_URL}models/rhyzome_plant.glb`,
    h: 2.5,
    pos: [-1.75, 0.8, -0.5],
    hide: ['plant'],
  },
  pothos: {
    url: `${import.meta.env.BASE_URL}models/free_pothos_potted_plant_-_money_plant.glb`,
    h: 0.8,
    pos: [-2.6, 0.8, -0.15],
  },
  books: {
    url: `${import.meta.env.BASE_URL}models/several_folders.glb`,
    h: 0.7,
    pos: [-1.95, 0.8, 0.35],
    rotY: 0.15,
    hide: ['books'],
  },
  lamp: {
    url: `${import.meta.env.BASE_URL}models/tomons_desk_lamp.glb`,
    h: 0.7,
    pos: [0.98, 0.8, -0.45],
    drop: ['Backdrop', 'LightPanels'],
  },
  clock: {
    url: `${import.meta.env.BASE_URL}models/alarm_clock.glb`,
    w: 0.3,
    pos: [1.95, 0.8, 0.8],
    dropMat: 'ground',
  },
  chair: {
    url: `${import.meta.env.BASE_URL}models/cover_chair.glb`,
    h: 1.1,
    pos: [0, -0.2, 1.9],
    rotY: Math.PI,
    hide: ['chair'],
  },
};
