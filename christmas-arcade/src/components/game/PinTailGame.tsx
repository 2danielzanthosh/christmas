'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Target, Trophy, UserCheck, Star, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Confetti } from '@/components/ui/Confetti';
import { useApp } from '@/context/AppContext';
import { soundManager } from '@/lib/sound';
import { addScore, calculateDistance, generateId, cn } from '@/lib/utils';

interface TailAttempt {
  id: string;
  studentName: string;
  team: 'red' | 'green';
  distance: number;
  score: number;
  timestamp: number;
}

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 500;
// Target position (relative to canvas) - where the tail should go
const TARGET_POSITION = { x: 520, y: 280 };

export function PinTailGame() {
  const { state, teams, dispatch } = useApp();
  const [attempts, setAttempts] = useState<TailAttempt[]>([]);
  const [currentStudent, setCurrentStudent] = useState<string>('');
  const [currentTeam, setCurrentTeam] = useState<'red' | 'green'>('red');
  const [tailPosition, setTailPosition] = useState<{ x: number; y: number } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [lastAttempt, setLastAttempt] = useState<TailAttempt | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [challengeMode, setChallengeMode] = useState(false);
  const [targetOffset, setTargetOffset] = useState({ x: 0, y: 0 });
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tailImageRef = useRef<HTMLImageElement>(null);

  const teamData = teams.find(t => t.id === currentTeam);
  const otherTeam = teams.find(t => t.id !== currentTeam);
  const sortedAttempts = [...attempts].sort((a, b) => a.distance - b.distance);

  // Load tail image
  useEffect(() => {
    const img = new Image();
    img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzAgMTAgQzIwIDAgMCAyMCAwIDMwIFMxMCA2MCAzMCA2MCA2MCA0MCA2MCAzMCBDNjAgMjAgNDAgMCAzMCAxMCBaIiBmaWxsPSIjREMyNjI2IiBzdHJva2U9IiM5OTEzMTMiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMCAyMCBMMzAgNDAiIHN0cm9rZT0iIzk5MTMxMyIgc3Ryb2tlLXdpZHRoPSIxLjUiLz48L3N2Zz4=';
    tailImageRef.current = img;
  }, []);

  // Draw reindeer on canvas
  const drawReindeer = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    
    // Background
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#fef3c7');
    gradient.addColorStop(1, '#fde68a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Snow on ground
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, height - 30);
    ctx.bezierCurveTo(width * 0.2, height - 50, width * 0.5, height - 40, width * 0.8, height - 55);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Snowflakes
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 20; i++) {
      const x = (i * 37 + Date.now() * 0.01) % width;
      const y = (i * 23 + Date.now() * 0.005) % (height * 0.6);
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const scale = Math.min(width / 600, height / 500);
    const cx = width / 2;
    const cy = height / 2 + 20;

    // Body
    ctx.fillStyle = '#8B5E3C';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 100 * scale, 70 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#6B4226';
    ctx.lineWidth = 12 * scale;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 40 * scale, cy + 50 * scale);
      ctx.lineTo(cx + i * 40 * scale + (i === 0 ? 0 : i * 10 * scale), cy + 110 * scale);
      ctx.stroke();
    }

    // Hooves
    ctx.fillStyle = '#3D2214';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 40 * scale + (i === 0 ? 0 : i * 10 * scale), cy + 115 * scale, 12 * scale, 8 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neck
    ctx.fillStyle = '#8B5E3C';
    ctx.beginPath();
    ctx.moveTo(cx + 80 * scale, cy - 20 * scale);
    ctx.lineTo(cx + 140 * scale, cy - 80 * scale);
    ctx.lineTo(cx + 160 * scale, cy - 70 * scale);
    ctx.lineTo(cx + 100 * scale, cy - 10 * scale);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = '#A0522D';
    ctx.beginPath();
    ctx.ellipse(cx + 150 * scale, cy - 90 * scale, 50 * scale, 40 * scale, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Snout
    ctx.fillStyle = '#8B5E3C';
    ctx.beginPath();
    ctx.ellipse(cx + 185 * scale, cy - 85 * scale, 25 * scale, 15 * scale, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(cx + 200 * scale, cy - 88 * scale, 8 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#1F2937';
    ctx.beginPath();
    ctx.arc(cx + 155 * scale, cy - 105 * scale, 6 * scale, 0, Math.PI * 2);
    ctx.fill();

    // White eye highlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx + 157 * scale, cy - 107 * scale, 2 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Ear
    ctx.fillStyle = '#A0522D';
    ctx.beginPath();
    ctx.moveTo(cx + 130 * scale, cy - 120 * scale);
    ctx.lineTo(cx + 120 * scale, cy - 150 * scale);
    ctx.lineTo(cx + 140 * scale, cy - 130 * scale);
    ctx.closePath();
    ctx.fill();

    // Antlers
    ctx.strokeStyle = '#3D2214';
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = 'round';
    
    // Left antler
    ctx.beginPath();
    ctx.moveTo(cx + 135 * scale, cy - 125 * scale);
    ctx.lineTo(cx + 115 * scale, cy - 165 * scale);
    ctx.lineTo(cx + 105 * scale, cy - 180 * scale);
    ctx.moveTo(cx + 115 * scale, cy - 165 * scale);
    ctx.lineTo(cx + 125 * scale, cy - 160 * scale);
    ctx.stroke();

    // Right antler
    ctx.beginPath();
    ctx.moveTo(cx + 145 * scale, cy - 120 * scale);
    ctx.lineTo(cx + 160 * scale, cy - 160 * scale);
    ctx.lineTo(cx + 170 * scale, cy - 175 * scale);
    ctx.moveTo(cx + 160 * scale, cy - 160 * scale);
    ctx.lineTo(cx + 150 * scale, cy - 155 * scale);
    ctx.stroke();

    // Bell on neck
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(cx + 90 * scale, cy + 10 * scale, 8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2 * scale;
    ctx.stroke();

    // Target indicator (where tail should be)
    const targetX = cx - 100 * scale + TARGET_POSITION.x * scale / 3;
    const targetY = cy + TARGET_POSITION.y * scale / 3 - 50;
    
    // Pulsing target
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.5)';
    ctx.lineWidth = 2 * scale;
    ctx.setLineDash([5 * scale, 5 * scale]);
    ctx.lineDashOffset = Date.now() * 0.01;
    
    for (let r = 10; r <= 30; r += 10) {
      ctx.beginPath();
      ctx.arc(targetX, targetY, r * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Draw existing attempts
    attempts.forEach((attempt, index) => {
      const attemptX = attempt.distance < 9999 ? (attempt as any).x * scale : 0;
      const attemptY = attempt.distance < 9999 ? (attempt as any).y * scale : 0;
      
      if (attempt.distance < 9999) {
        // Tail
        if (tailImageRef.current && tailImageRef.current.complete) {
          ctx.save();
          ctx.translate(attemptX, attemptY);
          ctx.rotate(-0.5);
          ctx.drawImage(tailImageRef.current, -15 * scale, -15 * scale, 30 * scale, 30 * scale);
          ctx.restore();
        } else {
          // Fallback tail
          ctx.fillStyle = attempt.team === 'red' ? '#DC2626' : '#16A34A';
          ctx.beginPath();
          ctx.moveTo(attemptX, attemptY);
          ctx.lineTo(attemptX - 15 * scale, attemptY - 20 * scale);
          ctx.lineTo(attemptX + 15 * scale, attemptY - 20 * scale);
          ctx.closePath();
          ctx.fill();
        }

        // Label
        ctx.fillStyle = attempt.team === 'red' ? '#DC2626' : '#16A34A';
        ctx.font = `bold ${10 * scale}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(`${attempt.studentName} (${Math.round(attempt.distance)}px)`, attemptX, attemptY - 25 * scale);
      }
    });

    // Draw current tail being positioned
    if (tailPosition && isDragging) {
      const currentX = tailPosition.x * scale;
      const currentY = tailPosition.y * scale;
      
      if (tailImageRef.current && tailImageRef.current.complete) {
        ctx.save();
        ctx.translate(currentX, currentY);
        ctx.rotate(-0.5);
        ctx.globalAlpha = 0.8;
        ctx.drawImage(tailImageRef.current, -15 * scale, -15 * scale, 30 * scale, 30 * scale);
        ctx.restore();
      } else {
        ctx.fillStyle = currentTeam === 'red' ? 'rgba(220, 38, 38, 0.8)' : 'rgba(22, 163, 74, 0.8)';
        ctx.beginPath();
        ctx.moveTo(currentX, currentY);
        ctx.lineTo(currentX - 15 * scale, currentY - 20 * scale);
        ctx.lineTo(currentX + 15 * scale, currentY - 20 * scale);
        ctx.closePath();
        ctx.fill();
      }
    }
  }, [attempts, tailPosition, isDragging, currentTeam]);

  // Handle canvas click/touch
  const handleCanvasInteraction = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (showResult) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    
    let clientX: number, clientY: number;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Clamp to canvas
    const clampedX = Math.max(0, Math.min(x, canvas.width));
    const clampedY = Math.max(0, Math.min(y, canvas.height));

    if ('type' in e && e.type === 'mousedown' || 'touches' in e) {
      setIsDragging(true);
      setTailPosition({ x: clampedX, y: clampedY });
    } else if ('type' in e && (e.type === 'mousemove' || e.type === 'touchmove')) {
      if (isDragging) {
        setTailPosition({ x: clampedX, y: clampedY });
      }
    }
  };

  const handleDrop = () => {
    if (!tailPosition || !currentStudent.trim()) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Calculate distance from target
    const scale = Math.min(canvas.width / 600, canvas.height / 500);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 20;
    const targetX = cx - 100 * scale + TARGET_POSITION.x * scale / 3;
    const targetY = cy + TARGET_POSITION.y * scale / 3 - 50;
    
    const distance = calculateDistance(tailPosition.x, tailPosition.y, targetX, targetY);
    
    // Score based on accuracy (max 100 points for perfect)
    const maxDistance = Math.sqrt(canvas.width ** 2 + canvas.height ** 2);
    const accuracy = Math.max(0, 1 - distance / (maxDistance * 0.5));
    const score = Math.round(accuracy * state.settings.pointValues.pinTailAccuracy);
    
    const attempt: TailAttempt = {
      id: generateId(),
      studentName: currentStudent,
      team: currentTeam,
      distance,
      score,
      timestamp: Date.now(),
    };

    // Add x,y for rendering
    (attempt as any).x = tailPosition.x;
    (attempt as any).y = tailPosition.y;

    setAttempts(prev => [...prev, attempt]);
    setLastAttempt(attempt);
    
    if (score > 0) {
      addScore(currentTeam, score);
      soundManager.play('correct');
      setConfettiTrigger(c => c + 1);
    } else {
      soundManager.play('wrong');
    }
    
    setShowResult(true);
    setIsDragging(false);
    setTailPosition(null);
    setCurrentStudent('');
  };

  const handleMouseUp = () => {
    if (isDragging) {
      handleDrop();
    }
    setIsDragging(false);
  };

  const handleNextTurn = () => {
    setShowResult(false);
    setLastAttempt(null);
    setTailPosition(null);
  };

  const handleSwitchTeam = () => {
    const newTeam = currentTeam === 'red' ? 'green' : 'red';
    setCurrentTeam(newTeam);
    setCurrentStudent('');
    setShowResult(false);
    setLastAttempt(null);
  };

  const handleShuffleTarget = () => {
    setChallengeMode(!challengeMode);
    if (challengeMode) {
      setTargetOffset({ x: 0, y: 0 });
    } else {
      const offsetX = (Math.random() - 0.5) * 100;
      const offsetY = (Math.random() - 0.5) * 100;
      setTargetOffset({ x: offsetX, y: offsetY });
    }
    soundManager.play('pop');
  };

  const handleRestart = () => {
    setAttempts([]);
    setCurrentStudent('');
    setShowResult(false);
    setLastAttempt(null);
    setChallengeMode(false);
    setTargetOffset({ x: 0, y: 0 });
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
            currentTeam === 'red' ? 'from-red-500 to-red-700' : 'from-green-500 to-green-700',
            'text-white'
          )}>
            {teamData?.name}'s Turn
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Target className="w-5 h-5" />
            <span className="font-mono text-xl font-bold text-gray-900">{attempts.length} attempts</span>
          </div>
          {lastAttempt && (
            <div className="flex items-center gap-2 text-gray-600">
              <Star className="w-5 h-5" />
              <span className="font-mono text-xl font-bold text-amber-600">+{lastAttempt.score}</span>
            </div>
          )}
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

      {/* Student Name Input */}
      <motion.div
        className="w-full max-w-4xl mb-6 p-4 bg-white rounded-2xl border-2 border-gray-200 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Student Name (Team {currentTeam === 'red' ? 'Red 🎄' : 'Green 🎅'})
        </label>
        <input
          type="text"
          value={currentStudent}
          onChange={(e) => setCurrentStudent(e.target.value.toUpperCase())}
          placeholder="Enter student name..."
          className="w-full px-4 py-3 text-lg font-semibold text-center bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20 touch-manipulation"
          maxLength={20}
          autoComplete="off"
        />
      </motion.div>

      {/* Canvas Game Area */}
      <motion.div
        className="w-full max-w-4xl mb-6 relative"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="relative bg-white rounded-2xl border-4 border-gray-200 shadow-xl overflow-hidden">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="w-full h-auto block reindeer-canvas"
            onMouseDown={handleCanvasInteraction}
            onMouseMove={handleCanvasInteraction}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleCanvasInteraction}
            onTouchMove={handleCanvasInteraction}
            onTouchEnd={handleDrop}
            style={{ touchAction: 'none', cursor: 'crosshair' }}
          />
          
          {/* Instructions overlay */}
          <div className="absolute top-4 left-4 right-4 pointer-events-none">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 text-center text-sm font-medium text-gray-700 shadow-lg max-w-xs mx-auto">
              Drag the tail 🎯 to the reindeer's rear!
            </div>
          </div>

          {/* Challenge mode indicator */}
          {challengeMode && (
            <motion.div
              className="absolute top-4 right-4 bg-rose-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              🎯 Challenge Mode
            </motion.div>
          )}
        </div>

        {/* Controls */}
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Button
            onClick={handleShuffleTarget}
            variant={challengeMode ? 'danger' : 'outline'}
            size="lg"
            className="gap-2"
          >
            <Shuffle className="w-5 h-5" />
            {challengeMode ? 'Normal Mode' : 'Challenge Mode'}
          </Button>
          
          <Button
            onClick={handleDrop}
            disabled={!tailPosition || !currentStudent.trim()}
            variant="gold"
            size="touch"
            className="text-lg"
          >
            <Target className="w-6 h-6 mr-2" />
            Pin the Tail!
          </Button>
        </div>
      </motion.div>

      {/* Leaderboard */}
      <motion.div
        className="w-full max-w-4xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-4 py-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Leaderboard
            </h3>
            <span className="text-sm text-gray-400">{attempts.length} attempts</span>
          </div>
          
          <div className="divide-y divide-gray-200 max-h-64 overflow-y-auto">
            {sortedAttempts.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Target className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p>No attempts yet. Be the first to pin the tail!</p>
              </div>
            ) : (
              sortedAttempts.map((attempt, index) => (
                <motion.div
                  key={attempt.id}
                  className={cn(
                    'px-4 py-3 flex items-center justify-between gap-4 transition-colors',
                    index === 0 ? 'bg-amber-50 border-l-4 border-amber-400' : 'hover:bg-gray-50'
                  )}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0',
                      attempt.team === 'red' ? 'bg-red-500' : 'bg-green-500'
                    )}>
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{attempt.studentName}</p>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <span className={cn('font-medium', attempt.team === 'red' ? 'text-red-600' : 'text-green-600')}>
                          {attempt.team === 'red' ? 'Team Red 🎄' : 'Team Green 🎅'}
                        </span>
                        <span>•</span>
                        <span>{Math.round(attempt.distance)}px off target</span>
                      </p>
                    </div>
                  </div>
                  <div className={cn(
                    'text-xl font-black px-3 py-1 rounded-xl',
                    index === 0 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'
                  )}>
                    +{attempt.score}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </motion.div>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && lastAttempt && (
          <Modal
            isOpen={true}
            onClose={() => {}}
            title={lastAttempt.score > 50 ? '🎯 Bullseye!' : lastAttempt.score > 0 ? '🎯 Good Shot!' : '🎯 Missed!'}
            size="lg"
            showClose={false}
          >
            <div className="text-center space-y-6">
              <motion.div
                className={cn(
                  'w-28 h-28 mx-auto rounded-full flex items-center justify-center text-5xl shadow-xl',
                  lastAttempt.score > 50 
                    ? 'bg-gradient-to-br from-amber-400 to-amber-600 animate-pulse-glow' 
                    : lastAttempt.score > 0
                    ? 'bg-gradient-to-br from-green-500 to-green-700'
                    : 'bg-gradient-to-br from-rose-500 to-rose-700'
                )}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200 }}
              >
                {lastAttempt.score > 50 ? <Trophy className="w-14 h-14 text-white" /> : lastAttempt.score > 0 ? <ArrowUp className="w-14 h-14 text-white" /> : <ArrowDown className="w-14 h-14 text-white" />}
              </motion.div>

              <div className="space-y-3">
                <p className="text-2xl font-bold text-gray-900">{lastAttempt.studentName}</p>
                <p className="text-gray-600 text-lg">
                  {lastAttempt.team === 'red' ? 'Team Red 🎄' : 'Team Green 🎅'}
                </p>
                <p className="text-xl font-bold text-amber-600">
                  Distance: <span className="text-2xl">{Math.round(lastAttempt.distance)}px</span>
                </p>
                <p className="text-2xl font-black text-gray-900">
                  Score: <span className={cn(lastAttempt.score > 0 ? 'text-green-600' : 'text-rose-600')}>+{lastAttempt.score}</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button onClick={handleNextTurn} size="touch" variant="gold" fullWidth className="text-xl">
                  Next Player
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