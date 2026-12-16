'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Clock, Eye, EyeOff, Palette, Eraser, Trash2, CheckCircle, XCircle, Minus, Plus, Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Confetti } from '@/components/ui/Confetti';
import { useApp } from '@/context/AppContext';
import { soundManager } from '@/lib/sound';
import { PICTIONARY_WORDS } from '@/lib/constants';
import { shuffleArray, addScore, formatTime, getRandomElement, cn } from '@/lib/utils';

const BRUSH_SIZES = [3, 8, 15, 25];
const COLORS = [
  '#000000', '#DC2626', '#16A34A', '#F59E0B', '#3B82F6', 
  '#8B5CF6', '#EC4899', '#EF4444', '#F97316', '#84CC16',
  '#FFFFFF'
];

export function PictionaryGame() {
  const { state, teams, dispatch } = useApp();
  const [currentWord, setCurrentWord] = useState<typeof PICTIONARY_WORDS[0] | null>(null);
  const [timeLeft, setTimeLeft] = useState(90);
  const [gameStatus, setGameStatus] = useState<'drawing' | 'guessing' | 'correct' | 'wrong' | 'timeup'>('drawing');
  const [showWord, setShowWord] = useState(true);
  const [showResult, setShowResult] = useState(false);
  const [brushSize, setBrushSize] = useState(8);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [isEraser, setIsEraser] = useState(false);
  const [drawingMode, setDrawingMode] = useState<'draw' | 'erase'>('draw');
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [score, setScore] = useState(0);
  const [roundsPlayed, setRoundsPlayed] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wordsUsedRef = useRef<Set<number>>(new Set());

  const currentTeam = teams.find(t => t.id === state.activeTeam);
  const otherTeam = teams.find(t => t.id !== state.activeTeam);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctxRef.current = ctx;
    
    // Set canvas size
    const rect = canvas.parentElement?.getBoundingClientRect();
    if (rect) {
      canvas.width = rect.width;
      canvas.height = Math.min(rect.width * 0.75, 500);
    }

    // Drawing settings
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = brushSize;

    // Draw background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Handle resize
    const handleResize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        canvas.width = rect.width;
        canvas.height = Math.min(rect.width * 0.75, 500);
        ctx.putImageData(imageData, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [brushSize, currentColor]);

  // Initialize game
  useEffect(() => {
    pickNewWord();
  }, []);

  // Timer
  useEffect(() => {
    if (gameStatus !== 'drawing' && gameStatus !== 'guessing') return;
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameStatus('timeup');
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus]);

  const pickNewWord = () => {
    const availableIndices = PICTIONARY_WORDS
      .map((_, i) => i)
      .filter(i => !wordsUsedRef.current.has(i));
    
    if (availableIndices.length === 0) {
      wordsUsedRef.current.clear();
      pickNewWord();
      return;
    }

    const randomIndex = getRandomElement(availableIndices);
    wordsUsedRef.current.add(randomIndex);
    setCurrentWord(PICTIONARY_WORDS[randomIndex]);
    setShowWord(true);
    setTimeLeft(state.settings.gameTimers.pictionary);
    setGameStatus('drawing');
    setShowResult(false);
    clearCanvas();
  };

  const clearCanvas = () => {
    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const getCanvasPoint = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    
    let clientX: number, clientY: number;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (gameStatus !== 'drawing') return;
    isDrawingRef.current = true;
    lastPointRef.current = getCanvasPoint(e);
    e.preventDefault();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current || gameStatus !== 'drawing') return;
    
    const ctx = ctxRef.current;
    if (!ctx) return;

    const currentPoint = getCanvasPoint(e);
    const lastPoint = lastPointRef.current;
    
    if (!lastPoint) return;

    ctx.beginPath();
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(currentPoint.x, currentPoint.y);
    
    if (isEraser || drawingMode === 'erase') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = brushSize * 2;
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = brushSize;
      ctx.globalCompositeOperation = 'source-over';
    }
    
    ctx.stroke();
    lastPointRef.current = currentPoint;
    e.preventDefault();
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleGuessCorrect = () => {
    if (gameStatus !== 'guessing') return;
    
    soundManager.play('correct');
    const points = state.settings.pointValues.pictionaryCorrect;
    addScore(state.activeTeam, points);
    setScore(prev => prev + points);
    setGameStatus('correct');
    setConfettiTrigger(c => c + 1);
    setShowResult(true);
  };

  const handleGuessWrong = () => {
    if (gameStatus !== 'guessing') return;
    
    soundManager.play('wrong');
    setGameStatus('wrong');
    setShowResult(true);
  };

  const handleTimeUp = () => {
    soundManager.play('wrong');
    setGameStatus('timeup');
    setShowResult(true);
  };

  const handleNextRound = () => {
    setRoundsPlayed(prev => prev + 1);
    pickNewWord();
  };

  const handleSwitchTeam = () => {
    dispatch({ type: 'SET_ACTIVE_TEAM', payload: state.activeTeam === 'red' ? 'green' : 'red' });
    wordsUsedRef.current.clear();
    pickNewWord();
  };

  const handleRestart = () => {
    setScore(0);
    setRoundsPlayed(0);
    wordsUsedRef.current.clear();
    pickNewWord();
  };

  const toggleWordVisibility = () => {
    setShowWord(prev => !prev);
    soundManager.play('pop');
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement('a');
    link.download = `pictionary-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Game Info Bar */}
      <motion.div
        className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4 mb-4 p-4 bg-white rounded-2xl border-2 border-gray-200 shadow-lg"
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
            {gameStatus === 'drawing' ? `${currentTeam?.name} Drawing` : `${otherTeam?.name} Guessing`}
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
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={handleRestart} size="lg">
            <RotateCcw className="w-5 h-5 mr-2" />
            Restart
          </Button>
          <Button variant="secondary" onClick={handleSwitchTeam} size="lg">
            Switch Team
          </Button>
        </div>
      </motion.div>

      {/* Canvas Area */}
      <motion.div
        className="w-full max-w-5xl mb-6 relative"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        {/* Word Display (for drawer) */}
        <AnimatePresence mode="wait">
          {(gameStatus === 'drawing' || showWord) && currentWord && (
            <motion.div
              key="word-display"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-4 p-4 bg-gradient-to-r from-amber-50 to-amber-100 border-2 border-amber-300 rounded-xl text-center"
            >
              <div className="flex items-center justify-center gap-3 mb-2">
                <span className="text-3xl">{currentWord.emoji}</span>
                <div>
                  <p className="text-sm text-amber-800 font-medium">Secret Word (Drawer Only)</p>
                  <p className="text-2xl font-black text-amber-900">{currentWord.word}</p>
                  <p className="text-xs text-amber-700">{currentWord.category}</p>
                </div>
              </div>
              <Button
                onClick={toggleWordVisibility}
                variant="outline"
                size="sm"
                className="w-auto"
              >
                {showWord ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                {showWord ? 'Hide Word' : 'Show Word'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Canvas */}
        <div className="relative bg-white rounded-2xl border-4 border-gray-200 shadow-xl overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-auto block touch-none drawing-canvas"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            style={{ touchAction: 'none' }}
          />
          
          {/* Drawing Tools Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white/95 to-transparent backdrop-blur-sm border-t border-gray-200">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-4">
              {/* Brush Size */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">Size:</span>
                {BRUSH_SIZES.map(size => (
                  <button
                    key={size}
                    onClick={() => { setBrushSize(size); soundManager.play('click'); }}
                    className={cn(
                      'w-10 h-10 rounded-xl transition-all touch-manipulation',
                      brushSize === size
                        ? 'ring-4 ring-amber-400 ring-offset-2 shadow-lg'
                        : 'hover:ring-2 hover:ring-gray-300'
                    )}
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${currentColor}, ${currentColor})`,
                      backgroundSize: `${size * 2}px ${size * 2}px`,
                    }}
                    aria-label={`Brush size ${size}`}
                  />
                ))}
              </div>

              {/* Colors */}
              <div className="flex items-center gap-2 border-x border-gray-300 px-4">
                <span className="text-sm font-medium text-gray-600">Color:</span>
                {COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => { 
                      setCurrentColor(color); 
                      setIsEraser(false); 
                      setDrawingMode('draw');
                      soundManager.play('click'); 
                    }}
                    className={cn(
                      'w-10 h-10 rounded-xl border-2 transition-all touch-manipulation',
                      currentColor === color && !isEraser
                        ? 'ring-4 ring-amber-400 ring-offset-2 shadow-lg scale-110'
                        : 'hover:scale-110 border-transparent'
                    )}
                    style={{ backgroundColor: color }}
                    aria-label={`Color ${color}`}
                  />
                ))}
              </div>

              {/* Tools */}
              <div className="flex items-center gap-2 border-x border-gray-300 px-4">
                <Button
                  onClick={() => { setIsEraser(!isEraser); setDrawingMode(isEraser ? 'draw' : 'erase'); soundManager.play('click'); }}
                  variant={isEraser ? 'gold' : 'outline'}
                  size="lg"
                  className="gap-1"
                >
                  <Eraser className="w-5 h-5" />
                  <span className="hidden sm:inline">{isEraser ? 'Eraser' : 'Draw'}</span>
                </Button>
                <Button
                  onClick={clearCanvas}
                  variant="outline"
                  size="lg"
                  className="gap-1"
                >
                  <Trash2 className="w-5 h-5" />
                  <span className="hidden sm:inline">Clear</span>
                </Button>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Button
                  onClick={downloadCanvas}
                  variant="outline"
                  size="lg"
                >
                  <Download className="w-5 h-5" />
                </Button>
                {(gameStatus === 'drawing' || gameStatus === 'guessing') && (
                  <Button
                    onClick={() => setGameStatus('guessing')}
                    variant="gold"
                    size="touch"
                    disabled={gameStatus !== 'drawing'}
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Done Drawing
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Guessing Controls */}
      <AnimatePresence mode="wait">
        {gameStatus === 'guessing' && (
          <motion.div
            key="guess-controls"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-5xl mb-6 p-6 bg-white rounded-2xl border-2 border-gray-200 shadow-lg text-center"
          >
            <p className="text-xl font-bold text-gray-900 mb-4">
              {otherTeam?.name}, what is the drawing?
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button onClick={handleGuessCorrect} variant="gold" size="touch" className="text-xl min-w-[200px]">
                <CheckCircle className="w-6 h-6 mr-2" />
                Correct!
              </Button>
              <Button onClick={handleGuessWrong} variant="danger" size="touch" className="text-xl min-w-[200px]">
                <XCircle className="w-6 h-6 mr-2" />
                Wrong
              </Button>
            </div>
            <p className="mt-4 text-gray-500">
              Award <span className="font-bold text-amber-600">+{state.settings.pointValues.pictionaryCorrect} points</span> for correct guess
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && currentWord && (
          <Modal
            isOpen={true}
            onClose={() => {}}
            title={gameStatus === 'correct' ? '🎨 Correct Guess!' : gameStatus === 'wrong' ? '❌ Wrong Guess' : '⏰ Time\'s Up!'}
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
                <p className="text-2xl font-bold text-gray-900">
                  The word was: <span className={`text-3xl ${gameStatus === 'correct' ? 'text-green-600' : 'text-red-600'}`}>{currentWord.word}</span>
                </p>
                {gameStatus === 'correct' && (
                  <p className="text-xl font-bold text-amber-600">
                    +{state.settings.pointValues.pictionaryCorrect} points for {currentTeam?.name}!
                  </p>
                )}
                {gameStatus === 'wrong' && (
                  <p className="text-xl font-bold text-rose-600">
                    No points awarded.
                  </p>
                )}
                {gameStatus === 'timeup' && (
                  <p className="text-xl font-bold text-rose-600">
                    Time ran out! The word was <span className="text-red-600">{currentWord.word}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button onClick={handleNextRound} size="touch" variant="gold" fullWidth className="text-xl">
                  Next Round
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