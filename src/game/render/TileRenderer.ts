import { Tile, TILE_SIZE, Season } from '../../types/game';
import { applyColorShift, getSeasonColorShift, drawRect } from '../../utils/pixel';

const TILE_COLORS: Record<string, { base: string; variant: string; detail?: string }> = {
  grass: { base: '#7CB342', variant: '#8BC34A', detail: '#689F38' },
  water: { base: '#4FC3F7', variant: '#29B6F6', detail: '#03A9F4' },
  sand: { base: '#F4E4BC', variant: '#FFE082', detail: '#FFD54F' },
  dirt: { base: '#8D6E63', variant: '#A1887F', detail: '#6D4C41' },
  tilled: { base: '#6D4C41', variant: '#5D4037', detail: '#4E342E' },
  path: { base: '#BCAAA4', variant: '#A1887F', detail: '#8D6E63' },
  house: { base: '#8D6E63', variant: '#A1887F', detail: '#5D4037' },
};

const DECORATION_COLORS: Record<string, string[]> = {
  tree: ['#5D4037', '#388E3C', '#2E7D32', '#1B5E20'],
  flower_pink: ['#F8BBD0', '#F48FB1', '#F06292'],
  flower_yellow: ['#FFF59D', '#FFF176', '#FFEE58'],
  flower_white: ['#FAFAFA', '#F5F5F5', '#EEEEEE'],
  flower_purple: ['#CE93D8', '#BA68C8', '#AB47BC'],
  rock: ['#757575', '#616161', '#424242'],
};

export class TileRenderer {
  private cachedTiles: Map<string, HTMLCanvasElement> = new Map();
  private season: Season = 'spring';

  setSeason(season: Season) {
    if (this.season !== season) {
      this.season = season;
      this.cachedTiles.clear();
    }
  }

  private generateTileKey(type: string, variant: number, decoration?: string): string {
    return `${this.season}_${type}_${variant}_${decoration || 'none'}`;
  }

  private createTileCanvas(
    type: string,
    variant: number,
    decoration?: string
  ): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_SIZE;
    canvas.height = TILE_SIZE;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    const colorShift = getSeasonColorShift(this.season);
    const colors = TILE_COLORS[type] || TILE_COLORS.grass;

    const baseColor = applyColorShift(colors.base, colorShift);
    const variantColor = applyColorShift(colors.variant, colorShift);
    const detailColor = colors.detail ? applyColorShift(colors.detail, colorShift) : baseColor;

    if (type === 'water') {
      for (let y = 0; y < TILE_SIZE; y++) {
        for (let x = 0; x < TILE_SIZE; x++) {
          const noise = (x * 7 + y * 13 + variant * 17) % 5;
          const color = noise === 0 ? variantColor : baseColor;
          drawRect(ctx, x, y, 1, 1, color);
        }
      }
      
      const waveOffset = (Date.now() / 500) % 2 < 1 ? 0 : 1;
      for (let x = 0; x < TILE_SIZE; x++) {
        if ((x + waveOffset) % 4 === 0) {
          drawRect(ctx, x, 4 + (variant % 3), 1, 1, detailColor);
          drawRect(ctx, x, 10 + ((variant + 1) % 3), 1, 1, detailColor);
        }
      }
    } else if (type === 'grass') {
      for (let y = 0; y < TILE_SIZE; y++) {
        for (let x = 0; x < TILE_SIZE; x++) {
          const noise = (x * 13 + y * 7 + variant * 11) % 9;
          let color = baseColor;
          if (noise === 0) color = variantColor;
          else if (noise === 1) color = detailColor;
          drawRect(ctx, x, y, 1, 1, color);
        }
      }
      
      if (variant % 3 === 0) {
        for (let i = 0; i < 3; i++) {
          const gx = 2 + (variant * 5 + i * 7) % 12;
          const gy = 6 + (variant * 3 + i * 5) % 8;
          drawRect(ctx, gx, gy, 1, 2, detailColor);
        }
      }
    } else if (type === 'sand') {
      for (let y = 0; y < TILE_SIZE; y++) {
        for (let x = 0; x < TILE_SIZE; x++) {
          const noise = (x * 11 + y * 17 + variant * 13) % 7;
          const color = noise === 0 ? variantColor : baseColor;
          drawRect(ctx, x, y, 1, 1, color);
        }
      }
      
      for (let i = 0; i < 4; i++) {
        const dx = (variant * 7 + i * 11) % 14;
        const dy = (variant * 5 + i * 13) % 14;
        drawRect(ctx, dx, dy, 1, 1, detailColor);
      }
    } else if (type === 'dirt' || type === 'tilled') {
      for (let y = 0; y < TILE_SIZE; y++) {
        for (let x = 0; x < TILE_SIZE; x++) {
          const noise = (x * 17 + y * 13 + variant * 7) % 8;
          const color = noise === 0 ? variantColor : baseColor;
          drawRect(ctx, x, y, 1, 1, color);
        }
      }
      
      if (type === 'tilled') {
        for (let y = 3; y < TILE_SIZE; y += 4) {
          for (let x = 0; x < TILE_SIZE; x++) {
            drawRect(ctx, x, y, 1, 1, detailColor);
          }
        }
      }
    } else if (type === 'path') {
      for (let y = 0; y < TILE_SIZE; y++) {
        for (let x = 0; x < TILE_SIZE; x++) {
          const noise = (x * 19 + y * 23 + variant * 17) % 6;
          const color = noise === 0 ? variantColor : baseColor;
          drawRect(ctx, x, y, 1, 1, color);
        }
      }
    } else if (type === 'house') {
      for (let y = 0; y < TILE_SIZE; y++) {
        for (let x = 0; x < TILE_SIZE; x++) {
          const noise = (x * 23 + y * 19 + variant * 13) % 5;
          const color = noise === 0 ? variantColor : baseColor;
          drawRect(ctx, x, y, 1, 1, color);
        }
      }
    }

