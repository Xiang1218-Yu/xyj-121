import { PlayerState, NPC, Crop, TILE_SIZE, Direction } from '../../types/game';
import { drawRect, applyColorShift, getSeasonColorShift } from '../../utils/pixel';
import { Season } from '../../types/game';

export class SpriteRenderer {
  private season: Season = 'spring';

  setSeason(season: Season) {
    this.season = season;
  }

  private drawCharacter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    direction: Direction,
    walkFrame: number,
    isMoving: boolean,
    hairColor: string,
    shirtColor: string,
    pantsColor: string,
    age: number,
    scale: number,
    npcColor?: string
  ) {
    const charWidth = 12;
    const charHeight = 20;
    const colorShift = getSeasonColorShift(this.season);
    
    const hair = applyColorShift(hairColor, colorShift);
    const shirt = applyColorShift(npcColor || shirtColor, colorShift);
    const pants = applyColorShift(pantsColor, colorShift);
    const skin = applyColorShift('#FFCC80', colorShift);
    const shoes = applyColorShift('#3E2723', colorShift);
    
    const eye = '#212121';
    const mouth = '#5D4037';
    
    let offsetY = 0;
    let armOffset = 0;
    
    if (isMoving) {
      const frame = Math.floor(walkFrame);
      offsetY = frame % 2 === 0 ? 0 : -1;
      armOffset = frame % 2 === 0 ? 1 : -1;
    }
    
    const grayFactor = Math.min(1, (age - 50) / 30);
    const finalHair = grayFactor > 0 
      ? this.mixColors(hair, '#9E9E9E', grayFactor)
      : hair;
    
    const startX = Math.floor(x - (charWidth * scale) / 2);
    const startY = Math.floor(y - charHeight * scale);
    
    this.drawPixelRect(ctx, startX, startY + offsetY * scale, charWidth, 2, scale, finalHair);
    this.drawPixelRect(ctx, startX + 1, startY + 2 * scale + offsetY * scale, charWidth - 2, 1, scale, finalHair);
    
    this.drawPixelRect(ctx, startX + 2, startY + 3 * scale + offsetY * scale, charWidth - 4, 5, scale, skin);
    
    if (direction === 'down') {
      this.drawPixel(ctx, startX + 4 * scale, startY + 5 * scale + offsetY * scale, scale, eye);
      this.drawPixel(ctx, startX + 7 * scale, startY + 5 * scale + offsetY * scale, scale, eye);
      this.drawPixel(ctx, startX + 5 * scale, startY + 7 * scale + offsetY * scale, scale, mouth);
      this.drawPixel(ctx, startX + 6 * scale, startY + 7 * scale + offsetY * scale, scale, mouth);
    } else if (direction === 'left') {
      this.drawPixel(ctx, startX + 4 * scale, startY + 5 * scale + offsetY * scale, scale, eye);
    } else if (direction === 'right') {
      this.drawPixel(ctx, startX + 7 * scale, startY + 5 * scale + offsetY * scale, scale, eye);
    }
    
    this.drawPixelRect(ctx, startX + 1, startY + 8 * scale + offsetY * scale, charWidth - 2, 5, scale, shirt);
    
    this.drawPixel(ctx, startX + (armOffset > 0 ? 0 : charWidth - 1) * scale, startY + 9 * scale + offsetY * scale, scale, shirt);
    this.drawPixel(ctx, startX + (armOffset > 0 ? -1 : charWidth) * scale, startY + 10 * scale + offsetY * scale, scale, skin);
    
    const legOffset = isMoving && Math.floor(walkFrame) % 2 === 0 ? 1 : 0;
    this.drawPixelRect(ctx, startX + 3, startY + 13 * scale + offsetY * scale - legOffset * scale, 2, 5, scale, pants);
    this.drawPixelRect(ctx, startX + 7, startY + 13 * scale + offsetY * scale + legOffset * scale, 2, 5, scale, pants);
    
    this.drawPixelRect(ctx, startX + 3, startY + 18 * scale + offsetY * scale - legOffset * scale, 2, 1, scale, shoes);
    this.drawPixelRect(ctx, startX + 7, startY + 18 * scale + offsetY * scale + legOffset * scale, 2, 1, scale, shoes);
  }

  private mixColors(color1: string, color2: string, ratio: number): string {
    const r1 = parseInt(color1.slice(1, 3), 16);
    const g1 = parseInt(color1.slice(3, 5), 16);
    const b1 = parseInt(color1.slice(5, 7), 16);
    
    const r2 = parseInt(color2.slice(1, 3), 16);
    const g2 = parseInt(color2.slice(3, 5), 16);
    const b2 = parseInt(color2.slice(5, 7), 16);
    
    const r = Math.round(r1 + (r2 - r1) * ratio);
    const g = Math.round(g1 + (g2 - g1) * ratio);
    const b = Math.round(b1 + (b2 - b1) * ratio);
    
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  private drawPixel(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
  }

  private drawPixelRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    size: number,
    color: string
  ) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w * size, h * size);
  }

  drawPlayer(
    ctx: CanvasRenderingContext2D,
    player: PlayerState,
    cameraX: number,
    cameraY: number,
    viewportWidth: number,
    viewportHeight: number,
    scale: number
  ) {
    const screenX = viewportWidth / 2;
    const screenY = viewportHeight / 2;
    
    this.drawCharacter(
      ctx,
      screenX,
      screenY,
      player.direction,
      player.walkFrame,
      player.isMoving,
      player.hairColor,
      player.shirtColor,
      player.pantsColor,
      player.age,
      scale
    );
  }

  drawNPC(
    ctx: CanvasRenderingContext2D,
    npc: NPC,
    cameraX: number,
    cameraY: number,
    viewportWidth: number,
    viewportHeight: number,
    scale: number
  ) {
    const screenX = (npc.x * TILE_SIZE - cameraX + TILE_SIZE / 2) * scale + viewportWidth / 2 - (cameraX % (TILE_SIZE * scale));
    const screenY = (npc.y * TILE_SIZE - cameraY + TILE_SIZE) * scale + viewportHeight / 2 - (cameraY % (TILE_SIZE * scale));
    
    const adjustedX = screenX - cameraX * scale / TILE_SIZE;
    const adjustedY = screenY - cameraY * scale / TILE_SIZE;
    
    if (adjustedX < -50 || adjustedX > viewportWidth + 50 ||
        adjustedY < -50 || adjustedY > viewportHeight + 50) {
      return;
    }
    
    this.drawCharacter(
      ctx,
      adjustedX,
      adjustedY,
      npc.direction,
      0,
      false,
      '#4A3728',
      npc.spriteColor,
      '#5D4037',
      30,
      scale
    );
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.font = `${10 * scale}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(npc.name, adjustedX, adjustedY - 25 * scale);
  }

  drawCrop(
    ctx: CanvasRenderingContext2D,
    crop: Crop,
    cameraX: number,
    cameraY: number,
    viewportWidth: number,
    viewportHeight: number,
    scale: number
  ) {
    const tileSize = TILE_SIZE * scale;
    const screenX = Math.floor((crop.x * TILE_SIZE - cameraX) * scale + viewportWidth / 2 - (cameraX % tileSize));
    const screenY = Math.floor((crop.y * TILE_SIZE - cameraY) * scale + viewportHeight / 2 - (cameraY % tileSize));
    
    if (screenX < -tileSize || screenX > viewportWidth + tileSize ||
        screenY < -tileSize || screenY > viewportHeight + tileSize) {
      return;
    }
    
    const growthRatio = crop.growthStage / crop.maxGrowthStage;
    const plantHeight = Math.floor(12 * growthRatio);
    
    if (growthRatio > 0) {
      this.drawPixelRect(ctx, screenX + 7 * scale, screenY + (12 - plantHeight) * scale, 1, plantHeight, scale, '#4CAF50');
      
      if (growthRatio >= 0.3) {
        const leafSize = Math.floor(3 * Math.min(1, (growthRatio - 0.3) * 2));
        this.drawPixelRect(ctx, screenX + (5 - leafSize / 2) * scale, screenY + (10 - plantHeight / 2) * scale, leafSize, leafSize, scale, '#66BB6A');
        this.drawPixelRect(ctx, screenX + (9 - leafSize / 2) * scale, screenY + (10 - plantHeight / 2) * scale, leafSize, leafSize, scale, '#66BB6A');
      }
      
      if (growthRatio >= 0.7) {
        const fruitColors: Record<string, string> = {
          turnip: '#FFCCBC',
          potato: '#BCAAA4',
          strawberry: '#E91E63',
          tomato: '#F44336',
          corn: '#FFEB3B',
          watermelon: '#4CAF50',
          pumpkin: '#FF9800',
          carrot: '#FF7043',
          cabbage: '#8BC34A',
        };
        
        const fruitColor = fruitColors[crop.type] || '#8BC34A';
        const fruitSize = Math.floor(6 * Math.min(1, (growthRatio - 0.7) * 3.33));
        
        if (crop.type === 'corn') {
          this.drawPixelRect(ctx, screenX + (8 - fruitSize / 2) * scale, screenY + (6 - plantHeight) * scale, fruitSize, fruitSize + 2, scale, fruitColor);
        } else if (crop.type === 'strawberry' || crop.type === 'tomato') {
          this.drawPixel(ctx, screenX + 6 * scale, screenY + (8 - plantHeight) * scale, fruitSize * scale, fruitColor);
          this.drawPixel(ctx, screenX + 9 * scale, screenY + (9 - plantHeight) * scale, fruitSize * scale, fruitColor);
        } else {
          this.drawPixelRect(ctx, screenX + (8 - fruitSize / 2) * scale, screenY + (8 - plantHeight) * scale, fruitSize, fruitSize, scale, fruitColor);
        }
      }
    }
    
    if (crop.watered) {
      ctx.fillStyle = 'rgba(66, 165, 245, 0.4)';
      for (let i = 0; i < 3; i++) {
        const wx = screenX + (3 + i * 4) * scale;
        const wy = screenY + (10 + (i % 2) * 3) * scale;
        ctx.fillRect(wx, wy, scale, scale);
      }
    }
  }

  drawFishingIndicator(
    ctx: CanvasRenderingContext2D,
    isFishing: boolean,
    progress: number,
    target: number,
    result: unknown,
    cameraX: number,
    cameraY: number,
    viewportWidth: number,
    viewportHeight: number,
    scale: number
  ) {
    if (!isFishing) return;
    
    const barWidth = 200 * scale;
    const barHeight = 20 * scale;
    const barX = (viewportWidth - barWidth) / 2;
    const barY = viewportHeight - 100 * scale;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);
    
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    const progressWidth = Math.min(1, progress / Math.max(target, 1)) * barWidth;
    ctx.fillStyle = '#8D6E63';
    ctx.fillRect(barX, barY, progressWidth, barHeight);
    
    if (target > 0) {
      const targetX = barX + (target / 120) * barWidth;
      const windowWidth = ((result as { difficulty: number })?.difficulty || 1) * 0.5 + 1;
      const windowWidthPx = (windowWidth / 120) * barWidth;
      
      ctx.fillStyle = '#4CAF50';
      ctx.fillRect(targetX - 2, barY - 2, 4, barHeight + 4);
      
      ctx.fillStyle = 'rgba(76, 175, 80, 0.3)';
      ctx.fillRect(targetX - windowWidthPx / 2, barY, windowWidthPx, barHeight);
    }
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `${12 * scale}px monospace`;
    ctx.textAlign = 'center';
    
    if (target === 0) {
      ctx.fillText('等待鱼儿上钩...', viewportWidth / 2, barY - 10 * scale);
    } else if (progress < target) {
      ctx.fillText('鱼儿在试探...', viewportWidth / 2, barY - 10 * scale);
    } else {
      ctx.fillText('按空格收杆！', viewportWidth / 2, barY - 10 * scale);
    }
  }

  drawCookingIndicator(
    ctx: CanvasRenderingContext2D,
    isCooking: boolean,
    progress: number,
    recipe: { name: string } | null,
    viewportWidth: number,
    viewportHeight: number,
    scale: number
  ) {
    if (!isCooking || !recipe) return;
    
    const barWidth = 200 * scale;
    const barHeight = 20 * scale;
    const barX = (viewportWidth - barWidth) / 2;
    const barY = viewportHeight - 100 * scale;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);
    
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    const progressWidth = (progress / 3) * barWidth;
    ctx.fillStyle = '#FF9800';
    ctx.fillRect(barX, barY, progressWidth, barHeight);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `${12 * scale}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(`正在制作: ${recipe.name}...`, viewportWidth / 2, barY - 10 * scale);
  }
}
