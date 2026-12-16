'use client';

import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';

export const dynamic = 'force-dynamic';
import { GameLayout } from '@/components/game/GameLayout';
import { WheelGame } from '@/components/game/WheelGame';
import { MemoryGame } from '@/components/game/MemoryGame';
import { ScrambleGame } from '@/components/game/ScrambleGame';
import { PictionaryGame } from '@/components/game/PictionaryGame';
import { StudentPickerGame } from '@/components/game/StudentPickerGame';
import { PinTailGame } from '@/components/game/PinTailGame';
import { useApp } from '@/context/AppContext';
import { GameId } from '@/types';

const gameConfigs: Record<string, { title: string; description: string }> = {
  wheel: {
    title: 'Spin the Christmas Wheel',
    description: 'Spin for challenges, bonus points, and festive surprises!',
  },
  memory: {
    title: 'Christmas Memory Challenge',
    description: 'Match pairs of festive cards in this classic memory game.',
  },
  scramble: {
    title: 'Unscramble the Christmas Word',
    description: 'Rearrange letters to reveal hidden Christmas words.',
  },
  pictionary: {
    title: 'Christmas Pictionary',
    description: 'Draw and guess festive words on the digital canvas.',
  },
  'student-picker': {
    title: 'Random Student Challenge',
    description: 'Pick a random student for fun Christmas challenges!',
  },
  'pin-tail': {
    title: 'Pin the Tail on the Reindeer',
    description: 'Drag the tail to the perfect spot on Rudolph!',
  },
};

export default function GamePage() {
  const params = useParams();
  const gameId = params.gameId as string;
  const config = gameConfigs[gameId] || gameConfigs.wheel;
  const { state, dispatch } = useApp();

  useEffect(() => {
    dispatch({ type: 'SET_CURRENT_GAME', payload: gameId as GameId });
  }, [gameId, dispatch]);

  const renderGame = () => {
    switch (gameId) {
      case 'wheel':
        return <WheelGame />;
      case 'memory':
        return <MemoryGame />;
      case 'scramble':
        return <ScrambleGame />;
      case 'pictionary':
        return <PictionaryGame />;
      case 'student-picker':
        return <StudentPickerGame />;
      case 'pin-tail':
        return <PinTailGame />;
      default:
        return <WheelGame />;
    }
  };

  return (
    <GameLayout
      title={config.title}
      description={config.description}
      showTeamSelector={true}
    >
      {renderGame()}
    </GameLayout>
  );
}