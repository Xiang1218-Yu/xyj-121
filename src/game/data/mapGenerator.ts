import { Tile, TileType, MAP_WIDTH, MAP_HEIGHT } from '../../types/game';
import { randomInt } from '../../utils/math';

const createTile = (type: TileType, walkable: boolean, decoration?: string): Tile => ({
  type,
  walkable,
  decoration,
});

export const generateMap = (): Tile[][] => {
  const map: Tile[][] = [];
  
  for (let y = 0; y < MAP_HEIGHT; y++) {
    map[y] = [];
    for (let x = 0; x < MAP_WIDTH; x++) {
      map[y][x] = createTile('grass', true);
    }
  }
  
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      const distFromEdge = Math.min(x, y, MAP_WIDTH - 1 - x, MAP_HEIGHT - 1 - y);
      if (distFromEdge < 3) {
        map[y][x] = createTile('water', false);
      } else if (distFromEdge < 5) {
        map[y][x] = createTile('sand', true);
      }
    }
  }
  
  const lakeCenterX = 45;
  const lakeCenterY = 15;
  const lakeRadius = 6;
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      const dist = Math.sqrt((x - lakeCenterX) ** 2 + (y - lakeCenterY) ** 2);
      if (dist < lakeRadius) {
        map[y][x] = createTile('water', false);
      } else if (dist < lakeRadius + 1.5) {
        if (map[y][x].type === 'grass') {
          map[y][x] = createTile('sand', true);
        }
      }
    }
  }
  
  const riverStartX = 45;
  const riverStartY = 21;
  const riverEndX = 10;
  const riverEndY = 45;
  
  let riverX = riverStartX;
  let riverY = riverStartY;
  
  while (riverX !== riverEndX || riverY !== riverEndY) {
    const width = randomInt(2, 3);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -width; dx <= width; dx++) {
        const px = Math.floor(riverX) + dx;
        const py = Math.floor(riverY) + dy;
        if (px >= 0 && px < MAP_WIDTH && py >= 0 && py < MAP_HEIGHT) {
          if (Math.random() < 0.7) {
            map[py][px] = createTile('water', false);
          }
        }
      }
    }
    
    if (riverX < riverEndX) riverX += 0.5;
    else if (riverX > riverEndX) riverX -= 0.5;
    
    if (riverY < riverEndY) riverY += 0.5;
    else if (riverY > riverEndY) riverY -= 0.5;
    
    if (Math.random() < 0.3) {
      if (Math.random() < 0.5) riverX += Math.random() - 0.5;
      else riverY += Math.random() - 0.5;
    }
  }
  
  const houseX = 28;
  const houseY = 24;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const px = houseX + dx;
      const py = houseY + dy;
      if (px >= 0 && px < MAP_WIDTH && py >= 0 && py < MAP_HEIGHT) {
        if (Math.abs(dx) === 3 || Math.abs(dy) === 2) {
          map[py][px] = createTile('house', false);
        } else {
          map[py][px] = createTile('dirt', true);
        }
      }
    }
  }
  
  for (let dy = -3; dy <= -2; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const px = houseX + dx;
      const py = houseY + dy;
      if (px >= 0 && px < MAP_WIDTH && py >= 0 && py < MAP_HEIGHT) {
        map[py][px] = createTile('house', false);
      }
    }
  }
  
  const pathPoints = [
    { x: 28, y: 27 },
    { x: 28, y: 32 },
    { x: 20, y: 35 },
    { x: 15, y: 35 },
    { x: 15, y: 30 },
    { x: 25, y: 20 },
    { x: 35, y: 22 },
    { x: 45, y: 20 },
    { x: 48, y: 25 },
    { x: 50, y: 40 },
    { x: 45, y: 42 },
    { x: 35, y: 40 },
    { x: 35, y: 32 },
    { x: 30, y: 28 },
  ];
  
  for (let i = 0; i < pathPoints.length - 1; i++) {
    const start = pathPoints[i];
    const end = pathPoints[i + 1];
    
    let cx = start.x;
    let cy = start.y;
    
    while (Math.abs(cx - end.x) > 0.5 || Math.abs(cy - end.y) > 0.5) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const px = Math.floor(cx) + dx;
          const py = Math.floor(cy) + dy;
          if (px >= 0 && px < MAP_WIDTH && py >= 0 && py < MAP_HEIGHT) {
            if (map[py][px].type === 'grass' || map[py][px].type === 'dirt') {
              if (Math.random() < 0.8) {
                map[py][px] = createTile('path', true);
              }
            }
          }
        }
      }
      
      if (cx < end.x) cx += 0.5;
      else if (cx > end.x) cx -= 0.5;
      
      if (cy < end.y) cy += 0.5;
      else if (cy > end.y) cy -= 0.5;
    }
  }
  
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const px = 18 + dx;
      const py = 33 + dy;
      if (px >= 0 && px < MAP_WIDTH && py >= 0 && py < MAP_HEIGHT) {
        if (map[py][px].type === 'grass') {
          map[py][px] = createTile('dirt', true);
        }
      }
    }
  }
  
  const treeCount = 40;
  for (let i = 0; i < treeCount; i++) {
    const x = randomInt(5, MAP_WIDTH - 6);
    const y = randomInt(5, MAP_HEIGHT - 6);
    
    if (map[y][x].type === 'grass' && !map[y][x].decoration) {
      const distFromHouse = Math.sqrt((x - houseX) ** 2 + (y - houseY) ** 2);
      if (distFromHouse > 5) {
        map[y][x].decoration = 'tree';
      }
    }
  }
  
  const flowerCount = 60;
  for (let i = 0; i < flowerCount; i++) {
    const x = randomInt(5, MAP_WIDTH - 6);
    const y = randomInt(5, MAP_HEIGHT - 6);
    
    if (map[y][x].type === 'grass' && !map[y][x].decoration) {
      const flowerTypes = ['flower_pink', 'flower_yellow', 'flower_white', 'flower_purple'];
      map[y][x].decoration = flowerTypes[randomInt(0, flowerTypes.length - 1)];
    }
  }
  
  const rockCount = 20;
  for (let i = 0; i < rockCount; i++) {
    const x = randomInt(5, MAP_WIDTH - 6);
    const y = randomInt(5, MAP_HEIGHT - 6);
    
    if (map[y][x].type === 'grass' && !map[y][x].decoration) {
      map[y][x].decoration = 'rock';
    }
  }
  
  return map;
};
