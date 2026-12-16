'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const decorations = [
  { emoji: '🎄', x: 5, y: 10, size: 48, delay: 0, duration: 6 },
  { emoji: '🎅', x: 90, y: 15, size: 40, delay: 1, duration: 8 },
  { emoji: '🦌', x: 15, y: 80, size: 44, delay: 2, duration: 7 },
  { emoji: '🎁', x: 85, y: 85, size: 36, delay: 0.5, duration: 5 },
  { emoji: '⭐', x: 50, y: 5, size: 32, delay: 1.5, duration: 4 },
  { emoji: '🔔', x: 95, y: 40, size: 30, delay: 2.5, duration: 6 },
  { emoji: '⛄', x: 10, y: 45, size: 38, delay: 0.8, duration: 9 },
  { emoji: '🍬', x: 80, y: 60, size: 28, delay: 1.2, duration: 5 },
  { emoji: '🕯️', x: 20, y: 90, size: 30, delay: 2, duration: 7 },
  { emoji: '🧦', x: 75, y: 95, size: 34, delay: 0.3, duration: 8 },
];

interface Star {
  left: number;
  top: number;
  fontSize: number;
  duration: number;
  delay: number;
}

export function ChristmasDecorations() {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    const newStars: Star[] = Array.from({ length: 20 }).map(() => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      fontSize: Math.random() * 8 + 4,
      duration: Math.random() * 2 + 1,
      delay: Math.random() * 3,
    }));
    setStars(newStars);
  }, []);

  const starElements = useMemo(() => {
    if (stars.length === 0) return null;
    return stars.map((star, i) => (
      <motion.div
        key={`star-${i}`}
        className="absolute select-none text-yellow-300"
        style={{
          left: `${star.left}%`,
          top: `${star.top}%`,
          fontSize: `${star.fontSize}px`,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{
          duration: star.duration,
          delay: star.delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        ✦
      </motion.div>
    ));
  }, [stars]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {decorations.map((dec, i) => (
        <motion.div
          key={i}
          className="absolute select-none"
          style={{
            left: `${dec.x}%`,
            top: `${dec.y}%`,
            fontSize: `${dec.size}px`,
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
          }}
          initial={{ opacity: 0, scale: 0.5, rotate: -180 }}
          animate={{ 
            opacity: 0.8, 
            scale: 1, 
            rotate: [0, 3, -3, 0],
            y: [0, -10, 0],
            x: [0, 5, -5, 0],
          }}
          transition={{
            duration: dec.duration,
            delay: dec.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {dec.emoji}
        </motion.div>
      ))}
      
      {/* Twinkling stars */}
      {starElements}
    </div>
  );
}