'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, UserCheck, CheckCircle, XCircle, Gift, Music, Smile, Zap, Star, Trophy, List, Shuffle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Confetti } from '@/components/ui/Confetti';
import { useApp } from '@/context/AppContext';
import { soundManager } from '@/lib/sound';
import { STUDENT_CHALLENGES } from '@/lib/constants';
import { shuffleArray, addScore, generateId, getRandomElement, cn } from '@/lib/utils';

export function StudentPickerGame() {
  const { state, teams, dispatch } = useApp();
  const [availableStudents, setAvailableStudents] = useState<typeof state.settings.students>([]);
  const [selectedStudent, setSelectedStudent] = useState<typeof state.settings.students[0] | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [currentChallenge, setCurrentChallenge] = useState<typeof STUDENT_CHALLENGES[0] | null>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [spinTrigger, setSpinTrigger] = useState(0);
  
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animationFrameRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);

  const currentTeam = teams.find(t => t.id === state.activeTeam);
  const allStudents = state.settings.students;
  const totalStudents = allStudents.length;
  const redStudents = allStudents.filter(s => s.team === 'red').length;
  const greenStudents = allStudents.filter(s => s.team === 'green').length;

  // Initialize available students
  useEffect(() => {
    const unselected = allStudents.filter(s => !s.selected);
    setAvailableStudents(unselected);
    setCompletedCount(allStudents.filter(s => s.selected).length);
  }, [allStudents]);

  const pickRandomStudent = useCallback(async () => {
    if (isSpinning || availableStudents.length === 0) return;
    
    setIsSpinning(true);
    soundManager.play('spin');
    setSpinTrigger(c => c + 1);

    // Dramatic slot machine animation
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    const randomIndex = Math.floor(Math.random() * availableStudents.length);
    const student = availableStudents[randomIndex];
    
    soundManager.play('wheelStop');
    setSelectedStudent(student);
    setCurrentChallenge(getRandomElement(STUDENT_CHALLENGES));
    setShowResult(true);
    setIsSpinning(false);
  }, [availableStudents, isSpinning]);

  const handleChallengeComplete = (success: boolean) => {
    if (!selectedStudent) return;

    if (success) {
      soundManager.play('correct');
      const points = state.settings.pointValues.studentChallenge;
      addScore(selectedStudent.team, points);
      setConfettiTrigger(c => c + 1);
    } else {
      soundManager.play('wrong');
    }

    // Mark student as selected
    dispatch({ 
      type: 'UPDATE_STUDENT', 
      payload: { ...selectedStudent, selected: true } 
    });

    setAvailableStudents(prev => prev.filter(s => s.id !== selectedStudent.id));
    setCompletedCount(prev => prev + 1);
    setShowResult(false);
    setSelectedStudent(null);
    setCurrentChallenge(null);
  };

  const handleReset = () => {
    // Reset all student selections
    allStudents.forEach(student => {
      dispatch({ 
        type: 'UPDATE_STUDENT', 
        payload: { ...student, selected: false } 
      });
    });
    setCompletedCount(0);
    setShowResetConfirm(false);
  };

  const handleShuffle = () => {
    soundManager.play('pop');
    // Just for visual effect
    setSpinTrigger(c => c + 1);
  };

  // Slot machine style animation
  const spinningNames = useRef<string[]>([]);
  useEffect(() => {
    if (allStudents.length > 0) {
      spinningNames.current = shuffleArray(allStudents.map(s => s.name)).slice(0, 20);
    }
  }, [allStudents]);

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
            <UserCheck className="w-5 h-5" />
            <span className="font-mono text-xl font-bold text-gray-900">{completedCount}/{totalStudents}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Gift className="w-5 h-5" />
            <span className="font-mono text-xl font-bold text-gray-900">{availableStudents.length} remaining</span>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={() => setShowResetConfirm(true)} size="lg">
            <RotateCcw className="w-5 h-5 mr-2" />
            Reset All
          </Button>
          <Button variant="secondary" onClick={handleShuffle} size="lg">
            <Shuffle className="w-5 h-5 mr-2" />
            Shuffle
          </Button>
        </div>
      </motion.div>

      {/* Stats Overview */}
      <motion.div
        className="w-full max-w-4xl mb-6 grid grid-cols-3 gap-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="bg-white rounded-xl border-2 border-red-200 p-4 text-center">
          <p className="text-sm text-red-600 font-medium">Team Red</p>
          <p className="text-3xl font-black text-red-700">{redStudents}</p>
          <p className="text-xs text-gray-500">students</p>
        </div>
        <div className="bg-white rounded-xl border-2 border-amber-200 p-4 text-center">
          <p className="text-sm text-amber-600 font-medium">Completed</p>
          <p className="text-3xl font-black text-amber-700">{completedCount}</p>
          <p className="text-xs text-gray-500">students</p>
        </div>
        <div className="bg-white rounded-xl border-2 border-green-200 p-4 text-center">
          <p className="text-sm text-green-600 font-medium">Team Green</p>
          <p className="text-3xl font-black text-green-700">{greenStudents}</p>
          <p className="text-xs text-gray-500">students</p>
        </div>
      </motion.div>

      {/* Slot Machine / Picker */}
      <motion.div
        className="w-full max-w-4xl mb-8 relative"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-3xl p-6 shadow-2xl border-2 border-gray-700 overflow-hidden">
          {/* Decorative lights */}
          <div className="absolute top-4 left-4 right-4 flex justify-center gap-1 pointer-events-none">
            {Array.from({ length: 8 }).map((_, i) => (
              <motion.div
                key={i}
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: ['#DC2626', '#F59E0B', '#16A34A', '#3B82F6', '#8B5CF6', '#EC4899', '#EF4444', '#F97316'][i] }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 0.8, delay: i * 0.1, repeat: Infinity }}
              />
            ))}
          </div>

          {/* Slot Machine Display */}
          <div className="relative h-48 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {/* Center highlight */}
              <div className="absolute left-1/2 -translate-x-1/2 w-64 h-16 bg-white/10 rounded-lg border-2 border-amber-400/50" />
              <div className="absolute left-1/2 -translate-x-1/2 w-64 h-16 bg-gradient-to-r from-transparent via-amber-400/20 to-transparent rounded-lg pointer-events-none" />
            </div>

            {/* Spinning names */}
            <div className="relative z-10 flex items-center gap-4">
              {Array.from({ length: 3 }).map((_, row) => (
                <motion.div
                  key={row}
                  className="flex flex-col items-center gap-1"
                  animate={isSpinning ? { y: [-100, 100] } : { y: 0 }}
                  transition={isSpinning ? { duration: 0.15, repeat: Infinity, ease: 'linear' } : { duration: 0.5 }}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-56 h-12 bg-gray-800/50 rounded-lg flex items-center justify-center text-white font-medium text-sm border border-gray-700 overflow-hidden"
                    >
                      {isSpinning 
                        ? spinningNames.current[(row * 5 + i) % spinningNames.current.length] 
                        : (selectedStudent?.name || '—')}
                    </motion.div>
                  ))}
                </motion.div>
              ))}
            </div>

            {/* Slot machine handle */}
            <motion.div
              className={cn(
                "absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border-2 border-gray-600 flex items-center justify-center touch-manipulation",
                (isSpinning || availableStudents.length === 0) && 'opacity-50 cursor-not-allowed'
              )}
              whileTap={{ scale: 0.9, rotate: -15 }}
              onClick={() => { if (!isSpinning && availableStudents.length > 0) pickRandomStudent(); }}
            >
              <RotateCcw className={cn('w-6 h-6 text-gray-300', isSpinning && 'animate-spin')} />
            </motion.div>
          </div>

          {/* Big Spin Button */}
          <Button
            onClick={pickRandomStudent}
            disabled={isSpinning || availableStudents.length === 0}
            size="touch"
            variant="gold"
            className="mt-6 w-full max-w-md mx-auto text-xl"
          >
            {isSpinning ? (
              <>
                <svg className="animate-spin w-8 h-8 mr-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Spinning...
              </>
            ) : availableStudents.length === 0 ? (
              <>
                <Trophy className="w-8 h-8 mr-3" />
                All Students Picked!
              </>
            ) : (
              <>
                <Gift className="w-8 h-8 mr-3" />
                Pick Random Student
              </>
            )}
          </Button>

          {/* Stats */}
          <div className="mt-4 flex justify-center gap-6 text-gray-300 text-sm">
            <span>🎄 {totalStudents} Total Students</span>
            <span>✅ {completedCount} Completed</span>
            <span>⏳ {availableStudents.length} Remaining</span>
          </div>
        </div>
      </motion.div>

      {/* Student Cards (for reference) */}
      <motion.div
        className="w-full max-w-4xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="bg-white rounded-2xl border-2 border-gray-200 p-4 shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <List className="w-5 h-5 text-amber-600" />
            All Students
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
            {allStudents.map((student) => (
              <motion.div
                key={student.id}
                className={cn(
                  'p-2 rounded-xl text-center text-sm font-medium transition-all',
                  student.selected 
                    ? 'bg-gray-100 text-gray-400 line-through' 
                    : 'bg-gray-50 text-gray-700 hover:bg-amber-50'
                )}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.02 }}
              >
                <div className={cn(
                  'w-8 h-8 mx-auto mb-1 rounded-full flex items-center justify-center text-white text-xs font-bold',
                  student.team === 'red' ? 'bg-red-500' : 'bg-green-500'
                )}>
                  {student.team === 'red' ? 'R' : 'G'}
                </div>
                <div className="truncate">{student.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && selectedStudent && currentChallenge && (
          <Modal
            isOpen={true}
            onClose={() => {}}
            title="🎲 Student Selected!"
            size="lg"
            showClose={false}
          >
            <div className="text-center space-y-6">
              <motion.div
                className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-pink-500 to-pink-700 flex items-center justify-center text-6xl shadow-xl animate-pulse-glow"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200 }}
              >
                {selectedStudent.team === 'red' ? '🎄' : '🎅'}
              </motion.div>

              <motion.div
                className="px-6 py-4 rounded-2xl text-3xl font-black"
                style={{
                  background: selectedStudent.team === 'red' 
                    ? 'linear-gradient(135deg, #DC2626, #F59E0B)' 
                    : 'linear-gradient(135deg, #16A34A, #F59E0B)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.2 }}
              >
                {selectedStudent.name}
              </motion.div>

              <div className={cn(
                'px-4 py-2 rounded-xl font-bold text-white',
                selectedStudent.team === 'red' ? 'bg-red-600' : 'bg-green-600'
              )}>
                {selectedStudent.team === 'red' ? 'Team Red 🎄' : 'Team Green 🎅'}
              </div>

              <div className="p-6 bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-300 rounded-2xl">
                <p className="text-lg font-semibold text-amber-900 mb-3 flex items-center justify-center gap-2">
                  <Gift className="w-5 h-5" />
                  Challenge
                </p>
                <p className="text-2xl font-bold text-amber-800 flex items-center justify-center gap-3">
                  <span className="text-3xl">{currentChallenge.emoji}</span>
                  {currentChallenge.text}
                </p>
              </div>

              <p className="text-gray-600">
                Complete the challenge to earn <span className="font-bold text-amber-600">+{state.settings.pointValues.studentChallenge} points</span>!
              </p>

              <div className="grid grid-cols-2 gap-3">
                <Button 
                  onClick={() => handleChallengeComplete(true)} 
                  size="touch" 
                  variant="gold" 
                  fullWidth 
                  className="text-xl"
                >
                  <CheckCircle className="w-6 h-6 mr-2" />
                  Completed!
                </Button>
                <Button 
                  onClick={() => handleChallengeComplete(false)} 
                  size="touch" 
                  variant="danger" 
                  fullWidth 
                  className="text-xl"
                >
                  <XCircle className="w-6 h-6 mr-2" />
                  Pass
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={handleReset}
        title="⚠️ Reset All Students?"
        message="This will mark all 35 students as available for selection again. This action cannot be undone."
        confirmText="Reset All"
        cancelText="Cancel"
        variant="danger"
      />

      <Confetti trigger={confettiTrigger} />
    </div>
  );
}