'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, Trophy, RotateCcw } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScoreDisplay } from './ScoreDisplay';
import { Button } from './Button';
import { useFullscreen } from '@/hooks/useFullscreen';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();
  const { state, dispatch } = useApp();
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const navItems = [
    { href: '/', label: 'Arcade', icon: Home },
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/admin', label: 'Admin', icon: Settings },
  ];

  return (
    <header className="relative z-10 sticky top-0 bg-white/95 backdrop-blur-md border-b-2 border-gray-200 shadow-lg">
      {/* Top decorative bar */}
      <div className="h-2 bg-gradient-to-r from-red-600 via-amber-500 to-green-600" />
      
      <div className="px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Left: Title */}
            <Link href="/" className="flex items-center gap-3 group" aria-label="Christmas Classroom Arcade 2026">
              <motion.div
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform duration-300"
                whileHover={{ rotate: 6, scale: 1.1 }}
              >
                <span className="text-3xl">🎄</span>
              </motion.div>
              <div className="hidden sm:block">
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-red-600 via-amber-500 to-green-600 bg-clip-text text-transparent">
                  Christmas Arcade
                </h1>
                <p className="text-sm text-gray-500 font-medium">Classroom Edition 2026</p>
              </div>
            </Link>

            {/* Center: Score Display */}
            <div className="flex-1 flex justify-center">
              <ScoreDisplay />
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3">
              <nav className="hidden md:flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 touch-manipulation',
                        isActive
                          ? 'bg-white text-gray-900 shadow-md'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Fullscreen toggle */}
              <Button
                variant="outline"
                size="touch"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="hidden sm:flex"
              >
                {isFullscreen ? (
                  <RotateCcw className="w-6 h-6" />
                ) : (
                  <span className="w-6 h-6 border-2 border-current rounded-lg" />
                )}
              </Button>

              {/* Mobile menu button */}
              <Button
                variant="outline"
                size="touch"
                onClick={() => dispatch({ type: 'TOGGLE_ADMIN_PANEL' })}
                className="md:hidden"
                aria-label="Open menu"
              >
                <Settings className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}