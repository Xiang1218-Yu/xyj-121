export const drawPixel = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  size: number = 1
) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
};

export const drawRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string
) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), width, height);
};

export const drawLine = (
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  thickness: number = 1
) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(Math.floor(x1) + 0.5, Math.floor(y1) + 0.5);
  ctx.lineTo(Math.floor(x2) + 0.5, Math.floor(y2) + 0.5);
  ctx.stroke();
};

export const drawCircle = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  fill: boolean = true
) => {
  ctx.beginPath();
  ctx.arc(Math.floor(x) + 0.5, Math.floor(y) + 0.5, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.stroke();
  }
};

export const getSeasonColorShift = (season: string): { r: number; g: number; b: number; saturation: number } => {
  switch (season) {
    case 'spring':
      return { r: 30, g: 10, b: 20, saturation: 1.1 };
    case 'summer':
      return { r: -10, g: 20, b: -10, saturation: 1.2 };
    case 'autumn':
      return { r: 30, g: 20, b: -10, saturation: 1.0 };
    case 'winter':
      return { r: 10, g: 10, b: 30, saturation: 0.7 };
    default:
      return { r: 0, g: 0, b: 0, saturation: 1.0 };
  }
};

export const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
};

export const rgbToHex = (r: number, g: number, b: number): string => {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

export const applyColorShift = (
  color: string,
  shift: { r: number; g: number; b: number; saturation?: number }
): string => {
  const rgb = hexToRgb(color);
  let { r, g, b } = rgb;
  
  if (shift.saturation && shift.saturation !== 1) {
    const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
    r = gray + shift.saturation * (r - gray);
    g = gray + shift.saturation * (g - gray);
    b = gray + shift.saturation * (b - gray);
  }
  
  r = Math.round(clamp(r + shift.r, 0, 255));
  g = Math.round(clamp(g + shift.g, 0, 255));
  b = Math.round(clamp(b + shift.b, 0, 255));
  
  return rgbToHex(r, g, b);
};

const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};
