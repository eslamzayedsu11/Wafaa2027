import { useEffect, useRef } from 'react';
import { mountAmbientCanvas } from '../engine/ambient';
import './Background.css';

interface BackgroundProps {
  lite: boolean;
  reduced: boolean;
  warm: boolean;
}

export function Background({ lite, reduced, warm }: BackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return mountAmbientCanvas(canvas, { lite, reduced });
  }, [lite, reduced]);

  return (
    <div className={`bg ${warm ? 'is-warm' : ''}`.trim()} aria-hidden="true">
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />
      <canvas ref={canvasRef} id="ambient" />
      <div className="bg-grain" />
      <div className="bg-vignette" />
    </div>
  );
}
