'use client';

import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, RotateCcw, Volume2, VolumeX, Fullscreen, Maximize2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useFullscreen } from '@/hooks/useFullscreen';
import { Button } from '@/components/ui/Button';
import { ScoreDisplay } from '@/components/ui/ScoreDisplay';
import { cn } from '@/lib/utils';

interface GameLayoutProps {
  children: ReactNode;
  title: string;
  description?: string;
  showTeamSelector?: boolean;
  activeTeam?: 'red' | 'green';
  onTeamChange?: (team: 'red' | 'green') => void;
  extraActions?: ReactNode;
}

export function GameLayout({
  children,
  title,
  description,
  showTeamSelector = true,
  activeTeam,
  onTeamChange,
  extraActions,
}: GameLayoutProps) {
  const { state, teams, dispatch } = useApp();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const currentTeam = activeTeam || state.activeTeam;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Game Header */}
      <header className="relative z-10 sticky top-0 bg-white/95 backdrop-blur-md border-b-2 border-gray-200 shadow-lg px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Back button & title */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Link
                href="/"
                className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors touch-manipulation"
                aria-label="Back to arcade"
              >
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 truncate">{title}</h1>
                {description && (
                  <p className="text-sm text-gray-500 truncate">{description}</p>
                )}
              </div>
            </div>

            {/* Right side: Team selector, scores, fullscreen */}
            <div className="flex items-center gap-3 flex-wrap">
              {showTeamSelector && (
                <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-1 hidden sm:flex">
                  {teams.map((team) => (
                    <button
                      key={team.id}
                      onClick={() => onTeamChange?.(team.id)}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 touch-manipulation',
                        currentTeam === team.id
                          ? 'bg-white text-gray-900 shadow-md'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                      )}
                      aria-pressed={currentTeam === team.id}
                    >
                      <span
                        className={cn(
                          'w-3 h-3 rounded-full',
                          team.id === 'red' ? 'bg-red-500' : 'bg-green-500'
                        )}
                      />
                      <span>{team.name}</span>
                    </button>
                  ))}
                </div>
              )}

              <ScoreDisplay compact />

              {extraActions}

              {/* Sound toggle */}
              <Button
                variant="outline"
                size="touch"
                onClick={() => dispatch({ type: 'SET_SETTINGS', payload: { soundEnabled: !state.settings.soundEnabled } })}
                aria-label={state.settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
                className="hidden sm:flex"
              >
                {state.settings.soundEnabled ? (
                  <Volume2 className="w-6 h-6" />
                ) : (
                  <VolumeX className="w-6 h-6" />
                )}
              </Button>

              {/* Fullscreen toggle */}
              <Button
                variant="outline"
                size="touch"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="hidden sm:flex"
              >
                {isFullscreen ? (
                  <Maximize2 className="w-6 h-6" />
                ) : (
                  <Fullscreen className="w-6 h-6" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Game Content */}
      <main className="flex-1 flex flex-col overflow-auto pb-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto w-full flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}