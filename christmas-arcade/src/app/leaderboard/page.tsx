'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Crown, Medal, Star, RotateCcw, Sparkles, CheckCircle, PartyPopper } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Confetti } from '@/components/ui/Confetti';
import { useApp } from '@/context/AppContext';
import { soundManager } from '@/lib/sound';
import { STORAGE_KEYS } from '@/lib/constants';
import { cn, getScores, resetScores } from '@/lib/utils';

export default function LeaderboardPage() {
  const { state, teams, dispatch } = useApp();
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [showFireworks, setShowFireworks] = useState(false);
  const [animating, setAnimating] = useState(false);

  const teamRed = teams[0];
  const teamGreen = teams[1];
  const winner = state.scores.teamRed > state.scores.teamGreen ? 'red' : 
                 state.scores.teamGreen > state.scores.teamRed ? 'green' : null;
  const isTie = state.scores.teamRed === state.scores.teamGreen && (state.scores.teamRed > 0 || state.scores.teamGreen > 0);

  // Trigger celebration on mount if there's a winner
  useEffect(() => {
    if (winner && (state.scores.teamRed > 0 || state.scores.teamGreen > 0)) {
      setTimeout(() => {
        setConfettiTrigger(c => c + 1);
        soundManager.play('victory');
        setShowFireworks(true);
        setAnimating(true);
      }, 500);
    }
  }, [winner, state.scores.teamRed, state.scores.teamGreen]);

  const handleReset = () => {
    if (confirm('Reset all scores? This will clear the leaderboard for a new championship!')) {
      dispatch({ type: 'RESET_SCORES' });
      setShowFireworks(false);
      setAnimating(false);
    }
  };

  const handleNewChampionship = () => {
    if (confirm('Start a new championship? This will reset all scores and student selections.')) {
      dispatch({ type: 'RESET_SCORES' });
      // Also reset student selections
      state.settings.students.forEach(student => {
        dispatch({ 
          type: 'UPDATE_STUDENT', 
          payload: { ...student, selected: false } 
        });
      });
      setShowFireworks(false);
      setAnimating(false);
    }
  };

  const getMedal = (rank: number) => {
    switch (rank) {
      case 1: return <Medal className="w-8 h-8 text-amber-500" />;
      case 2: return <Medal className="w-8 h-8 text-gray-400" />;
      case 3: return <Medal className="w-8 h-8 text-amber-700" />;
      default: return <Star className="w-8 h-8 text-gray-300" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <motion.div
        className="relative mx-4 sm:mx-6 lg:mx-8 mt-6 mb-4 overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 p-6 sm:p-8 shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width%3D%2260%22 height%3D%2260%22 viewBox%3D%220 0 60 60%22 xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath d%3D%22M30 0L30 60M0 30L60 30%22 stroke%3D%22white%22 stroke-width%3D%220.5%22 stroke-opacity%3D%220.1%22/%3E%3C/svg%3E')] opacity-20" />
        
        <AnimatePresence mode="wait">
          {winner && !isTie && (
            <motion.div
              key="winner-banner"
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.3 }}
              className="relative z-10 text-center"
            >
              <motion.div
                className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 mb-4"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Trophy className="w-8 h-8 text-white" />
                <span className="text-xl font-black text-white">CHAMPIONS!</span>
                <Trophy className="w-8 h-8 text-white" />
              </motion.div>
              
              <motion.h2
                className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                {teams.find(t => t.id === winner)?.name} Wins!
              </motion.h2>
              
              <motion.p
                className="text-lg sm:text-xl text-white/90"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {state.scores[winner === 'red' ? 'teamRed' : 'teamGreen']} points • Victory achieved!
              </motion.p>
            </motion.div>
          )}
          
          {isTie && (
            <motion.div
              key="tie-banner"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative z-10 text-center"
            >
              <motion.div
                className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 mb-4"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Trophy className="w-8 h-8 text-white" />
                <span className="text-xl font-black text-white">IT'S A TIE!</span>
                <Trophy className="w-8 h-8 text-white" />
              </motion.div>
              
              <motion.h2
                className="text-3xl sm:text-4xl font-black text-white mb-2"
              >
                Both Teams Tied at {state.scores.teamRed} Points!
              </motion.h2>
              
              <motion.p className="text-lg text-white/90">
                What a spectacular competition! Everyone's a winner! 🎉
              </motion.p>
            </motion.div>
          )}

          {!winner && state.scores.teamRed === 0 && state.scores.teamGreen === 0 && (
            <div key="no-scores" className="relative z-10 text-center">
              <Trophy className="w-16 h-16 mx-auto text-white/30 mb-4" />
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-2">
                Christmas Championship 2026
              </h2>
              <p className="text-lg text-white/80">
                Play games to earn points and climb the leaderboard!
              </p>
            </div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Score Cards */}
      <section className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {teams.map((team, index) => {
              const isWinner = winner === team.id;
              const score = team.id === 'red' ? state.scores.teamRed : state.scores.teamGreen;
              
              return (
                <motion.article
                  key={team.id}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.2 + index * 0.1, duration: 0.5 }}
                  className={cn(
                    'relative rounded-3xl p-6 sm:p-8 shadow-xl border-4 overflow-hidden',
                    'bg-gradient-to-br',
                    team.id === 'red' 
                      ? 'from-red-500 via-red-600 to-red-800 border-red-400' 
                      : 'from-green-500 via-green-600 to-green-800 border-green-400'
                  )}
                >
                  {/* Winner crown */}
                  <AnimatePresence>
                    {isWinner && !isTie && (
                      <motion.div
                        key="crown"
                        initial={{ opacity: 0, scale: 0, rotate: -180 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0, y: [0, -10, 0] }}
                        exit={{ opacity: 0, scale: 0 }}
                        className="absolute -top-6 left-1/2 -translate-x-1/2"
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Crown className="w-20 h-20 text-amber-400 filter drop-shadow-lg" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Background decorations */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <motion.div
                        key={i}
                        className="absolute text-4xl opacity-20"
                        style={{
                          left: `${10 + i * 15}%`,
                          top: `${10 + i * 10}%`,
                        }}
                        animate={{ 
                          y: [0, -20, 0],
                          rotate: [0, 10, -10, 0],
                        }}
                        transition={{ duration: 3, delay: i * 0.3, repeat: Infinity }}
                      >
                        {'🎄🎅🦌🎁⭐'.split('')[i - 1]}
                      </motion.div>
                    ))}
                  </div>

                  <div className="relative z-10 text-center">
                    <div className="flex items-center justify-center gap-3 mb-4">
                      <span className="text-4xl sm:text-5xl">{team.id === 'red' ? '🎄' : '🎅'}</span>
                      <h3 className="text-2xl sm:text-3xl font-black text-white">{team.name}</h3>
                    </div>
                    
                    <motion.div
                      className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white mb-4"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', damping: 15, stiffness: 100, delay: 0.3 }}
                    >
                      {score}
                    </motion.div>
                    
                    <p className="text-white/80 text-lg font-medium uppercase tracking-wider">
                      POINTS
                    </p>

                    {/* Team stats */}
                    <div className="mt-6 grid grid-cols-3 gap-4 text-white/90">
                      <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3">
                        <p className="text-2xl font-black">{team.students.length}</p>
                        <p className="text-sm">Students</p>
                      </div>
                      <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3">
                        <p className="text-2xl font-black">{team.students.filter(s => s.selected).length}</p>
                        <p className="text-sm">Completed</p>
                      </div>
                      <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3">
                        <p className="text-2xl font-black">{team.students.filter(s => !s.selected).length}</p>
                        <p className="text-sm">Remaining</p>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Action Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Button onClick={handleNewChampionship} variant="danger" size="touch" className="text-lg">
              <RotateCcw className="w-6 h-6 mr-2" />
              New Championship
            </Button>
            <Button onClick={handleReset} variant="outline" size="touch" className="text-lg border-rose-300 text-rose-600 hover:bg-rose-50">
              <PartyPopper className="w-6 h-6 mr-2" />
              Reset Scores Only
            </Button>
          </motion.div>

          {/* Detailed Breakdown */}
          <motion.div
            className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {teams.map((team) => (
              <div key={team.id} className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg overflow-hidden">
                <div className={cn(
                  'px-6 py-4 font-bold text-white',
                  team.id === 'red' ? 'bg-gradient-to-r from-red-500 to-red-700' : 'bg-gradient-to-r from-green-500 to-green-700'
                )}>
                  {team.name} - Student Progress
                </div>
                <div className="p-4 max-h-96 overflow-y-auto">
                  {team.students.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No students assigned</p>
                  ) : (
                    <div className="space-y-2">
                      {team.students.map((student) => (
                        <motion.div
                          key={student.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.02 }}
                          className={cn(
                            'flex items-center justify-between p-3 rounded-xl transition-colors',
                            student.selected ? 'bg-green-50 border border-green-200' : 'bg-gray-50 hover:bg-gray-100'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              'w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm',
                              team.id === 'red' ? 'bg-red-500' : 'bg-green-500'
                            )}>
                              {team.id === 'red' ? 'R' : 'G'}
                            </div>
                            <span className={cn(
                              'font-medium',
                              student.selected ? 'text-green-700 line-through' : 'text-gray-700'
                            )}>
                              {student.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {student.selected && (
                              <span className="flex items-center gap-1 text-green-600 font-semibold text-sm">
                                <CheckCircle className="w-4 h-4" />
                                Done
                              </span>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <Confetti trigger={confettiTrigger} />
      
      {/* Fireworks effect */}
      {showFireworks && (
        <Confetti 
          trigger={confettiTrigger} 
          options={{
            particleCount: 300,
            spread: 160,
            origin: { y: 0.3 },
            colors: ['#DC2626', '#16A34A', '#F59E0B', '#FFFFFF', '#EC4899', '#8B5CF6', '#3B82F6'],
            shapes: ['circle', 'square', 'star'],
            scalar: 1.5,
            gravity: 0.8,
            ticks: 300,
          }} 
        />
      )}
    </div>
  );
}