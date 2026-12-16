import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Student, AppSettings } from '@/types';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '@/lib/constants';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function scrambleWord(word: string): string {
  const letters = word.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters.join('');
}

export function getSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch (e) {
    console.error('Failed to parse settings:', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function getScores(): { teamRed: number; teamGreen: number } {
  if (typeof window === 'undefined') return { teamRed: 0, teamGreen: 0 };
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SCORES);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to parse scores:', e);
  }
  return { teamRed: 0, teamGreen: 0 };
}

export function saveScores(scores: { teamRed: number; teamGreen: number }): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(scores));
  } catch (e) {
    console.error('Failed to save scores:', e);
  }
}

export function addScore(team: 'red' | 'green', points: number): { teamRed: number; teamGreen: number } {
  const scores = getScores();
  if (team === 'red') {
    scores.teamRed += points;
  } else {
    scores.teamGreen += points;
  }
  saveScores(scores);
  return scores;
}

export function resetScores(): void {
  if (typeof window === 'undefined') return;
  saveScores({ teamRed: 0, teamGreen: 0 });
}

export function distributeStudents(students: Student[]): Student[] {
  const shuffled = shuffleArray([...students]);
  const midPoint = Math.ceil(shuffled.length / 2);
  
  return shuffled.map((student, index) => ({
    ...student,
    team: index < midPoint ? 'red' : 'green',
    selected: false,
  }));
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function calculateDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

export function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function preventDefaults(e: Event): void {
  e.preventDefault();
  e.stopPropagation();
}

export function isTouchDevice(): boolean {
  return typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
}