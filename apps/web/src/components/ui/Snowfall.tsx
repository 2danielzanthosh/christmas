'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
}

export function Snowfall({ count = 80 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);
  const snowflakesRef = useRef<Snowflake[]>([]);

  const snowflakes = useMemo(() => {
    if (typeof window === 'undefined') return [] as Snowflake[];
    const flakes: Snowflake[] = [];
    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 4 + 2,
        speed: Math.random() * 1.5 + 0.5,
        sway: Math.random() * 0.5 + 0.2,
        opacity: Math.random() * 0.6 + 0.3,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
      });
    }
    return flakes;
  }, [count]);

  useEffect(() => {
    snowflakesRef.current = snowflakes;
  }, [snowflakes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    let lastTime = 0;

    const animate = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      snowflakesRef.current.forEach(flake => {
        flake.y += flake.speed * 30 * dt;
        flake.x += Math.sin(flake.y * 0.01) * flake.sway * 30 * dt;
        flake.rotation += flake.rotationSpeed;

        if (flake.y > canvas.height + 10) {
          flake.y = -10;
          flake.x = Math.random() * canvas.width;
        }
        if (flake.x > canvas.width + 10) flake.x = -10;
        if (flake.x < -10) flake.x = canvas.width + 10;

        ctx.save();
        ctx.translate(flake.x, flake.y);
        ctx.rotate(flake.rotation);
        ctx.globalAlpha = flake.opacity;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -flake.size);
        ctx.lineTo(flake.size * 0.5, 0);
        ctx.lineTo(0, flake.size);
        ctx.lineTo(-flake.size * 0.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <motion.canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ width: '100%', height: '100%' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    />
  );
}