'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Clock, CheckCircle, XCircle, Lightbulb, ArrowLeft, ArrowRight, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Confetti } from '@/components/ui/Confetti';
import { useApp } from '@/context/AppContext';
import { soundManager } from '@/lib/sound';
import { SCRAMBLE_WORDS } from '@/lib/constants';
import { shuffleArray, addScore, formatTime, cn } from '@/lib/utils';

export function ScrambleGame() {
  const { state, teams, dispatch } = useApp();
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameStatus, setGameStatus] = useState<'playing' | 'correct' | 'wrong' | 'timeup'>('playing');
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [wordsPlayed, setWordsPlayed] = useState(0);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wordIndicesRef = useRef<number[]>([]);

  const currentTeam = teams.find(t => t.id === state.activeTeam);
  const currentWord = SCRAMBLE_WORDS[wordIndicesRef.current[currentWordIndex] || 0];

  // Initialize word order
  useEffect(() => {
    wordIndicesRef.current = shuffleArray(
      Array.from({ length: SCRAMBLE_WORDS.length }, (_, i) => i)
    );
    setCurrentWordIndex(0);
    initializeRound();
  }, []);

  const initializeRound = useCallback(() => {
    const word = SCRAMBLE_WORDS[wordIndicesRef.current[currentWordIndex]];
    if (!word) return;

    const letters = word.word.split('');
    const scrambled = shuffleArray([...letters]);
    
    setScrambledLetters(scrambled);
    setSelectedIndices([]);
    setUserAnswer('');
    setTimeLeft(state.settings.gameTimers.scramble);
    setGameStatus('playing');
    setShowResult(false);
  }, [currentWordIndex, state.settings.gameTimers.scramble]);

  // Timer
  useEffect(() => {
    if (gameStatus !== 'playing') return;
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameStatus('timeup');
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus]);

  const handleLetterClick = (index: number) => {
    if (gameStatus !== 'playing') return;
    if (selectedIndices.includes(index)) return;

    soundManager.play('click');
    setSelectedIndices(prev => [...prev, index]);
    setUserAnswer(prev => prev + scrambledLetters[index]);
  };

  const handleRemoveLast = () => {
    if (gameStatus !== 'playing') return;
    if (selectedIndices.length === 0) return;

    soundManager.play('click');
    setSelectedIndices(prev => prev.slice(0, -1));
    setUserAnswer(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (gameStatus !== 'playing') return;
    soundManager.play('click');
    setSelectedIndices([]);
    setUserAnswer('');
  };

  const handleShuffle = () => {
    if (gameStatus !== 'playing') return;
    soundManager.play('pop');
    const shuffled = shuffleArray([...scrambledLetters]);
    setScrambledLetters(shuffled);
    setSelectedIndices([]);
    setUserAnswer('');
  };

  const handleSubmit = () => {
    if (gameStatus !== 'playing') return;
    
    const word = SCRAMBLE_WORDS[wordIndicesRef.current[currentWordIndex]];
    if (!word) return;

    const isCorrect = userAnswer.toUpperCase() === word.word;
    
    if (isCorrect) {
      soundManager.play('correct');
      const points = state.settings.pointValues.scrambleCorrect;
      addScore(state.activeTeam, points);
      setScore(prev => prev + points);
      setGameStatus('correct');
      setConfettiTrigger(c => c + 1);
    } else {
      soundManager.play('wrong');
      setGameStatus('wrong');
    }
    
    setWordsPlayed(prev => prev + 1);
    setShowResult(true);
  };

  const handleNextWord = () => {
    const nextIndex = currentWordIndex + 1;
    if (nextIndex >= wordIndicesRef.current.length) {
      // Game complete - switch team
      dispatch({ type: 'SET_ACTIVE_TEAM', payload: state.activeTeam === 'red' ? 'green' : 'red' });
      setCurrentWordIndex(0);
      wordIndicesRef.current = shuffleArray(
        Array.from({ length: SCRAMBLE_WORDS.length }, (_, i) => i)
      );
    } else {
      setCurrentWordIndex(nextIndex);
    }
    initializeRound();
  };

  const handleSwitchTeam = () => {
    dispatch({ type: 'SET_ACTIVE_TEAM', payload: state.activeTeam === 'red' ? 'green' : 'red' });
    setCurrentWordIndex(0);
    wordIndicesRef.current = shuffleArray(
      Array.from({ length: SCRAMBLE_WORDS.length }, (_, i) => i)
    );
    initializeRound();
  };

  const handleRestart = () => {
    setScore(0);
    setWordsPlayed(0);
    setCurrentWordIndex(0);
    wordIndicesRef.current = shuffleArray(
      Array.from({ length: SCRAMBLE_WORDS.length }, (_, i) => i)
    );
    initializeRound();
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Game Info Bar */}
      <motion.div
        className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 p-4 bg-white rounded-2xl border-2 border-gray-200 shadow-lg"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-4 text-center flex-1">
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
            <CheckCircle className="w-5 h-5" />
            <span className="font-mono text-xl font-bold text-gray-900">{score}</span>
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

      {/* Word Display */}
      <motion.div
        className="w-full max-w-4xl mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 sm:p-8 shadow-lg text-center">
          <p className="text-sm text-gray-500 mb-4 font-medium uppercase tracking-wide">
            Word {wordsPlayed + 1} • {currentWord?.difficulty.toUpperCase()} • {currentWord?.word.length} letters
          </p>
          
          <div className="flex flex-wrap justify-center gap-3 mb-6 min-h-[80px] items-center">
            {userAnswer.split('').map((letter, index) => (
              <motion.div
                key={index}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-gray-300 flex items-center justify-center font-black text-2xl sm:text-3xl text-gray-900 shadow-md"
                initial={{ opacity: 0, scale: 0.5, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: index * 0.05, type: 'spring', damping: 15, stiffness: 200 }}
                exit={{ opacity: 0, scale: 0.5, y: -20 }}
              >
                {letter}
              </motion.div>
            ))}
            {userAnswer.length < (currentWord?.word.length || 0) && (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gray-50 border-2 border-dashed border-gray-300 flex items-center justify-center">
                <span className="text-gray-300 text-2xl">?</span>
              </div>
            )}
          </div>

          {/* Scrambled Letters */}
          <div className="flex flex-wrap justify-center gap-2">
            {scrambledLetters.map((letter, index) => {
              const isUsed = selectedIndices.includes(index);
              return (
                <motion.button
                  key={index}
                  onClick={() => handleLetterClick(index)}
                  disabled={gameStatus !== 'playing' || isUsed}
                  className={cn(
                    'w-14 h-14 sm:w-16 sm:h-16 rounded-xl font-black text-xl sm:text-2xl touch-manipulation shadow-md transition-all',
                    'bg-gradient-to-br from-white to-gray-100 border-2',
                    isUsed 
                      ? 'border-green-400 bg-green-50 text-green-700 cursor-default' 
                      : 'border-gray-300 text-gray-900 hover:border-amber-400 hover:shadow-lg active:scale-95'
                  )}
                  whileTap={{ scale: 0.9 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  {letter}
                </motion.button>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              onClick={handleRemoveLast}
              disabled={gameStatus !== 'playing' || selectedIndices.length === 0}
              variant="outline"
              size="lg"
              className="hidden sm:flex"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Undo
            </Button>
            <Button
              onClick={handleClear}
              disabled={gameStatus !== 'playing' || selectedIndices.length === 0}
              variant="secondary"
              size="lg"
            >
              Clear
            </Button>
            <Button
              onClick={handleShuffle}
              disabled={gameStatus !== 'playing'}
              variant="outline"
              size="lg"
            >
              <Shuffle className="w-5 h-5 mr-2" />
              Shuffle
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={gameStatus !== 'playing' || userAnswer.length !== currentWord?.word.length}
              variant="gold"
              size="touch"
              className="text-lg"
            >
              <CheckCircle className="w-6 h-6 mr-2" />
              Submit
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Hint */}
      <motion.div
        className="w-full max-w-4xl mb-6 p-4 bg-amber-50 border-2 border-amber-200 rounded-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center gap-3 text-amber-800">
          <Lightbulb className="w-6 h-6 flex-shrink-0" />
          <div>
            <p className="font-semibold">Hint:</p>
            <p className="text-sm">{currentWord?.hint || 'Think of Christmas-related words!'}</p>
          </div>
        </div>
      </motion.div>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && currentWord && (
          <Modal
            isOpen={true}
            onClose={() => {}}
            title={gameStatus === 'correct' ? '✅ Correct!' : gameStatus === 'wrong' ? '❌ Not Quite' : '⏰ Time\'s Up!'}
            size="lg"
            showClose={false}
          >
            <div className="text-center space-y-6">
              <motion.div
                className={cn(
                  'w-28 h-28 mx-auto rounded-full flex items-center justify-center text-5xl shadow-xl',
                  gameStatus === 'correct' 
                    ? 'bg-gradient-to-br from-green-500 to-green-700 animate-pulse-glow' 
                    : 'bg-gradient-to-br from-rose-500 to-rose-700'
                )}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200 }}
              >
                {gameStatus === 'correct' ? <CheckCircle className="w-14 h-14 text-white" /> : <XCircle className="w-14 h-14 text-white" />}
              </motion.div>

              <div className="space-y-3">
                {gameStatus === 'correct' ? (
                  <>
                    <p className="text-2xl font-bold text-gray-900">Well Done!</p>
                    <p className="text-gray-600 text-lg">
                      The word was <span className="font-bold text-2xl text-green-600">{currentWord.word}</span>
                    </p>
                    <p className="text-xl font-bold text-amber-600">
                      +{state.settings.pointValues.scrambleCorrect} points for {currentTeam?.name}!
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-gray-900">
                      {gameStatus === 'wrong' ? 'Incorrect Answer' : 'Time Expired'}
                    </p>
                    <p className="text-gray-600 text-lg">
                      The correct word was <span className="font-bold text-2xl text-red-600">{currentWord.word}</span>
                    </p>
                    <p className="text-xl font-bold text-amber-600">
                      {currentTeam?.name} earns 0 points this round.
                    </p>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button onClick={handleNextWord} size="touch" variant="gold" fullWidth className="text-xl">
                  Next Word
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