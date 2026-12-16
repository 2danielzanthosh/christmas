export interface Student {
  id: string;
  name: string;
  team: 'red' | 'green';
  selected: boolean;
}

export interface Team {
  id: 'red' | 'green';
  name: string;
  color: string;
  students: Student[];
  score: number;
}

export interface GameScore {
  gameId: string;
  teamRed: number;
  teamGreen: number;
  updatedAt: number;
}

export interface WheelSegment {
  id: string;
  label: string;
  points: number;
  type: 'challenge' | 'points' | 'penalty' | 'bonus' | 'opponent';
  color: string;
  icon: string;
}

export interface MemoryCard {
  id: string;
  emoji: string;
  matched: boolean;
  flipped: boolean;
}

export interface ScrambleWord {
  word: string;
  scrambled: string;
  difficulty: 'easy' | 'medium' | 'hard';
  hint?: string;
}

export interface PictionaryWord {
  word: string;
  category: string;
  emoji: string;
}

export interface StudentChallenge {
  id: string;
  text: string;
  emoji: string;
}

export interface ReindeerTailAttempt {
  studentId: string;
  studentName: string;
  team: 'red' | 'green';
  distance: number;
  score: number;
  timestamp: number;
}

export interface AppSettings {
  teamRedName: string;
  teamGreenName: string;
  students: Student[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  gameTimers: {
    memory: number;
    scramble: number;
    pictionary: number;
  };
  pointValues: {
    wheelSpin: number;
    memoryMatch: number;
    scrambleCorrect: number;
    pictionaryCorrect: number;
    studentChallenge: number;
    pinTailAccuracy: number;
  };
}

export type GameId = 
  | 'wheel' 
  | 'memory' 
  | 'scramble' 
  | 'pictionary' 
  | 'student-picker' 
  | 'pin-tail';

export interface GameState {
  currentGame: GameId | null;
  activeTeam: 'red' | 'green';
  isPlaying: boolean;
}