    if (decoration) {
      this.drawDecoration(ctx, decoration, variant);
    }

    return canvas;
  }

  private drawDecoration(ctx: CanvasRenderingContext2D, decoration: string, variant: number) {
    const colors = DECORATION_COLORS[decoration] || ['#000000'];
    
    if (decoration === 'tree') {
      drawRect(ctx, 7, 8, 2, 8, colors[0]);
      
      for (let y = 0; y < 8; y++) {
        const width = 8 - Math.abs(y - 4);
        const startX = 8 - width / 2;
        for (let x = 0; x < width; x++) {
          const colorIndex = (x + y + variant) % 3 + 1;
          drawRect(ctx, startX + x, y, 1, 1, colors[colorIndex]);
        }
      }
    } else if (decoration.startsWith('flower')) {
      const baseY = 12 + (variant % 3);
      drawRect(ctx, 8, baseY, 1, 3, '#4CAF50');
      
      const petalColors = colors;
      const cx = 7 + (variant % 2);
      const cy = 9 + (variant % 2);
      
      drawRect(ctx, cx - 1, cy, 1, 1, petalColors[0]);
      drawRect(ctx, cx + 1, cy, 1, 1, petalColors[0]);
      drawRect(ctx, cx, cy - 1, 1, 1, petalColors[1]);
      drawRect(ctx, cx, cy + 1, 1, 1, petalColors[1]);
      drawRect(ctx, cx, cy, 1, 1, petalColors[2]);
    } else if (decoration === 'rock') {
      const startX = 4 + (variant % 4);
      const startY = 5 + (variant % 4);
      const width = 6 + (variant % 3);
      const height = 5 + (variant % 2);
      
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const noise = (x * 7 + y * 5 + variant) % 3;
          if (noise !== 2 || (x > 0 && x < width - 1 && y > 0 && y < height - 1)) {
            drawRect(ctx, startX + x, startY + y, 1, 1, colors[noise]);
          }
        }
      }
    }
  }

  getTileCanvas(tile: Tile, x: number, y: number): HTMLCanvasElement {
    const variant = (x * 31 + y * 17) % 16;
    const key = this.generateTileKey(tile.type, variant, tile.decoration);

    if (!this.cachedTiles.has(key)) {
      this.cachedTiles.set(key, this.createTileCanvas(tile.type, variant, tile.decoration));
    }

    return this.cachedTiles.get(key)!;
  }

  render(
    ctx: CanvasRenderingContext2D,
    map: Tile[][],
    cameraX: number,
    cameraY: number,
    viewportWidth: number,
    viewportHeight: number,
    scale: number,
    showGrid: boolean = false
  ) {
    const tileSize = TILE_SIZE * scale;
    const startTileX = Math.floor(cameraX / TILE_SIZE);
    const startTileY = Math.floor(cameraY / TILE_SIZE);
    const endTileX = Math.ceil((cameraX + viewportWidth / scale) / TILE_SIZE);
    const endTileY = Math.ceil((cameraY + viewportHeight / scale) / TILE_SIZE);

    for (let y = startTileY; y <= endTileY; y++) {
      for (let x = startTileX; x <= endTileX; x++) {
        if (y < 0 || y >= map.length || x < 0 || x >= map[0].length) {
          const screenX = (x * TILE_SIZE - cameraX) * scale;
          const screenY = (y * TILE_SIZE - cameraY) * scale;
          drawRect(ctx, screenX, screenY, tileSize, tileSize, '#1a237e');
          continue;
        }

        const tile = map[y][x];
        const tileCanvas = this.getTileCanvas(tile, x, y);
        const screenX = (x * TILE_SIZE - cameraX) * scale;
        const screenY = (y * TILE_SIZE - cameraY) * scale;

        ctx.drawImage(
          tileCanvas,
          0, 0, TILE_SIZE, TILE_SIZE,
          Math.floor(screenX), Math.floor(screenY), tileSize, tileSize
        );

        if (showGrid) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1;
          ctx.strokeRect(
            Math.floor(screenX) + 0.5,
            Math.floor(screenY) + 0.5,
            tileSize - 1,
            tileSize - 1
          );
        }
      }
    }
  }
}
