'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Circle, 
  Brain, 
  Scissors, 
  Pencil, 
  UserCheck, 
  Target 
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { GameId } from '@/types';

const games = [
  {
    id: 'wheel',
    title: 'Spin the Christmas Wheel',
    description: 'Spin the festive wheel for challenges, bonus points, and surprises!',
    icon: Circle,
    color: 'from-red-500 to-red-700',
    borderColor: 'border-red-400',
    emoji: '🎡',
    stats: '10 Segments',
  },
  {
    id: 'memory',
    title: 'Christmas Memory Challenge',
    description: 'Match pairs of festive cards in this classic memory game.',
    icon: Brain,
    color: 'from-green-500 to-green-700',
    borderColor: 'border-green-400',
    emoji: '🧠',
    stats: '16 Cards',
  },
  {
    id: 'scramble',
    title: 'Unscramble the Christmas Word',
    description: 'Rearrange letters to reveal hidden Christmas words.',
    icon: Scissors,
    color: 'from-amber-500 to-amber-700',
    borderColor: 'border-amber-400',
    emoji: '🔤',
    stats: '40+ Words',
  },
  {
    id: 'pictionary',
    title: 'Christmas Pictionary',
    description: 'Draw and guess festive words on the digital canvas.',
    icon: Pencil,
    color: 'from-purple-500 to-purple-700',
    borderColor: 'border-purple-400',
    emoji: '🎨',
    stats: '20 Words',
  },
  {
    id: 'student-picker',
    title: 'Random Student Challenge',
    description: 'Pick a random student for fun Christmas challenges!',
    icon: UserCheck,
    color: 'from-pink-500 to-pink-700',
    borderColor: 'border-pink-400',
    emoji: '🎲',
    stats: '35 Students',
  },
  {
    id: 'pin-tail',
    title: 'Pin the Tail on the Reindeer',
    description: 'Drag the tail to the perfect spot on Rudolph!',
    icon: Target,
    color: 'from-orange-500 to-orange-700',
    borderColor: 'border-orange-400',
    emoji: '🦌',
    stats: 'Accuracy Game',
  },
];

