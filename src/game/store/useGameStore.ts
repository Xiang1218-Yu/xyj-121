import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  GameState,
  Season,
  Weather,
  Direction,
  ToolType,
  TILE_SIZE,
  PLAYER_AGE_START,
  DAY_LENGTH,
  SEASON_LENGTH,
  YEARS_PER_GAME_YEAR,
  Item,
  Crop,
  Fish,
  Recipe,
} from '../../types/game';
import { ITEMS, CROP_DATA } from '../data/items';
import { FISHES } from '../data/fishes';
import { RECIPES } from '../data/recipes';
import { NPCS } from '../data/npcs';
import { generateMap } from '../data/mapGenerator';
import { eventBus, GameEvents } from '../engine/EventBus';

const SAVE_KEY = 'xiaodaosuiyue_save';

const createInitialState = (): GameState => {
  const itemsCopy: Record<string, Item> = {};
  Object.entries(ITEMS).forEach(([key, item]) => {
    itemsCopy[key] = { ...item };
  });

  return {
    screen: 'title',
    day: 1,
    season: 'spring',
    timeOfDay: 6,
    year: 1,
    weather: 'sunny',
    player: {
      x: 28,
      y: 27,
      direction: 'down',
      isMoving: false,
      walkFrame: 0,
      age: PLAYER_AGE_START,
      energy: 100,
      maxEnergy: 100,
      inventory: [
        { ...ITEMS.hoe },
        { ...ITEMS.watering_can },
        { ...ITEMS.fishing_rod },
        { ...ITEMS.turnip_seed, quantity: 5 },
        { ...ITEMS.potato_seed, quantity: 3 },
        { ...ITEMS.tomato_seed, quantity: 5 },
      ],
      selectedTool: 'hoe',
      selectedItemIndex: 0,
      hairColor: '#4A3728',
      shirtColor: '#42A5F5',
      pantsColor: '#5D4037',
      name: '玩家',
    },
    map: generateMap(),
    crops: [],
    npcs: JSON.parse(JSON.stringify(NPCS)),
    items: itemsCopy,
    fishes: { ...FISHES },
    recipes: { ...RECIPES },
    discoveredFish: [],
    learnedRecipes: Object.keys(RECIPES),
    currentDialogue: null,
    isFishing: false,
    fishingProgress: 0,
    fishingTarget: 0,
    fishingResult: null,
    isCooking: false,
    cookingRecipe: null,
    cookingProgress: 0,
    particles: [],
    lastSaveTime: Date.now(),
    lastPlayTime: Date.now(),
    settings: {
      musicVolume: 0.5,
      sfxVolume: 0.5,
      gameSpeed: 1,
      showGrid: false,
    },
    camera: {
      x: 28 * TILE_SIZE,
      y: 27 * TILE_SIZE,
      targetX: 28 * TILE_SIZE,
      targetY: 27 * TILE_SIZE,
    },
  };
};

