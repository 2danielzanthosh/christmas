'use client';

import React, { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

interface ConfettiProps {
  trigger: number;
  options?: confetti.Options;
}

export function Confetti({ trigger, options }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const confettiRef = useRef<ReturnType<typeof confetti.create> | null>(null);

  useEffect(() => {
    if (canvasRef.current) {
      confettiRef.current = confetti.create(canvasRef.current, {
        resize: true,
        useWorker: true,
      });
    }
  }, []);

  useEffect(() => {
    if (confettiRef.current) {
      confettiRef.current({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#DC2626', '#16A34A', '#F59E0B', '#FFFFFF', '#EC4899', '#8B5CF6'],
        shapes: ['circle', 'square'],
        scalar: 1.2,
        drift: 0,
        gravity: 1,
        ticks: 200,
        ...options,
      });
      
      setTimeout(() => {
        confettiRef.current?.({
          particleCount: 100,
          spread: 120,
          origin: { y: 0.7 },
          colors: ['#F59E0B', '#FBBF24', '#FDE047'],
          shapes: ['star'],
          scalar: 0.8,
          gravity: 0.8,
          ticks: 150,
        });
      }, 300);
    }
  }, [trigger, options]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ width: '100%', height: '100%' }}
    />
  );
}