export default function HomePage() {
  const { state, dispatch } = useApp();

  const handleGameClick = (gameId: string) => {
    dispatch({ type: 'SET_CURRENT_GAME', payload: gameId as GameId });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Welcome Banner */}
      <motion.div
        className="relative mx-4 sm:mx-6 lg:mx-8 mt-6 mb-4 overflow-hidden rounded-3xl bg-gradient-to-r from-red-600 via-amber-500 to-green-600 p-6 sm:p-8 shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width%3D%2260%22 height%3D%2260%22 viewBox%3D%220 0 60 60%22 xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath d%3D%22M30 0L30 60M0 30L60 30%22 stroke%3D%22white%22 stroke-width%3D%220.5%22 stroke-opacity%3D%220.1%22/%3E%3C/svg%3E')] opacity-30" />
        <div className="relative flex flex-col sm:flex-row items-center justify-between gap-4 text-white">
          <div className="text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-black mb-2">Welcome to Christmas Arcade 2026!</h2>
            <p className="text-lg sm:text-xl opacity-90 max-w-2xl">
              Choose a game below and let the festive competition begin!
            </p>
          </div>
          <motion.div
            className="flex items-center gap-4 p-4 bg-white/20 backdrop-blur-sm rounded-2xl border border-white/30"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-4xl">🎄</span>
            <div className="text-right">
              <div className="text-sm opacity-80">Team Red</div>
              <div className="text-3xl font-black">{state.scores.teamRed}</div>
            </div>
            <span className="text-2xl font-black px-2">VS</span>
            <div className="text-right">
              <div className="text-sm opacity-80">Team Green</div>
              <div className="text-3xl font-black">{state.scores.teamGreen}</div>
            </div>
            <span className="text-4xl">🎅</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Game Grid */}
      <section className="flex-1 px-4 sm:px-6 lg:px-8 py-4 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {games.map((game, index) => (
              <motion.article
                key={game.id}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.15 + index * 0.08 }}
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'relative group christmas-card bg-white rounded-3xl border-4 shadow-xl overflow-hidden',
                  'hover:shadow-2xl transition-all duration-300',
                  game.borderColor
                )}
              >
                {/* Top accent bar */}
                <div className={cn('h-3 bg-gradient-to-r', game.color)} />
                
                <Link
                  href={`/game/${game.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleGameClick(game.id);
                  }}
                  className="block p-6 h-full focus:outline-none"
                >
                  {/* Icon Area */}
                  <div className="relative mb-6">
                    <div className={cn(
                      'w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-2xl flex items-center justify-center shadow-lg',
                      'bg-gradient-to-br', game.color
                    )}>
                      <span className="text-5xl sm:text-6xl drop-shadow-lg">{game.emoji}</span>
                    </div>
                    
                    {/* Floating particles */}
                    <div className="absolute inset-0 pointer-events-none">
                      {[1, 2, 3].map((i) => (
                        <motion.span
                          key={i}
                          className="absolute text-2xl"
                          style={{
                            left: `${10 + i * 25}%`,
                            top: `${15 + i * 20}%`,
                          }}
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: [0.6, 0.3, 0.6], scale: [0.8, 1, 0.8] }}
                          transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
                        >
                          {'❄️⭐🎁'.split('')[i - 1]}
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="text-center">
                    <h3 className="text-xl sm:text-2xl font-black text-gray-900 mb-3 group-hover:text-red-600 transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-gray-600 mb-4 leading-relaxed min-h-[3.5rem]">
                      {game.description}
                    </p>
                    
                    {/* Stats badge */}
                    <div className="mb-6">
                      <span className={cn(
                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold',
                        'bg-gray-100 text-gray-700 border border-gray-200'
                      )}>
                        <span className="w-2 h-2 rounded-full bg-current" />
                        {game.stats}
                      </span>
                    </div>

                    {/* Play Button */}
                    <Button
                      variant="primary"
                      size="touch"
                      fullWidth
                      className={cn(
                        'group-hover:scale-105 transition-transform',
                        'bg-gradient-to-r', game.color.replace('from-', 'from-').replace('to-', 'to-'),
                        'hover:from-red-700 hover:to-red-800'
                      )}
                      style={{
                        background: `linear-gradient(135deg, ${game.color.replace('from-', '').replace('to-', '').split(' ')[0]}, ${game.color.replace('from-', '').replace('to-', '').split(' ')[1]})`
                      }}
                    >
                      <span className="relative z-10">Play Game</span>
                      <motion.span
                        className="absolute right-6 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform"
                      >
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </motion.span>
                    </Button>
                  </div>
                </Link>

                {/* Corner decoration */}
                <div className="absolute top-4 right-4 w-12 h-12 bg-gradient-to-br from-white/20 to-transparent rounded-full blur-xl" />
                <div className="absolute bottom-4 left-4 w-16 h-16 bg-gradient-to-tr from-white/10 to-transparent rounded-full blur-xl" />
              </motion.article>
            ))}
          </div>

          {/* Quick Actions */}
          <motion.div
            className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <Link href="/leaderboard" className="group">
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-2xl border-2 border-gray-200 p-6 text-center shadow-lg hover:shadow-xl hover:border-amber-300 transition-all duration-300"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-1">Leaderboard</h4>
                <p className="text-gray-600">View rankings & celebrate winners</p>
              </motion.div>
            </Link>

            <Link href="/admin" className="group">
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-2xl border-2 border-gray-200 p-6 text-center shadow-lg hover:shadow-xl hover:border-green-300 transition-all duration-300"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-1">Admin Panel</h4>
                <p className="text-gray-600">Manage students, teams & settings</p>
              </motion.div>
            </Link>

            <button
              onClick={() => {
                if (confirm('Reset all scores? This cannot be undone.')) {
                  dispatch({ type: 'RESET_SCORES' });
                }
              }}
              className="group"
            >
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-2xl border-2 border-gray-200 p-6 text-center shadow-lg hover:shadow-xl hover:border-rose-300 transition-all duration-300"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-1">Reset Scores</h4>
                <p className="text-gray-600">Start fresh for a new game</p>
              </motion.div>
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}