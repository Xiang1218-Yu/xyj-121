import { useGameStore } from '../store/useGameStore';
import { TileRenderer } from '../render/TileRenderer';
import { SpriteRenderer } from '../render/SpriteRenderer';
import { LightingSystem } from '../render/LightingSystem';
import { audioManager } from '../audio/AudioManager';
import { eventBus, GameEvents } from './EventBus';
import { TILE_SIZE, SCALE, Direction, Season } from '../../types/game';
import { distance } from '../../utils/math';

export class GameLoop {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animationFrameId: number | null = null;
  private lastTime: number = 0;
  private isRunning: boolean = false;
  
  private tileRenderer: TileRenderer;
  private spriteRenderer: SpriteRenderer;
  private lightingSystem: LightingSystem | null = null;
  
  private keys: Set<string> = new Set();
  private lastFootstepTime: number = 0;
  private lastBirdTime: number = 0;
  private lastRainTime: number = 0;
  private lastBiteSound: number = 0;
  private saveTimer: number = 0;

  constructor() {
    this.tileRenderer = new TileRenderer();
    this.spriteRenderer = new SpriteRenderer();
    
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleClick = this.handleClick.bind(this);
  }

  init(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    
    this.lightingSystem = new LightingSystem(canvas.width, canvas.height);
    
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    canvas.addEventListener('click', this.handleClick);
    
    audioManager.init();
    audioManager.setMusicVolume(useGameStore.getState().settings.musicVolume);
    audioManager.setSfxVolume(useGameStore.getState().settings.sfxVolume);
    
    eventBus.on(GameEvents.SEASON_CHANGED, (season) => {
      const s = season as Season;
      this.tileRenderer.setSeason(s);
      this.spriteRenderer.setSeason(s);
      audioManager.setSeason(s);
    });
    
    eventBus.on(GameEvents.TIME_CHANGED, (time) => {
      audioManager.updateMusic(time as number);
    });
    
    eventBus.on(GameEvents.PLAYER_MOVED, () => {
      const now = Date.now();
      if (now - this.lastFootstepTime > 250) {
        audioManager.playFootstep();
        this.lastFootstepTime = now;
      }
    });
    
    eventBus.on(GameEvents.CROP_WATERED, () => {
      audioManager.playWater();
    });
    
    eventBus.on(GameEvents.CROP_PLANTED, () => {
      audioManager.playPlant();
    });
    
    eventBus.on(GameEvents.CROP_HARVESTED, () => {
      audioManager.playHarvest();
    });
    
    eventBus.on(GameEvents.FISH_CAUGHT, () => {
      audioManager.playFishCatch();
    });
    
    eventBus.on(GameEvents.DIALOGUE_STARTED, () => {
      audioManager.playDialogue();
    });
    
    eventBus.on(GameEvents.COOKING_STARTED, () => {
      audioManager.playCooking();
    });
    
    eventBus.on(GameEvents.COOKING_COMPLETED, () => {
      audioManager.playCookingDone();
    });
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    
    const state = useGameStore.getState();
    this.tileRenderer.setSeason(state.season);
    this.spriteRenderer.setSeason(state.season);
    audioManager.startMusic(state.season, state.timeOfDay);
    
    this.loop();
  }

  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    audioManager.stopMusic();
  }

  resize(width: number, height: number) {
    if (this.canvas) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.lightingSystem?.resize(width, height);
    }
  }

  private loop() {
    if (!this.isRunning || !this.ctx || !this.canvas) return;
    
    const currentTime = performance.now();
    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;
    
    this.update(deltaTime);
    this.render();
    
    this.animationFrameId = requestAnimationFrame(() => this.loop());
  }

  private update(deltaTime: number) {
    const state = useGameStore.getState();
    
    if (state.screen !== 'game') return;
    
    state.updateTime(deltaTime);
    state.updateCamera(deltaTime);
    state.updateParticles(deltaTime);
    state.updateNPCSchedules();
    
    if (state.isFishing) {
      state.updateFishing(deltaTime);
      
      if (state.fishingResult && state.fishingProgress >= state.fishingTarget) {
        const now = Date.now();
        if (now - this.lastBiteSound > 1000) {
          audioManager.playFishBite();
          this.lastBiteSound = now;
        }
      }
    }
    
    if (state.isCooking) {
      state.updateCooking(deltaTime);
    }
    
    if (!state.currentDialogue && !state.isFishing && !state.isCooking) {
      let moved = false;
      
      if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) {
        state.movePlayer('up');
        moved = true;
      }
      if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) {
        state.movePlayer('down');
        moved = true;
      }
      if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) {
        state.movePlayer('left');
        moved = true;
      }
      if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) {
        state.movePlayer('right');
        moved = true;
      }
      
      if (!moved && state.player.isMoving) {
        state.stopPlayer();
      }
    }
    
    if (state.weather === 'sunny' && state.timeOfDay >= 6 && state.timeOfDay <= 18) {
      const now = Date.now();
      if (now - this.lastBirdTime > 5000 + Math.random() * 5000) {
        audioManager.playBird();
        this.lastBirdTime = now;
      }
    }
    
    if (state.weather === 'rainy') {
      const now = Date.now();
      if (now - this.lastRainTime > 300) {
        audioManager.playRain();
        this.lastRainTime = now;
      }
    }
    
    this.saveTimer += deltaTime;
    if (this.saveTimer >= 5) {
      state.saveGame();
      this.saveTimer = 0;
    }
  }

  private render() {
    if (!this.ctx || !this.canvas || !this.lightingSystem) return;
    
    const state = useGameStore.getState();
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    ctx.fillStyle = '#1a237e';
    ctx.fillRect(0, 0, width, height);
    
    ctx.save();
    
    const tileSize = TILE_SIZE * SCALE;
    const offsetX = width / 2 - (state.camera.x % tileSize);
    const offsetY = height / 2 - (state.camera.y % tileSize);
    
    ctx.translate(offsetX, offsetY);
    
    this.tileRenderer.render(
      ctx,
      state.map,
      state.camera.x,
      state.camera.y,
      width,
      height,
      SCALE,
      state.settings.showGrid
    );
    
    state.crops.forEach((crop) => {
      this.spriteRenderer.drawCrop(
        ctx,
        crop,
        state.camera.x,
        state.camera.y,
        width,
        height,
        SCALE
      );
    });
    
    state.npcs.forEach((npc) => {
      this.spriteRenderer.drawNPC(
        ctx,
        npc,
        state.camera.x,
        state.camera.y,
        width,
        height,
        SCALE
      );
    });
    
    this.spriteRenderer.drawPlayer(
      ctx,
      state.player,
      state.camera.x,
      state.camera.y,
      width,
      height,
      SCALE
    );
    
    state.particles.forEach((particle) => {
      const screenX = (particle.x - state.camera.x) * SCALE + width / 2;
      const screenY = (particle.y - state.camera.y) * SCALE + height / 2;
      
      const alpha = Math.min(1, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = alpha;
      
      if (particle.type === 'rain') {
        ctx.fillRect(screenX, screenY, particle.size, particle.size * 3);
      } else if (particle.type === 'snow') {
        ctx.beginPath();
        ctx.arc(screenX, screenY, particle.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (particle.type === 'leaf') {
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(Date.now() / 500 + particle.x);
        ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.6);
        ctx.restore();
      } else {
        ctx.fillRect(screenX, screenY, particle.size, particle.size);
      }
      
      ctx.globalAlpha = 1;
    });
    
    ctx.restore();
    
    this.lightingSystem.applyToContext(ctx, state.timeOfDay, state.weather, state.season);
    
    this.spriteRenderer.drawFishingIndicator(
      ctx,
      state.isFishing,
      state.fishingProgress,
      state.fishingTarget,
      state.fishingResult,
      state.camera.x,
      state.camera.y,
      width,
      height,
      SCALE
    );
    
    this.spriteRenderer.drawCookingIndicator(
      ctx,
      state.isCooking,
      state.cookingProgress,
      state.cookingRecipe,
      width,
      height,
      SCALE
    );
  }

  private handleKeyDown(e: KeyboardEvent) {
    this.keys.add(e.code);
    audioManager.resume();
    
    const state = useGameStore.getState();
    
    if (e.code === 'Space') {
      e.preventDefault();
      
      if (state.isFishing) {
        state.reelInFish();
      } else if (state.currentDialogue) {
        state.advanceDialogue();
      } else if (state.isCooking) {
        return;
      } else {
        this.performAction();
      }
    }
    
    if (e.code === 'Escape') {
      if (state.isFishing) {
        state.cancelFishing();
      } else if (state.isCooking) {
        state.cancelCooking();
      } else if (state.currentDialogue) {
        state.closeDialogue();
      } else if (state.screen === 'inventory') {
        state.setScreen('game');
      } else if (state.screen === 'settings') {
        state.setScreen('game');
      } else {
        state.setScreen('settings');
      }
    }
    
    if (e.code === 'KeyE' && state.screen === 'game' && !state.isFishing && !state.isCooking && !state.currentDialogue) {
      state.setScreen('inventory');
    }
    
    if (e.code.startsWith('Digit') && !state.isFishing && !state.isCooking && !state.currentDialogue) {
      const index = parseInt(e.code.replace('Digit', '')) - 1;
      if (index >= 0 && index < state.player.inventory.length) {
        state.setSelectedItemIndex(index);
        const item = state.player.inventory[index];
        if (item.type === 'tool') {
          state.setSelectedTool(item.id === 'hoe' ? 'hoe' : item.id === 'watering_can' ? 'watering_can' : item.id === 'fishing_rod' ? 'fishing_rod' : 'none');
        }
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys.delete(e.code);
  }

  private handleClick(e: MouseEvent) {
    if (!this.canvas) return;
    audioManager.resume();
    
    const state = useGameStore.getState();
    if (state.screen !== 'game' || state.isFishing || state.isCooking || state.currentDialogue) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    const worldX = state.camera.x + (clickX - width / 2) / SCALE;
    const worldY = state.camera.y + (clickY - height / 2) / SCALE;
    
    const tileX = Math.floor(worldX / TILE_SIZE);
    const tileY = Math.floor(worldY / TILE_SIZE);
    
    const playerTileX = Math.floor(state.player.x);
    const playerTileY = Math.floor(state.player.y);
    
    const dist = distance(tileX, tileY, playerTileX, playerTileY);
    if (dist > 2) return;
    
    const nearbyNPC = state.npcs.find((npc) => {
      const npcTileX = Math.floor(npc.x);
      const npcTileY = Math.floor(npc.y);
      return distance(tileX, tileY, npcTileX, npcTileY) < 1.5;
    });
    
    if (nearbyNPC && distance(playerTileX, playerTileY, Math.floor(nearbyNPC.x), Math.floor(nearbyNPC.y)) < 2.5) {
      state.talkToNPC(nearbyNPC.id);
      return;
    }
    
    this.performTileAction(tileX, tileY);
  }

  private performAction() {
    const state = useGameStore.getState();
    const playerTileX = Math.floor(state.player.x);
    const playerTileY = Math.floor(state.player.y);
    
    let targetX = playerTileX;
    let targetY = playerTileY;
    
    switch (state.player.direction) {
      case 'up': targetY--; break;
      case 'down': targetY++; break;
      case 'left': targetX--; break;
      case 'right': targetX++; break;
    }
    
    const nearbyNPC = state.npcs.find((npc) => {
      const npcTileX = Math.floor(npc.x);
      const npcTileY = Math.floor(npc.y);
      return distance(targetX, targetY, npcTileX, npcTileY) < 1.5;
    });
    
    if (nearbyNPC) {
      state.talkToNPC(nearbyNPC.id);
      return;
    }
    
    if (state.player.selectedTool === 'fishing_rod') {
      state.startFishing();
      return;
    }
    
    this.performTileAction(targetX, targetY);
  }

  private performTileAction(tileX: number, tileY: number) {
    const state = useGameStore.getState();
    
    const crop = state.crops.find((c) => c.x === tileX && c.y === tileY);
    
    if (crop) {
      if (crop.growthStage >= crop.maxGrowthStage) {
        state.harvestCrop(tileX, tileY);
      } else if (state.player.selectedTool === 'watering_can' && !crop.watered) {
        state.waterCrop(tileX, tileY);
      }
      return;
    }
    
    const tile = state.map[tileY]?.[tileX];
    if (!tile) return;
    
    if (state.player.selectedTool === 'hoe' && (tile.type === 'grass' || tile.type === 'dirt')) {
      state.tillSoil(tileX, tileY);
      audioManager.playHoe();
      return;
    }
    
    if (tile.type === 'tilled') {
      const selectedItem = state.player.inventory[state.player.selectedItemIndex];
      if (selectedItem && selectedItem.type === 'seed' && selectedItem.season === state.season) {
        const cropType = selectedItem.id.replace('_seed', '');
        state.plantCrop(tileX, tileY, cropType);
      }
    }
  }

  dispose() {
    this.stop();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    if (this.canvas) {
      this.canvas.removeEventListener('click', this.handleClick);
    }
    audioManager.dispose();
    eventBus.clear();
  }
}
