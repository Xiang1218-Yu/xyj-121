export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'sunny' | 'rainy' | 'snowy' | 'cloudy';
export type Direction = 'up' | 'down' | 'left' | 'right';
export type TileType = 'grass' | 'water' | 'sand' | 'dirt' | 'tilled' | 'path' | 'house' | 'flower' | 'tree' | 'rock';
export type GameScreen = 'title' | 'game' | 'inventory' | 'settings';
export type ToolType = 'hoe' | 'watering_can' | 'fishing_rod' | 'none';

export interface Tile {
  type: TileType;
  walkable: boolean;
  decoration?: string;
}

export interface Crop {
  x: number;
  y: number;
  type: string;
  growthStage: number;
  maxGrowthStage: number;
  watered: boolean;
  daysWatered: number;
  daysToGrow: number;
  season: Season;
}

export interface Item {
  id: string;
  name: string;
  type: 'seed' | 'crop' | 'fish' | 'food' | 'tool' | 'material';
  quantity: number;
  description: string;
  icon: string;
  season?: Season;
}

export interface NPCScheduleEntry {
  time: number;
  x: number;
  y: number;
  action: string;
}

export interface Dialogue {
  text: string;
  condition?: {
    minFriendship?: number;
    season?: Season;
    timeOfDay?: [number, number];
  };
}

export interface NPC {
  id: string;
  name: string;
  x: number;
  y: number;
  direction: Direction;
  schedule: NPCScheduleEntry[];
  friendship: number;
  dialogues: Dialogue[];
  currentDialogueIndex: number;
  spriteColor: string;
}

export interface Fish {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'uncommon' | 'rare';
  seasons: Season[];
  timesOfDay: [number, number][];
  locations: string[];
  minWaitTime: number;
  maxWaitTime: number;
  difficulty: number;
  icon: string;
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: { itemId: string; quantity: number }[];
  result: { itemId: string; quantity: number };
  description: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  type: 'rain' | 'snow' | 'leaf' | 'dust';
  color: string;
  size: number;
}

export interface PlayerState {
  x: number;
  y: number;
  direction: Direction;
  isMoving: boolean;
  walkFrame: number;
  age: number;
  energy: number;
  maxEnergy: number;
  inventory: Item[];
  selectedTool: ToolType;
  selectedItemIndex: number;
  hairColor: string;
  shirtColor: string;
  pantsColor: string;
  name: string;
}

export interface GameState {
  screen: GameScreen;
  day: number;
  season: Season;
  timeOfDay: number;
  year: number;
  weather: Weather;
  player: PlayerState;
  map: Tile[][];
  crops: Crop[];
  npcs: NPC[];
  items: Record<string, Item>;
  fishes: Record<string, Fish>;
  recipes: Record<string, Recipe>;
  discoveredFish: string[];
  learnedRecipes: string[];
  currentDialogue: { npc: NPC; text: string } | null;
  isFishing: boolean;
  fishingProgress: number;
  fishingTarget: number;
  fishingResult: Fish | null;
  isCooking: boolean;
  cookingRecipe: Recipe | null;
  cookingProgress: number;
  particles: Particle[];
  lastSaveTime: number;
  lastPlayTime: number;
  settings: {
    musicVolume: number;
    sfxVolume: number;
    gameSpeed: number;
    showGrid: boolean;
  };
  camera: {
    x: number;
    y: number;
    targetX: number;
    targetY: number;
  };
}

export const TILE_SIZE = 16;
export const MAP_WIDTH = 60;
export const MAP_HEIGHT = 50;
export const SCALE = 3;
export const DISPLAYED_TILES_X = 20;
export const DISPLAYED_TILES_Y = 15;
export const DAY_LENGTH = 120;
export const SEASON_LENGTH = 30;
export const PLAYER_SPEED = 2;
export const PLAYER_AGE_START = 20;
export const YEARS_PER_GAME_YEAR = 4;
