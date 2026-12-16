'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Volume2, VolumeX, CheckCircle, XCircle, Star, Gift, Music, Zap, RefreshCw, Smile } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Confetti } from '@/components/ui/Confetti';
import { useApp } from '@/context/AppContext';
import { soundManager } from '@/lib/sound';
import { WHEEL_SEGMENTS } from '@/lib/constants';
import { cn, addScore } from '@/lib/utils';

const SEGMENT_COUNT = WHEEL_SEGMENTS.length;
const SEGMENT_ANGLE = 360 / SEGMENT_COUNT;
const HALF_SEGMENT = SEGMENT_ANGLE / 2;

const segmentIcons: Record<string, React.ReactNode> = {
  '🎵': <Music className="w-6 h-6" />,
  '💃': <Smile className="w-6 h-6" />,
  '❓': <CheckCircle className="w-6 h-6" />,
  '🎅': <Gift className="w-6 h-6" />,
  '🎁': <Gift className="w-6 h-6" />,
  '🎬': <Music className="w-6 h-6" />,
  '⭐': <Star className="w-6 h-6" />,
  '✨': <Star className="w-6 h-6" />,
  '🔄': <RefreshCw className="w-6 h-6" />,
  '🍀': <Zap className="w-6 h-6" />,
};

export function WheelGame() {
  const { state, dispatch, teams } = useApp();
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<typeof WHEEL_SEGMENTS[0] | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  const spinWheel = useCallback(async () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    soundManager.play('spin');

    // Random rotation between 5-8 full spins + random segment
    const fullSpins = 5 + Math.floor(Math.random() * 4);
    const randomSegment = Math.floor(Math.random() * SEGMENT_COUNT);
    const targetAngle = fullSpins * 360 + randomSegment * SEGMENT_ANGLE + HALF_SEGMENT;
    
    // Apply rotation
    if (wheelRef.current) {
      wheelRef.current.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
      wheelRef.current.style.transform = `rotate(${targetAngle}deg)`;
    }

    // Animate pointer
    if (pointerRef.current) {
      pointerRef.current.style.animation = 'bounce 0.1s ease-in-out 3';
    }

    // Wait for spin to complete
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    soundManager.play('wheelStop');
    
    // Determine result
    const normalizedAngle = (targetAngle % 360 + 360) % 360;
    const segmentIndex = Math.floor(normalizedAngle / SEGMENT_ANGLE) % SEGMENT_COUNT;
    const selectedSegment = WHEEL_SEGMENTS[segmentIndex];
    
    setResult(selectedSegment);
    setShowResult(true);
    setIsSpinning(false);
    setSpinCount(c => c + 1);
  }, [isSpinning]);

  const handleResultAction = () => {
    if (!result) return;

    const currentTeam = state.activeTeam;
    let points = 0;
    let shouldSwitchTeam = false;

    switch (result.type) {
      case 'bonus':
        points = result.points;
        addScore(currentTeam, points);
        soundManager.play('correct');
        setConfettiTrigger(c => c + 1);
        break;
      case 'penalty':
        shouldSwitchTeam = true;
        soundManager.play('wrong');
        break;
      case 'challenge':
        points = result.points;
        addScore(currentTeam, points);
        soundManager.play('correct');
        break;
    }

    if (shouldSwitchTeam) {
      dispatch({ type: 'SET_ACTIVE_TEAM', payload: currentTeam === 'red' ? 'green' : 'red' });
    }

    setShowResult(false);
    setResult(null);
  };

  const handleSpinAgain = () => {
    setShowResult(false);
    setResult(null);
    // Reset wheel rotation for next spin
    if (wheelRef.current) {
      wheelRef.current.style.transition = 'none';
      wheelRef.current.style.transform = 'rotate(0deg)';
      // Force reflow
      wheelRef.current.offsetHeight;
    }
  };

  const currentTeam = teams.find(t => t.id === state.activeTeam);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Wheel Container */}
      <div className="relative w-full max-w-[600px] mx-auto mb-8">
        {/* Outer glow */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-r from-red-500 via-amber-500 to-green-500 blur-3xl opacity-30"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Wheel */}
        <div
          ref={wheelRef}
          className="relative w-full aspect-square rounded-full border-8 border-gray-800 shadow-2xl overflow-hidden"
          style={{ transformOrigin: 'center' }}
        >
          {/* Segments */}
          <svg viewBox="0 0 500 500" className="w-full h-full">
            <defs>
              <linearGradient id="wheelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#f3f4f6" />
              </linearGradient>
            </defs>
            {WHEEL_SEGMENTS.map((segment, index) => {
              const startAngle = index * SEGMENT_ANGLE - 90;
              const endAngle = startAngle + SEGMENT_ANGLE;
              const startRad = (startAngle * Math.PI) / 180;
              const endRad = (endAngle * Math.PI) / 180;
              const largeArc = SEGMENT_ANGLE > 180 ? 1 : 0;
              
              const x1 = 250 + 240 * Math.cos(startRad);
              const y1 = 250 + 240 * Math.sin(startRad);
              const x2 = 250 + 240 * Math.cos(endRad);
              const y2 = 250 + 240 * Math.sin(endRad);

              return (
                <g key={segment.id}>
                  <path
                    d={`M 250 250 L ${x1} ${y1} A 240 240 0 ${largeArc} 1 ${x2} ${y2} Z`}
                    fill={segment.color}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  {/* Text */}
                  <text
                    x="250"
                    y="250"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#ffffff"
                    fontSize="18"
                    fontWeight="bold"
                    fontFamily="system-ui, sans-serif"
                    transform={`rotate(${index * SEGMENT_ANGLE + HALF_SEGMENT} 250 250) translate(0, -120) rotate(${-HALF_SEGMENT})`}
                    style={{ pointerEvents: 'none' }}
                  >
                    {segment.label.length > 14 ? segment.label.substring(0, 14) + '…' : segment.label}
                  </text>
                  {/* Icon */}
                  <text
                    x="250"
                    y="250"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="28"
                    fontFamily="system-ui, sans-serif"
                    transform={`rotate(${index * SEGMENT_ANGLE + HALF_SEGMENT} 250 250) translate(0, -80)`}
                    style={{ pointerEvents: 'none' }}
                  >
                    {segment.icon}
                  </text>
                </g>
              );
            })}
            {/* Center circle */}
            <circle cx="250" cy="250" r="50" fill="#1f2937" stroke="#f59e0b" strokeWidth="4" />
            <text x="250" y="250" textAnchor="middle" dominantBaseline="middle" fill="#f59e0b" fontSize="20" fontWeight="bold" fontFamily="system-ui, sans-serif">
              SPIN
            </text>
          </svg>

          {/* Pointer */}
          <motion.div
            ref={pointerRef}
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 w-0 h-0 border-l-10 border-r-10 border-transparent border-t-20 border-gray-800 filter drop-shadow(0 4px 8px rgba(0,0,0,0.3))"
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
            style={{ transformOrigin: 'center bottom' }}
          />
        </div>

        {/* Spin Button */}
        <Button
          onClick={spinWheel}
          disabled={isSpinning}
          size="touch"
          variant="gold"
          className="mt-6 w-full max-w-xs"
        >
          {isSpinning ? (
            <>
              <svg className="animate-spin w-8 h-8" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Spinning...</span>
            </>
          ) : (
            <>
              <RotateCcw className="w-8 h-8" />
              <span>Spin the Wheel!</span>
            </>
          )}
        </Button>

        {/* Spin counter */}
        <div className="mt-4 text-center text-gray-500 text-sm">
          Spins this session: <span className="font-bold text-gray-900">{spinCount}</span>
        </div>
      </div>

      {/* Current Team Indicator */}
      <motion.div
        className={cn(
          'px-6 py-3 rounded-xl font-bold text-lg shadow-lg',
          'bg-gradient-to-r', 
          currentTeam?.id === 'red' ? 'from-red-500 to-red-700' : 'from-green-500 to-green-700',
          'text-white'
        )}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Current Turn: {currentTeam?.name} <span className="ml-2 px-2 py-0.5 bg-white/30 rounded">{currentTeam?.score} pts</span>
      </motion.div>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && result && (
          <Modal
            isOpen={true}
            onClose={() => {}}
            title={result.icon + ' ' + result.label}
            size="lg"
            showClose={false}
          >
            <div className="text-center space-y-6">
              <motion.div
                className={cn(
                  'w-32 h-32 mx-auto rounded-2xl flex items-center justify-center text-5xl shadow-xl',
                  'bg-gradient-to-br', 
                  result.type === 'bonus' ? 'from-amber-400 to-amber-600' :
                  result.type === 'penalty' ? 'from-gray-500 to-gray-700' :
                  'from-red-500 to-red-700'
                )}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200 }}
              >
                {result.icon}
              </motion.div>

              <div className="space-y-3">
                <p className="text-xl font-semibold text-gray-900">{result.label}</p>
                <p className="text-gray-600 text-lg">{result.type === 'challenge' ? 'Complete this challenge to earn points!' : 
                  result.type === 'bonus' ? `Earned ${result.points} bonus points!` :
                  result.type === 'penalty' ? "It's now the other team's turn!" : ''}</p>
              </div>

              {result.type === 'challenge' && (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-gray-700">
                    <span className="font-semibold">{currentTeam?.name}</span>, complete the challenge to earn{' '}
                    <span className="font-bold text-amber-600">+{result.points} points</span>!
                  </p>
                </div>
              )}

              <Button
                onClick={handleResultAction}
                size="touch"
                variant={result.type === 'penalty' ? 'secondary' : 'gold'}
                fullWidth
                className="text-xl"
              >
                {result.type === 'penalty' ? 'Next Team\'s Turn' : 'Claim Points'}
              </Button>

              <Button
                onClick={handleSpinAgain}
                size="touch"
                variant="outline"
                fullWidth
              >
                <RotateCcw className="w-6 h-6 mr-2" />
                Spin Again
              </Button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <Confetti trigger={confettiTrigger} />

      {/* Legend */}
      <motion.div
        className="mt-8 w-full max-w-[600px] hidden lg:block"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">Wheel Segments</h3>
        <div className="grid grid-cols-2 gap-3">
          {WHEEL_SEGMENTS.map((segment) => (
            <div
              key={segment.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold text-white"
                style={{ backgroundColor: segment.color }}
              >
                {segment.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{segment.label}</p>
                <p className="text-sm text-gray-500 capitalize">{segment.type} {segment.points > 0 ? `• ${segment.points > 0 ? '+' : ''}${segment.points} pts` : ''}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}