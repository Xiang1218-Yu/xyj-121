type EventCallback = (...args: unknown[]) => void;

class EventBus {
  private events: Map<string, Set<EventCallback>> = new Map();

  on(event: string, callback: EventCallback): void {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event)!.add(callback);
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.events.get(event);
    if (callbacks) {
      callbacks.delete(callback);
    }
  }

  emit(event: string, ...args: unknown[]): void {
    const callbacks = this.events.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(...args);
        } catch (e) {
          console.error(`Error in event handler for "${event}":`, e);
        }
      });
    }
  }

  clear(): void {
    this.events.clear();
  }
}

export const eventBus = new EventBus();

export const GameEvents = {
  TIME_CHANGED: 'time:changed',
  DAY_CHANGED: 'day:changed',
  SEASON_CHANGED: 'season:changed',
  WEATHER_CHANGED: 'weather:changed',
  PLAYER_MOVED: 'player:moved',
  ITEM_ADDED: 'item:added',
  ITEM_REMOVED: 'item:removed',
  CROP_PLANTED: 'crop:planted',
  CROP_HARVESTED: 'crop:harvested',
  CROP_WATERED: 'crop:watered',
  FISH_CAUGHT: 'fish:caught',
  FISH_STARTED: 'fish:started',
  FISH_ENDED: 'fish:ended',
  COOKING_STARTED: 'cooking:started',
  COOKING_COMPLETED: 'cooking:completed',
  DIALOGUE_STARTED: 'dialogue:started',
  DIALOGUE_ENDED: 'dialogue:ended',
  NPC_INTERACTED: 'npc:interacted',
  SCREEN_CHANGED: 'screen:changed',
  GAME_SAVED: 'game:saved',
  GAME_LOADED: 'game:loaded',
  AGE_CHANGED: 'age:changed',
} as const;
