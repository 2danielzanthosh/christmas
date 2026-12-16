'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export function ScoreDisplay({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { state, teams } = useApp();

  return (
    <motion.div
      className={cn(
        'flex items-center gap-4 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 rounded-2xl shadow-xl',
        'px-6 py-3',
        compact && 'px-4 py-2',
        className
      )}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
    >
      {teams.map((team) => (
        <motion.div
          key={team.id}
          className={cn(
            'flex flex-col items-center min-w-[140px]',
            compact && 'min-w-[100px]'
          )}
          whileHover={{ scale: 1.02 }}
        >
          <div className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-white shadow-lg',
            team.id === 'red' 
              ? 'bg-gradient-to-r from-red-600 to-red-800 border-2 border-red-400'
              : 'bg-gradient-to-r from-green-600 to-green-800 border-2 border-green-400'
          )}>
            <span className="text-lg sm:text-xl">{team.name}</span>
          </div>
          <motion.div
            className={cn(
              'text-4xl sm:text-5xl md:text-6xl font-black tabular-nums',
              'bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent',
              'filter drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
              compact && 'text-2xl sm:text-3xl'
            )}
            animate={{ 
              scale: [1, 1.1, 1],
              textShadow: ['0 0 0 transparent', '0 0 20px rgba(251,191,36,0.8)', '0 0 0 transparent']
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {team.id === 'red' ? state.scores.teamRed : state.scores.teamGreen}
          </motion.div>
          <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">
            POINTS
          </div>
        </motion.div>
      ))}
      
      {/* VS Divider */}
      <div className="hidden md:flex flex-col items-center justify-center px-4">
        <div className="w-1 h-16 bg-gradient-to-b from-transparent via-gray-600 to-transparent rounded-full" />
        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-2">VS</span>
      </div>
    </motion.div>
  );
}

export function CompactScoreDisplay() {
  const { state, teams } = useApp();

  return (
    <div className="flex items-center gap-3 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 rounded-xl shadow-lg px-4 py-2">
      {teams.map((team) => (
        <div key={team.id} className="flex items-center gap-2">
          <div className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs shadow-md',
            team.id === 'red' 
              ? 'bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-300'
              : 'bg-gradient-to-br from-green-500 to-green-700 border-2 border-green-300'
          )}>
            {team.id === 'red' ? 'R' : 'G'}
          </div>
          <span className="text-lg font-black bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
            {team.id === 'red' ? state.scores.teamRed : state.scores.teamGreen}
          </span>
        </div>
      ))}
    </div>
  );
}