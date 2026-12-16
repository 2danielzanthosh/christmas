'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode, useCallback } from 'react';
import { AppSettings, Student, GameId, Team } from '@/types';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '@/lib/constants';
import { getSettings, saveSettings, getScores, saveScores, distributeStudents, addScore, resetScores } from '@/lib/utils';

interface AppState {
  settings: AppSettings;
  scores: { teamRed: number; teamGreen: number };
  currentGame: GameId | null;
  activeTeam: 'red' | 'green';
  isFullscreen: boolean;
  showAdminPanel: boolean;
}

type AppAction =
  | { type: 'SET_SETTINGS'; payload: Partial<AppSettings> }
  | { type: 'SET_SCORES'; payload: { teamRed: number; teamGreen: number } }
  | { type: 'ADD_SCORE'; payload: { team: 'red' | 'green'; points: number } }
  | { type: 'RESET_SCORES' }
  | { type: 'SET_CURRENT_GAME'; payload: GameId | null }
  | { type: 'SET_ACTIVE_TEAM'; payload: 'red' | 'green' }
  | { type: 'TOGGLE_FULLSCREEN' }
  | { type: 'SET_FULLSCREEN'; payload: boolean }
  | { type: 'TOGGLE_ADMIN_PANEL' }
  | { type: 'SET_ADMIN_PANEL'; payload: boolean }
  | { type: 'UPDATE_STUDENT'; payload: Student }
  | { type: 'REMOVE_STUDENT'; payload: string }
  | { type: 'ADD_STUDENT'; payload: Omit<Student, 'id'> }
  | { type: 'REDISTRIBUTE_STUDENTS' }
  | { type: 'RESET_STUDENT_SELECTIONS' }
  | { type: 'LOAD_INITIAL_STATE' };

const initialState: AppState = {
  settings: DEFAULT_SETTINGS,
  scores: { teamRed: 0, teamGreen: 0 },
  currentGame: null,
  activeTeam: 'red',
  isFullscreen: false,
  showAdminPanel: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SETTINGS': {
      const newSettings = { ...state.settings, ...action.payload };
      if (typeof window !== 'undefined') {
        saveSettings(newSettings);
      }
      return { ...state, settings: newSettings };
    }
    case 'SET_SCORES': {
      if (typeof window !== 'undefined') {
        saveScores(action.payload);
      }
      return { ...state, scores: action.payload };
    }
    case 'ADD_SCORE': {
      const newScores = addScore(action.payload.team, action.payload.points);
      return { ...state, scores: newScores };
    }
    case 'RESET_SCORES': {
      if (typeof window !== 'undefined') {
        resetScores();
      }
      return { ...state, scores: { teamRed: 0, teamGreen: 0 } };
    }
    case 'SET_CURRENT_GAME':
      return { ...state, currentGame: action.payload };
    case 'SET_ACTIVE_TEAM':
      return { ...state, activeTeam: action.payload };
    case 'TOGGLE_FULLSCREEN':
      return { ...state, isFullscreen: !state.isFullscreen };
    case 'SET_FULLSCREEN':
      return { ...state, isFullscreen: action.payload };
    case 'TOGGLE_ADMIN_PANEL':
      return { ...state, showAdminPanel: !state.showAdminPanel };
    case 'SET_ADMIN_PANEL':
      return { ...state, showAdminPanel: action.payload };
    case 'UPDATE_STUDENT': {
      const newStudents = state.settings.students.map(s => 
        s.id === action.payload.id ? action.payload : s
      );
      const newSettings = { ...state.settings, students: newStudents };
      if (typeof window !== 'undefined') {
        saveSettings(newSettings);
      }
      return { ...state, settings: newSettings };
    }
    case 'REMOVE_STUDENT': {
      const newStudents = state.settings.students.filter(s => s.id !== action.payload);
      const newSettings = { ...state.settings, students: newStudents };
      if (typeof window !== 'undefined') {
        saveSettings(newSettings);
      }
      return { ...state, settings: newSettings };
    }
    case 'ADD_STUDENT': {
      const newStudent: Student = {
        ...action.payload,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
      const newStudents = [...state.settings.students, newStudent];
      const newSettings = { ...state.settings, students: newStudents };
      if (typeof window !== 'undefined') {
        saveSettings(newSettings);
      }
      return { ...state, settings: newSettings };
    }
    case 'REDISTRIBUTE_STUDENTS': {
      const newStudents = distributeStudents(state.settings.students);
      const newSettings = { ...state.settings, students: newStudents };
      if (typeof window !== 'undefined') {
        saveSettings(newSettings);
      }
      return { ...state, settings: newSettings };
    }
    case 'RESET_STUDENT_SELECTIONS': {
      const newStudents = state.settings.students.map(s => ({ ...s, selected: false }));
      const newSettings = { ...state.settings, students: newStudents };
      if (typeof window !== 'undefined') {
        saveSettings(newSettings);
      }
      return { ...state, settings: newSettings };
    }
    case 'LOAD_INITIAL_STATE': {
      if (typeof window !== 'undefined') {
        const settings = getSettings();
        const scores = getScores();
        return { ...state, settings, scores };
      }
      return state;
    }
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  teams: Team[];
  getTeamStudents: (team: 'red' | 'green') => Student[];
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    dispatch({ type: 'LOAD_INITIAL_STATE' });
  }, []);

  const teams: Team[] = [
    {
      id: 'red',
      name: state.settings.teamRedName,
      color: '#DC2626',
      students: state.settings.students.filter(s => s.team === 'red'),
      score: state.scores.teamRed,
    },
    {
      id: 'green',
      name: state.settings.teamGreenName,
      color: '#16A34A',
      students: state.settings.students.filter(s => s.team === 'green'),
      score: state.scores.teamGreen,
    },
  ];

  const getTeamStudents = useCallback((team: 'red' | 'green') => {
    return state.settings.students.filter(s => s.team === team);
  }, [state.settings.students]);

  return (
    <AppContext.Provider value={{ state, dispatch, teams, getTeamStudents }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}