interface GameActions {
  setScreen: (screen: GameState['screen']) => void;
  updateTime: (deltaTime: number) => void;
  advanceDay: () => void;
  setWeather: (weather: Weather) => void;
  movePlayer: (direction: Direction) => void;
  stopPlayer: () => void;
  setPlayerDirection: (direction: Direction) => void;
  setSelectedTool: (tool: ToolType) => void;
  setSelectedItemIndex: (index: number) => void;
  addItem: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string, quantity: number) => boolean;
  hasItem: (itemId: string, quantity: number) => boolean;
  tillSoil: (x: number, y: number) => void;
  plantCrop: (x: number, y: number, cropType: string) => void;
  waterCrop: (x: number, y: number) => void;
  harvestCrop: (x: number, y: number) => void;
  startFishing: () => void;
  updateFishing: (deltaTime: number) => void;
  reelInFish: () => void;
  cancelFishing: () => void;
  startCooking: (recipe: Recipe) => void;
  updateCooking: (deltaTime: number) => void;
  cancelCooking: () => void;
  talkToNPC: (npcId: string) => void;
  advanceDialogue: () => void;
  closeDialogue: () => void;
  updateNPCSchedules: () => void;
  addParticle: (particle: GameState['particles'][0]) => void;
  updateParticles: (deltaTime: number) => void;
  updateCamera: (deltaTime: number) => void;
  setSettings: (settings: Partial<GameState['settings']>) => void;
  setPlayerName: (name: string) => void;
  setPlayerAppearance: (hair: string, shirt: string, pants: string) => void;
  newGame: () => void;
  saveGame: () => void;
  loadGame: () => boolean;
  hasSave: () => boolean;
  deleteSave: () => void;
}

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      setScreen: (screen) => {
        set({ screen });
        eventBus.emit(GameEvents.SCREEN_CHANGED, screen);
      },

      updateTime: (deltaTime) => {
        const state = get();
        if (state.screen !== 'game' || state.isFishing || state.isCooking) return;

        const timeIncrement = (deltaTime / DAY_LENGTH) * 24 * state.settings.gameSpeed;
        let newTime = state.timeOfDay + timeIncrement;
        let newDay = state.day;
        let newSeason = state.season;
        let newYear = state.year;
        let newAge = state.player.age;

        if (newTime >= 24) {
          newTime -= 24;
          newDay++;

          if (newDay > SEASON_LENGTH) {
            newDay = 1;
            const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
            const currentIndex = seasons.indexOf(newSeason);
            const nextIndex = (currentIndex + 1) % 4;
            newSeason = seasons[nextIndex];
            eventBus.emit(GameEvents.SEASON_CHANGED, newSeason);

            if (nextIndex === 0) {
              newYear++;
              newAge += YEARS_PER_GAME_YEAR;
              eventBus.emit(GameEvents.AGE_CHANGED, newAge);
            }
          }

          eventBus.emit(GameEvents.DAY_CHANGED, newDay);

          const newCrops = state.crops.map((crop) => {
            if (crop.watered && crop.growthStage < crop.maxGrowthStage) {
              const newDaysWatered = crop.daysWatered + 1;
              let newGrowthStage = crop.growthStage;
              
              if (newDaysWatered >= Math.ceil(crop.daysToGrow / crop.maxGrowthStage)) {
                newGrowthStage = Math.min(crop.growthStage + 1, crop.maxGrowthStage);
              }
              
              return {
                ...crop,
                growthStage: newGrowthStage,
                watered: false,
                daysWatered: newGrowthStage > crop.growthStage ? 0 : newDaysWatered,
              };
            }
            return { ...crop, watered: false };
          }).filter((crop) => {
            if (crop.season !== newSeason && crop.growthStage < crop.maxGrowthStage) {
              return false;
            }
            return true;
          });

          const weatherChance = Math.random();
          let newWeather: Weather = 'sunny';
          if (weatherChance < 0.15) newWeather = 'rainy';
          else if (weatherChance < 0.25) newWeather = 'cloudy';
          else if (newSeason === 'winter' && weatherChance < 0.35) newWeather = 'snowy';

          set({
            day: newDay,
            season: newSeason,
            year: newYear,
            timeOfDay: newTime,
            weather: newWeather,
            crops: newCrops,
            player: {
              ...state.player,
              age: newAge,
              energy: state.player.maxEnergy,
            },
          });
        } else {
          set({ timeOfDay: newTime });
        }

        eventBus.emit(GameEvents.TIME_CHANGED, get().timeOfDay);
      },

      advanceDay: () => {
        const state = get();
        const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
        const currentIndex = seasons.indexOf(state.season);
        const nextIndex = (currentIndex + 1) % 4;
        const newSeason = seasons[nextIndex];
        const newYear = nextIndex === 0 ? state.year + 1 : state.year;
        const newAge = nextIndex === 0 ? state.player.age + YEARS_PER_GAME_YEAR : state.player.age;

        set({
          day: 1,
          season: newSeason,
          year: newYear,
          timeOfDay: 6,
          player: {
            ...state.player,
            age: newAge,
            energy: state.player.maxEnergy,
          },
        });

        eventBus.emit(GameEvents.DAY_CHANGED, 1);
        eventBus.emit(GameEvents.SEASON_CHANGED, newSeason);
        if (nextIndex === 0) {
          eventBus.emit(GameEvents.AGE_CHANGED, newAge);
        }
      },

      setWeather: (weather) => {
        set({ weather });
        eventBus.emit(GameEvents.WEATHER_CHANGED, weather);
      },

      movePlayer: (direction) => {
        const state = get();
        if (state.screen !== 'game' || state.isFishing || state.isCooking || state.currentDialogue) return;

        const speed = 0.1;
        let newX = state.player.x;
        let newY = state.player.y;

        switch (direction) {
          case 'up':
            newY -= speed;
            break;
          case 'down':
            newY += speed;
            break;
          case 'left':
            newX -= speed;
            break;
          case 'right':
            newX += speed;
            break;
        }

        const tileX = Math.floor(newX);
        const tileY = Math.floor(newY);

        if (
          tileX >= 0 &&
          tileX < state.map[0].length &&
          tileY >= 0 &&
          tileY < state.map.length &&
          state.map[tileY][tileX].walkable
        ) {
          const newWalkFrame = (state.player.walkFrame + 0.15) % 4;

          set({
            player: {
              ...state.player,
              x: newX,
              y: newY,
              direction,
              isMoving: true,
              walkFrame: newWalkFrame,
            },
            camera: {
              ...state.camera,
              targetX: newX * TILE_SIZE,
              targetY: newY * TILE_SIZE,
            },
          });

          eventBus.emit(GameEvents.PLAYER_MOVED, { x: newX, y: newY });
        }
      },

      stopPlayer: () => {
        const state = get();
        set({
          player: {
            ...state.player,
            isMoving: false,
            walkFrame: 0,
          },
        });
      },

      setPlayerDirection: (direction) => {
        const state = get();
        set({
          player: {
            ...state.player,
            direction,
          },
        });
      },

      setSelectedTool: (tool) => {
        const state = get();
        set({
          player: {
            ...state.player,
            selectedTool: tool,
          },
        });
      },

      setSelectedItemIndex: (index) => {
        const state = get();
        set({
          player: {
            ...state.player,
            selectedItemIndex: index,
          },
        });
      },

      addItem: (itemId, quantity) => {
        const state = get();
        const inventory = [...state.player.inventory];
        const existingItem = inventory.find((item) => item.id === itemId);

        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          const itemTemplate = state.items[itemId];
          if (itemTemplate) {
            inventory.push({ ...itemTemplate, quantity });
          }
        }

        set({
          player: {
            ...state.player,
            inventory,
          },
        });

        eventBus.emit(GameEvents.ITEM_ADDED, { itemId, quantity });
      },

      removeItem: (itemId, quantity) => {
        const state = get();
        const inventory = [...state.player.inventory];
        const itemIndex = inventory.findIndex((item) => item.id === itemId);

        if (itemIndex === -1) return false;
        if (inventory[itemIndex].quantity < quantity) return false;

        inventory[itemIndex].quantity -= quantity;
        if (inventory[itemIndex].quantity <= 0 && inventory[itemIndex].type !== 'tool') {
          inventory.splice(itemIndex, 1);
        }

        set({
          player: {
            ...state.player,
            inventory,
          },
        });

        eventBus.emit(GameEvents.ITEM_REMOVED, { itemId, quantity });
        return true;
      },

      hasItem: (itemId, quantity) => {
        const state = get();
        const item = state.player.inventory.find((i) => i.id === itemId);
        return item ? item.quantity >= quantity : false;
      },

      tillSoil: (x, y) => {
        const state = get();
        if (state.map[y]?.[x]?.type === 'grass' || state.map[y]?.[x]?.type === 'dirt') {
          const newMap = state.map.map((row) => [...row]);
          newMap[y][x] = { ...newMap[y][x], type: 'tilled' };
          set({ map: newMap });
        }
      },

      plantCrop: (x, y, cropType) => {
        const state = get();
        const seedId = `${cropType}_seed`;
        
        if (!state.hasItem(seedId, 1)) return;
        if (state.map[y]?.[x]?.type !== 'tilled') return;
        if (state.crops.some((c) => c.x === x && c.y === y)) return;

        const cropData = state.items[cropType];
        if (!cropData || cropData.season !== state.season) return;

        const cropInfo = CROP_DATA[cropType];
        if (!cropInfo) return;

        state.removeItem(seedId, 1);

        const newCrop: Crop = {
          x,
          y,
          type: cropType,
          growthStage: 0,
          maxGrowthStage: cropInfo.maxGrowthStage,
          watered: false,
          daysWatered: 0,
          daysToGrow: cropInfo.daysToGrow,
          season: state.season,
        };

        set({
          crops: [...state.crops, newCrop],
        });

        eventBus.emit(GameEvents.CROP_PLANTED, newCrop);
      },

      waterCrop: (x, y) => {
        const state = get();
        const crop = state.crops.find((c) => c.x === x && c.y === y);
        if (crop && !crop.watered) {
          const newCrops = state.crops.map((c) =>
            c.x === x && c.y === y ? { ...c, watered: true } : c
          );
          set({ crops: newCrops });
          eventBus.emit(GameEvents.CROP_WATERED, { x, y });
        }
      },

      harvestCrop: (x, y) => {
        const state = get();
        const cropIndex = state.crops.findIndex((c) => c.x === x && c.y === y);
        if (cropIndex === -1) return;

        const crop = state.crops[cropIndex];
        if (crop.growthStage < crop.maxGrowthStage) return;

        state.addItem(crop.type, 1);

        const cropInfo = CROP_DATA[crop.type];
        
        let newCrops = [...state.crops];
        
        if (cropInfo?.regrowDays) {
          newCrops[cropIndex] = {
            ...crop,
            growthStage: crop.maxGrowthStage - 2,
          };
        } else {
          newCrops.splice(cropIndex, 1);
          
          const newMap = state.map.map((row) => [...row]);
          newMap[y][x] = { ...newMap[y][x], type: 'dirt' };
          set({ map: newMap });
        }

        set({ crops: newCrops });
        eventBus.emit(GameEvents.CROP_HARVESTED, { crop, x, y });
      },

      startFishing: () => {
        const state = get();
        if (state.isFishing) return;

        const { x, y } = state.player;
        const directions = [
          { dx: 0, dy: -1 },
          { dx: 0, dy: 1 },
          { dx: -1, dy: 0 },
          { dx: 1, dy: 0 },
        ];

        let nearWater = false;
        for (const dir of directions) {
          const checkX = Math.floor(x) + dir.dx;
          const checkY = Math.floor(y) + dir.dy;
          if (state.map[checkY]?.[checkX]?.type === 'water') {
            nearWater = true;
            break;
          }
        }

        if (!nearWater) return;

        set({
          isFishing: true,
          fishingProgress: 0,
          fishingTarget: 0,
          fishingResult: null,
        });

        eventBus.emit(GameEvents.FISH_STARTED);
      },

      updateFishing: (deltaTime) => {
        const state = get();
        if (!state.isFishing) return;

        let newProgress = state.fishingProgress + deltaTime * state.settings.gameSpeed;
        let newTarget = state.fishingTarget;
        let newResult = state.fishingResult;

        if (newTarget === 0) {
          const availableFish: Fish[] = Object.values(state.fishes).filter((fish) => {
            if (!fish.seasons.includes(state.season)) return false;
            return fish.timesOfDay.some(
              ([start, end]) =>
                (start <= end && state.timeOfDay >= start && state.timeOfDay <= end) ||
                (start > end && (state.timeOfDay >= start || state.timeOfDay <= end))
            );
          });

          if (availableFish.length > 0) {
            const weights = availableFish.map((f) => {
              if (f.rarity === 'common') return 10;
              if (f.rarity === 'uncommon') return 4;
              return 1;
            });
            const totalWeight = weights.reduce((a, b) => a + b, 0);
            let random = Math.random() * totalWeight;
            let selectedFish = availableFish[0];
            
            for (let i = 0; i < availableFish.length; i++) {
              random -= weights[i];
              if (random <= 0) {
                selectedFish = availableFish[i];
                break;
              }
            }

            newTarget = selectedFish.minWaitTime + Math.random() * (selectedFish.maxWaitTime - selectedFish.minWaitTime);
            newResult = selectedFish;
          }
        }

        if (newProgress >= newTarget + 5) {
          set({
            isFishing: false,
            fishingProgress: 0,
            fishingTarget: 0,
            fishingResult: null,
          });
          eventBus.emit(GameEvents.FISH_ENDED, { success: false });
          return;
        }

        set({
          fishingProgress: newProgress,
          fishingTarget: newTarget,
          fishingResult: newResult,
        });
      },

      reelInFish: () => {
        const state = get();
        if (!state.isFishing || !state.fishingResult) return;

        const biteWindow = state.fishingResult.difficulty * 0.5 + 1;
        const timeSinceBite = state.fishingProgress - state.fishingTarget;

        if (timeSinceBite >= 0 && timeSinceBite <= biteWindow) {
          const fish = state.fishingResult;
          state.addItem(fish.id, 1);
          
          if (!state.discoveredFish.includes(fish.id)) {
            set({
              discoveredFish: [...state.discoveredFish, fish.id],
            });
          }

          eventBus.emit(GameEvents.FISH_CAUGHT, fish);
          eventBus.emit(GameEvents.FISH_ENDED, { success: true, fish });
        } else {
          eventBus.emit(GameEvents.FISH_ENDED, { success: false });
        }

        set({
          isFishing: false,
          fishingProgress: 0,
          fishingTarget: 0,
          fishingResult: null,
        });
      },

      cancelFishing: () => {
        set({
          isFishing: false,
          fishingProgress: 0,
          fishingTarget: 0,
          fishingResult: null,
        });
        eventBus.emit(GameEvents.FISH_ENDED, { success: false, cancelled: true });
      },

      startCooking: (recipe) => {
        const state = get();
        if (state.isCooking) return;

        for (const ingredient of recipe.ingredients) {
          if (!state.hasItem(ingredient.itemId, ingredient.quantity)) {
            return;
          }
        }

        for (const ingredient of recipe.ingredients) {
          state.removeItem(ingredient.itemId, ingredient.quantity);
        }

        set({
          isCooking: true,
          cookingRecipe: recipe,
          cookingProgress: 0,
        });

        eventBus.emit(GameEvents.COOKING_STARTED, recipe);
      },

      updateCooking: (deltaTime) => {
        const state = get();
        if (!state.isCooking || !state.cookingRecipe) return;

        const newProgress = state.cookingProgress + deltaTime * 0.5 * state.settings.gameSpeed;

        if (newProgress >= 3) {
          state.addItem(state.cookingRecipe.result.itemId, state.cookingRecipe.result.quantity);
          eventBus.emit(GameEvents.COOKING_COMPLETED, state.cookingRecipe);
          
          set({
            isCooking: false,
            cookingRecipe: null,
            cookingProgress: 0,
          });
        } else {
          set({ cookingProgress: newProgress });
        }
      },

      cancelCooking: () => {
        set({
          isCooking: false,
          cookingRecipe: null,
          cookingProgress: 0,
        });
      },

      talkToNPC: (npcId) => {
        const state = get();
        const npc = state.npcs.find((n) => n.id === npcId);
        if (!npc) return;

        const validDialogues = npc.dialogues.filter((d) => {
          if (!d.condition) return true;
          if (d.condition.minFriendship && npc.friendship < d.condition.minFriendship) return false;
          if (d.condition.season && d.condition.season !== state.season) return false;
          if (d.condition.timeOfDay) {
            const [start, end] = d.condition.timeOfDay;
            if (
              (start <= end && (state.timeOfDay < start || state.timeOfDay > end)) ||
              (start > end && state.timeOfDay < start && state.timeOfDay > end)
            ) {
              return false;
            }
          }
          return true;
        });

        if (validDialogues.length === 0) return;

        const dialogueIndex = npc.currentDialogueIndex % validDialogues.length;
        const dialogue = validDialogues[dialogueIndex];

        const newNpcs = state.npcs.map((n) =>
          n.id === npcId
            ? {
                ...n,
                friendship: Math.min(100, n.friendship + 2),
                currentDialogueIndex: (n.currentDialogueIndex + 1) % validDialogues.length,
              }
            : n
        );

        set({
          npcs: newNpcs,
          currentDialogue: { npc, text: dialogue.text },
        });

        eventBus.emit(GameEvents.DIALOGUE_STARTED, { npc, text: dialogue.text });
        eventBus.emit(GameEvents.NPC_INTERACTED, npc);
      },

      advanceDialogue: () => {
        set({ currentDialogue: null });
        eventBus.emit(GameEvents.DIALOGUE_ENDED);
      },

      closeDialogue: () => {
        set({ currentDialogue: null });
        eventBus.emit(GameEvents.DIALOGUE_ENDED);
      },

      updateNPCSchedules: () => {
        const state = get();
        const time = state.timeOfDay;

        const newNpcs = state.npcs.map((npc) => {
          let targetSchedule = npc.schedule[0];
          for (let i = npc.schedule.length - 1; i >= 0; i--) {
            if (time >= npc.schedule[i].time) {
              targetSchedule = npc.schedule[i];
              break;
            }
          }

          const dx = targetSchedule.x - npc.x;
          const dy = targetSchedule.y - npc.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 0.1) {
            const moveSpeed = 0.02;
            const moveX = (dx / dist) * moveSpeed;
            const moveY = (dy / dist) * moveSpeed;

            let direction: Direction = npc.direction;
            if (Math.abs(dx) > Math.abs(dy)) {
              direction = dx > 0 ? 'right' : 'left';
            } else {
              direction = dy > 0 ? 'down' : 'up';
            }

            return {
              ...npc,
              x: npc.x + moveX,
              y: npc.y + moveY,
              direction,
            };
          }

          return npc;
        });

        set({ npcs: newNpcs });
      },

      addParticle: (particle) => {
        const state = get();
        set({
          particles: [...state.particles, particle],
        });
      },

      updateParticles: (deltaTime) => {
        const state = get();
        const newParticles = state.particles
          .map((p) => ({
            ...p,
            x: p.x + p.vx * deltaTime * 60,
            y: p.y + p.vy * deltaTime * 60,
            life: p.life - deltaTime,
          }))
          .filter((p) => p.life > 0);

        if (state.weather === 'rainy' && Math.random() < 0.5) {
          for (let i = 0; i < 3; i++) {
            newParticles.push({
              x: state.camera.x + Math.random() * 400 - 50,
              y: state.camera.y - 50,
              vx: -1,
              vy: 15,
              life: 2,
              maxLife: 2,
              type: 'rain',
              color: '#90CAF9',
              size: 2,
            });
          }
        }

        if (state.weather === 'snowy' && Math.random() < 0.3) {
          for (let i = 0; i < 2; i++) {
            newParticles.push({
              x: state.camera.x + Math.random() * 400 - 50,
              y: state.camera.y - 50,
              vx: Math.random() * 2 - 1,
              vy: 2 + Math.random() * 2,
              life: 4,
              maxLife: 4,
              type: 'snow',
              color: '#FFFFFF',
              size: 3,
            });
          }
        }

        if (state.season === 'autumn' && Math.random() < 0.1) {
          newParticles.push({
            x: state.camera.x + Math.random() * 400,
            y: state.camera.y - 50,
            vx: Math.random() * 2 - 1,
            vy: 1 + Math.random(),
            life: 6,
            maxLife: 6,
            type: 'leaf',
            color: ['#FF8A65', '#FFB74D', '#A1887F'][Math.floor(Math.random() * 3)],
            size: 3,
          });
        }

        set({ particles: newParticles });
      },

      updateCamera: (deltaTime) => {
        const state = get();
        const lerpFactor = 5 * deltaTime;
        const newX = state.camera.x + (state.camera.targetX - state.camera.x) * lerpFactor;
        const newY = state.camera.y + (state.camera.targetY - state.camera.y) * lerpFactor;

        set({
          camera: {
            ...state.camera,
            x: newX,
            y: newY,
          },
        });
      },

      setSettings: (settings) => {
        const state = get();
        set({
          settings: {
            ...state.settings,
            ...settings,
          },
        });
      },

      setPlayerName: (name) => {
        const state = get();
        set({
          player: {
            ...state.player,
            name,
          },
        });
      },

      setPlayerAppearance: (hair, shirt, pants) => {
        const state = get();
        set({
          player: {
            ...state.player,
            hairColor: hair,
            shirtColor: shirt,
            pantsColor: pants,
          },
        });
      },

      newGame: () => {
        const newState = createInitialState();
        set({
          ...newState,
          screen: 'game',
        });
      },

      saveGame: () => {
        set({ lastSaveTime: Date.now(), lastPlayTime: Date.now() });
        eventBus.emit(GameEvents.GAME_SAVED);
      },

      loadGame: () => {
        const saved = localStorage.getItem(SAVE_KEY);
        if (!saved) return false;

        try {
          const parsed = JSON.parse(saved);
          const savedState = parsed.state || parsed;
          
          if (!savedState || !savedState.player) return false;
          
          const offlineTime = (Date.now() - (savedState.lastPlayTime || Date.now())) / 1000;
          const offlineDays = Math.floor(offlineTime / 86400);
          
          if (offlineDays > 0) {
            const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
            let currentSeasonIndex = seasons.indexOf(savedState.season);
            let currentDay = savedState.day + offlineDays;
            let currentYear = savedState.year;
            let currentAge = savedState.player.age;
            
            while (currentDay > SEASON_LENGTH) {
              currentDay -= SEASON_LENGTH;
              currentSeasonIndex = (currentSeasonIndex + 1) % 4;
              if (currentSeasonIndex === 0) {
                currentYear++;
                currentAge += YEARS_PER_GAME_YEAR;
              }
            }
            
            savedState.day = currentDay;
            savedState.season = seasons[currentSeasonIndex];
            savedState.year = currentYear;
            savedState.player.age = currentAge;
            
            if (savedState.crops) {
              savedState.crops = savedState.crops.map((crop: Crop) => {
                if (crop.watered) {
                  const newGrowth = Math.min(
                    crop.growthStage + Math.floor(offlineDays / 2),
                    crop.maxGrowthStage
                  );
                  return { ...crop, growthStage: newGrowth, watered: false };
                }
                return crop;
              }).filter((crop: Crop) => crop.season === savedState.season);
            }
          }
          
          const currentState = get();
          set({
            ...currentState,
            ...savedState,
            items: currentState.items,
            fishes: currentState.fishes,
            recipes: currentState.recipes,
            map: savedState.map || currentState.map,
            player: {
              ...currentState.player,
              ...savedState.player,
            },
            camera: {
              x: savedState.player.x * TILE_SIZE,
              y: savedState.player.y * TILE_SIZE,
              targetX: savedState.player.x * TILE_SIZE,
              targetY: savedState.player.y * TILE_SIZE,
            },
            lastPlayTime: Date.now(),
            screen: 'game',
            particles: [],
            currentDialogue: null,
            isFishing: false,
            isCooking: false,
          });
          
          eventBus.emit(GameEvents.GAME_LOADED);
          return true;
        } catch (e) {
          console.error('Failed to load save:', e);
          return false;
        }
      },

      hasSave: () => {
        try {
          const data = localStorage.getItem(SAVE_KEY);
          if (!data) return false;
          const parsed = JSON.parse(data);
          return !!(parsed && parsed.state);
        } catch {
          return false;
        }
      },

      deleteSave: () => {
        localStorage.removeItem(SAVE_KEY);
      },
    }),
    {
      name: SAVE_KEY,
      version: 1,
      partialize: (state) => ({
        day: state.day,
        season: state.season,
        timeOfDay: state.timeOfDay,
        year: state.year,
        weather: state.weather,
        player: state.player,
        map: state.map,
        crops: state.crops,
        npcs: state.npcs,
        discoveredFish: state.discoveredFish,
        learnedRecipes: state.learnedRecipes,
        lastPlayTime: state.lastPlayTime,
        settings: state.settings,
      }),
      merge: (persistedState, currentState) => {
        if (!persistedState || typeof persistedState !== 'object') {
          return currentState;
        }
        const persisted = persistedState as Partial<GameState>;
        return {
          ...currentState,
          ...persisted,
          items: currentState.items,
          fishes: currentState.fishes,
          recipes: currentState.recipes,
          map: persisted.map || currentState.map,
          player: {
            ...currentState.player,
            ...(persisted.player || {}),
            inventory: persisted.player?.inventory || currentState.player.inventory,
          },
          camera: {
            x: persisted.player?.x ? persisted.player.x * TILE_SIZE : currentState.camera.x,
            y: persisted.player?.y ? persisted.player.y * TILE_SIZE : currentState.camera.y,
            targetX: persisted.player?.x ? persisted.player.x * TILE_SIZE : currentState.camera.targetX,
            targetY: persisted.player?.y ? persisted.player.y * TILE_SIZE : currentState.camera.targetY,
          },
          particles: [],
          currentDialogue: null,
          isFishing: false,
          fishingProgress: 0,
          fishingTarget: 0,
          fishingResult: null,
          isCooking: false,
          cookingRecipe: null,
          cookingProgress: 0,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.lastPlayTime = Date.now();
          if (!state.map || state.map.length === 0) {
            state.map = generateMap();
          }
        }
      },
    }
  )
);
