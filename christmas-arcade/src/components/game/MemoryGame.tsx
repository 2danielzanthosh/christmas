'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Clock, Target, Brain, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Confetti } from '@/components/ui/Confetti';
import { useApp } from '@/context/AppContext';
import { soundManager } from '@/lib/sound';
import { MEMORY_EMOJIS } from '@/lib/constants';
import { shuffleArray, addScore, formatTime, cn } from '@/lib/utils';

const PAIRS_COUNT = 8;
const FLIP_DELAY = 800;

export function MemoryGame() {
  const { state, teams, dispatch } = useApp();
  const [cards, setCards] = useState<string[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedIndices, setMatchedIndices] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [matches, setMatches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [gameStatus, setGameStatus] = useState<'idle' | 'playing' | 'won' | 'lost'>('idle');
  const [showResult, setShowResult] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const flipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentTeam = teams.find(t => t.id === state.activeTeam);
  const otherTeam = teams.find(t => t.id !== state.activeTeam);

  // Initialize game
  const initializeGame = useCallback(() => {
    const shuffled = shuffleArray([...MEMORY_EMOJIS]);
    setCards(shuffled);
    setFlippedIndices([]);
    setMatchedIndices([]);
    setAttempts(0);
    setMatches(0);
    setTimeLeft(state.settings.gameTimers.memory);
    setGameStatus('playing');
    setShowResult(false);
  }, [state.settings.gameTimers.memory]);

  // Initialize on mount
  useEffect(() => {
    initializeGame();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
    };
  }, [initializeGame]);

  // Timer
  useEffect(() => {
    if (gameStatus !== 'playing') return;
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameStatus('lost');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus]);

  // Check for match
  useEffect(() => {
    if (flippedIndices.length !== 2) return;

    const [first, second] = flippedIndices;
    
    flipTimeoutRef.current = setTimeout(() => {
      if (cards[first] === cards[second]) {
        // Match!
        soundManager.play('cardMatch');
        setMatchedIndices(prev => [...prev, first, second]);
        setMatches(prev => prev + 1);
        
        // Award points
        const points = state.settings.pointValues.memoryMatch;
        addScore(state.activeTeam, points);
        
        if (matches + 1 >= PAIRS_COUNT) {
          setGameStatus('won');
          soundManager.play('victory');
          setConfettiTrigger(c => c + 1);
          setShowResult(true);
        }
      } else {
        // No match
        soundManager.play('wrong');
        setFlippedIndices([]);
      }
      setAttempts(prev => prev + 1);
    }, FLIP_DELAY);
  }, [flippedIndices, cards, matches, state.activeTeam, state.settings.pointValues.memoryMatch]);

  const handleCardClick = (index: number) => {
    if (gameStatus !== 'playing') return;
    if (flippedIndices.includes(index)) return;
    if (matchedIndices.includes(index)) return;
    if (flippedIndices.length >= 2) return;

    soundManager.play('cardFlip');
    setFlippedIndices(prev => [...prev, index]);
  };

  const handleRestart = () => {
    initializeGame();
  };

  const handleSwitchTeam = () => {
    dispatch({ type: 'SET_ACTIVE_TEAM', payload: state.activeTeam === 'red' ? 'green' : 'red' });
    initializeGame();
  };

  const getCardStyle = (index: number) => {
    const isFlipped = flippedIndices.includes(index) || matchedIndices.includes(index);
    const isMatched = matchedIndices.includes(index);
    
    return {
      transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
      opacity: isMatched && gameStatus === 'won' ? 1 : 1,
    };
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Game Info Bar */}
      <motion.div
        className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 p-4 bg-white rounded-2xl border-2 border-gray-200 shadow-lg"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-6 text-center flex-1">
          <div className={cn(
            'px-4 py-2 rounded-xl font-bold',
            'bg-gradient-to-r', 
            currentTeam?.id === 'red' ? 'from-red-500 to-red-700' : 'from-green-500 to-green-700',
            'text-white'
          )}>
            {currentTeam?.name}'s Turn
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-5 h-5" />
            <span className="font-mono text-xl font-bold text-gray-900">{formatTime(timeLeft)}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Target className="w-5 h-5" />
            <span className="font-mono text-xl font-bold text-gray-900">{matches}/{PAIRS_COUNT}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Brain className="w-5 h-5" />
            <span className="font-mono text-xl font-bold text-gray-900">{attempts}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRestart} size="lg">
            <RotateCcw className="w-5 h-5 mr-2" />
            Restart
          </Button>
          <Button variant="secondary" onClick={handleSwitchTeam} size="lg">
            Switch Team
          </Button>
        </div>
      </motion.div>

      {/* Game Board */}
      <motion.div
        className="w-full max-w-4xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <div 
          className="game-grid game-grid-4 aspect-square bg-gray-100 rounded-2xl p-4 gap-3"
          role="grid"
          aria-label="Memory game board"
        >
          {cards.map((emoji, index) => {
            const isFlipped = flippedIndices.includes(index);
            const isMatched = matchedIndices.includes(index);
            
            return (
              <motion.button
                key={index}
                onClick={() => handleCardClick(index)}
                disabled={gameStatus !== 'playing' || isFlipped || isMatched}
                className={cn(
                  'relative aspect-square rounded-xl overflow-hidden shadow-md touch-manipulation',
                  'perspective-1000',
                  isMatched && 'ring-4 ring-amber-400 ring-offset-2',
                  isFlipped && !isMatched && 'ring-2 ring-red-400'
                )}
                style={{
                  transformStyle: 'preserve-3d',
                  transform: isFlipped || isMatched ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
                whileTap={{ scale: 0.95 }}
                role="gridcell"
                aria-label={isMatched ? `Matched: ${emoji}` : isFlipped ? `Flipped: ${emoji}` : 'Face down card'}
              >
                {/* Card Back */}
                <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center border-2 border-red-400">
                  <div className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">🎁</div>
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width%3D%2220%22 height%3D%2220%22 viewBox%3D%220 0 20 20%22 xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath d%3D%22M10 0L10 20M0 10L20 10%22 stroke%3D%22white%22 stroke-width%3D%220.5%22 stroke-opacity%3D%220.1%22/%3E%3C/svg%3E')] opacity-30" />
                </div>

                {/* Card Front */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white flex items-center justify-center border-2 border-gray-200">
                  <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">{emoji}</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Instructions */}
      <motion.p
        className="mt-6 text-center text-gray-500 text-lg max-w-2xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Tap two cards to reveal them. Find all {PAIRS_COUNT} matching pairs before time runs out!
        Each match earns <span className="font-bold text-amber-600">+{state.settings.pointValues.memoryMatch} points</span> for your team.
      </motion.p>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && (
          <Modal
            isOpen={true}
            onClose={() => {}}
            title={gameStatus === 'won' ? '🎉 Memory Master!' : '⏰ Time\'s Up!'}
            size="lg"
            showClose={false}
          >
            <div className="text-center space-y-6">
              <motion.div
                className={cn(
                  'w-28 h-28 mx-auto rounded-full flex items-center justify-center text-5xl shadow-xl',
                  gameStatus === 'won' 
                    ? 'bg-gradient-to-br from-amber-400 to-amber-600 animate-pulse-glow' 
                    : 'bg-gradient-to-br from-gray-500 to-gray-700'
                )}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200 }}
              >
                {gameStatus === 'won' ? <Trophy className="w-14 h-14 text-white" /> : <Clock className="w-14 h-14 text-white" />}
              </motion.div>

              <div className="space-y-3">
                {gameStatus === 'won' ? (
                  <>
                    <p className="text-2xl font-bold text-gray-900">Perfect Match!</p>
                    <p className="text-gray-600 text-lg">
                      {currentTeam?.name} found all pairs in <span className="font-bold">{attempts} attempts</span>!
                    </p>
                    <p className="text-xl font-bold text-amber-600">
                      +{matches * state.settings.pointValues.memoryMatch} points earned!
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-gray-900">Time Ran Out</p>
                    <p className="text-gray-600 text-lg">
                      {currentTeam?.name} found {matches} out of {PAIRS_COUNT} pairs.
                    </p>
                    <p className="text-xl font-bold text-amber-600">
                      +{matches * state.settings.pointValues.memoryMatch} points earned!
                    </p>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button onClick={handleRestart} size="touch" variant="gold" fullWidth>
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Play Again
                </Button>
                <Button onClick={handleSwitchTeam} size="touch" variant="outline" fullWidth>
                  Switch Team
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <Confetti trigger={confettiTrigger} />
    </div>
  );
}