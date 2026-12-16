'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function Footer() {
  const pathname = usePathname();

  return (
    <footer className="relative z-10 bg-gray-900 border-t-2 border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-white/80">
            <span className="text-2xl">🎄</span>
            <span className="font-bold text-lg bg-gradient-to-r from-red-400 via-amber-400 to-green-400 bg-clip-text text-transparent">
              Christmas Classroom Arcade 2026
            </span>
          </div>
          
          <nav className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors touch-manipulation',
                pathname === '/' 
                  ? 'bg-red-600 text-white' 
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              )}
            >
              🏠 Arcade
            </Link>
            <Link
              href="/leaderboard"
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors touch-manipulation',
                pathname === '/leaderboard'
                  ? 'bg-amber-500 text-gray-900'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              )}
            >
              🏆 Leaderboard
            </Link>
            <Link
              href="/admin"
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors touch-manipulation',
                pathname === '/admin'
                  ? 'bg-green-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              )}
            >
              ⚙️ Admin
            </Link>
          </nav>

          <div className="text-center text-gray-500 text-sm">
            <p>Made with ❤️ for classroom celebrations</p>
            <p className="text-xs text-gray-600 mt-1">Touchscreen optimized • Fullscreen ready</p>
          </div>
        </div>
      </div>
      
      {/* Bottom decorative bar */}
      <div className="h-2 bg-gradient-to-r from-green-600 via-amber-500 to-red-600" />
    </footer>
  );
}