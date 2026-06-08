import { useEffect, useRef } from 'react';
import { GameLoop } from '../game/engine/GameLoop';

interface GameCanvasProps {
  width: number;
  height: number;
}

export function GameCanvas({ width, height }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<GameLoop | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = width;
    canvas.height = height;

    if (!gameLoopRef.current) {
      gameLoopRef.current = new GameLoop();
    }

    const gameLoop = gameLoopRef.current;
    gameLoop.init(canvas);
    gameLoop.start();

    const handleResize = () => {
      if (canvasRef.current && gameLoopRef.current) {
        const container = canvasRef.current.parentElement;
        if (container) {
          const newWidth = Math.min(container.clientWidth, 960);
          const newHeight = Math.min(container.clientHeight, 720);
          gameLoopRef.current.resize(newWidth, newHeight);
        }
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      gameLoop.stop();
    };
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      className="block mx-auto rounded-lg shadow-2xl"
      style={{
        imageRendering: 'pixelated',
      }}
    />
  );
}
