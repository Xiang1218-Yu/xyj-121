export class LightingSystem {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(width: number, height: number) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d')!;
  }

  resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
  }

  getLightingOverlay(timeOfDay: number, weather: string, season: string): HTMLCanvasElement {
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    
    if (timeOfDay >= 5 && timeOfDay < 7) {
      const t = (timeOfDay - 5) / 2;
      gradient.addColorStop(0, this.rgba(255, 140, 80, 0.4 * (1 - t)));
      gradient.addColorStop(0.5, this.rgba(255, 180, 120, 0.25 * (1 - t)));
      gradient.addColorStop(1, this.rgba(100, 80, 120, 0.3 * (1 - t)));
    } else if (timeOfDay >= 7 && timeOfDay < 17) {
      if (weather === 'rainy') {
        gradient.addColorStop(0, this.rgba(100, 100, 120, 0.15));
        gradient.addColorStop(1, this.rgba(80, 80, 100, 0.2));
      } else if (weather === 'snowy') {
        gradient.addColorStop(0, this.rgba(200, 210, 230, 0.1));
        gradient.addColorStop(1, this.rgba(180, 190, 210, 0.15));
      } else if (weather === 'cloudy') {
        gradient.addColorStop(0, this.rgba(150, 150, 160, 0.1));
        gradient.addColorStop(1, this.rgba(130, 130, 140, 0.15));
      } else {
        let tint: { r: number; g: number; b: number; a: number } = { r: 0, g: 0, b: 0, a: 0 };
        
        if (season === 'spring') {
          tint = { r: 255, g: 240, b: 245, a: 0.03 };
        } else if (season === 'summer') {
          tint = { r: 255, g: 250, b: 220, a: 0.05 };
        } else if (season === 'autumn') {
          tint = { r: 255, g: 230, b: 200, a: 0.05 };
        } else if (season === 'winter') {
          tint = { r: 220, g: 230, b: 255, a: 0.05 };
        }
        
        gradient.addColorStop(0, this.rgba(tint.r, tint.g, tint.b, tint.a));
        gradient.addColorStop(1, this.rgba(tint.r, tint.g, tint.b, tint.a));
      }
    } else if (timeOfDay >= 17 && timeOfDay < 19) {
      const t = (timeOfDay - 17) / 2;
      gradient.addColorStop(0, this.rgba(255, 120, 60, 0.3 * t));
      gradient.addColorStop(0.3, this.rgba(255, 80, 40, 0.4 * t));
      gradient.addColorStop(0.6, this.rgba(180, 60, 100, 0.35 * t));
      gradient.addColorStop(1, this.rgba(80, 60, 120, 0.3 * t));
    } else {
      if (timeOfDay >= 19 && timeOfDay < 21) {
        const t = (timeOfDay - 19) / 2;
        gradient.addColorStop(0, this.rgba(30, 40, 80, 0.3 + 0.2 * t));
        gradient.addColorStop(1, this.rgba(20, 20, 50, 0.4 + 0.2 * t));
      } else {
        gradient.addColorStop(0, this.rgba(10, 15, 40, 0.5));
        gradient.addColorStop(1, this.rgba(5, 5, 20, 0.6));
      }
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    if (timeOfDay >= 5 && timeOfDay < 19 && weather === 'sunny') {
      const centerX = width * 0.7;
      const centerY = height * 0.2;
      const radius = Math.max(width, height) * 0.3;
      
      const sunGradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, radius
      );
      
      let alpha = 0.15;
      if (timeOfDay < 7) alpha = 0.05 + (timeOfDay - 5) / 2 * 0.1;
      else if (timeOfDay > 17) alpha = 0.05 + (19 - timeOfDay) / 2 * 0.1;
      
      sunGradient.addColorStop(0, this.rgba(255, 255, 200, alpha));
      sunGradient.addColorStop(0.5, this.rgba(255, 255, 200, alpha * 0.3));
      sunGradient.addColorStop(1, this.rgba(255, 255, 200, 0));
      
      ctx.fillStyle = sunGradient;
      ctx.fillRect(0, 0, width, height);
    }
    
    if ((timeOfDay < 6 || timeOfDay > 20) && weather !== 'cloudy' && weather !== 'rainy') {
      for (let i = 0; i < 50; i++) {
        const x = (i * 137.5) % width;
        const y = (i * 73.7) % (height * 0.6);
        const size = 1 + (i % 3);
        const twinkle = 0.3 + Math.sin(Date.now() / 1000 + i) * 0.3;
        
        ctx.fillStyle = this.rgba(255, 255, 255, twinkle);
        ctx.fillRect(x, y, size, size);
      }
    }
    
    return this.canvas;
  }

  private rgba(r: number, g: number, b: number, a: number): string {
    return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})`;
  }

  applyToContext(targetCtx: CanvasRenderingContext2D, timeOfDay: number, weather: string, season: string) {
    const overlay = this.getLightingOverlay(timeOfDay, weather, season);
    targetCtx.drawImage(overlay, 0, 0);
  }
}
