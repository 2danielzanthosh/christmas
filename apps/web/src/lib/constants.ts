import { WheelSegment, ScrambleWord, PictionaryWord, StudentChallenge, AppSettings } from '@/types';

export const DEFAULT_SETTINGS: AppSettings = {
  teamRedName: 'Team Red 🎄',
  teamGreenName: 'Team Green 🎅',
  students: [],
  soundEnabled: true,
  musicEnabled: true,
  gameTimers: {
    memory: 120,
    scramble: 60,
    pictionary: 90,
  },
  pointValues: {
    wheelSpin: 10,
    memoryMatch: 5,
    scrambleCorrect: 15,
    pictionaryCorrect: 20,
    studentChallenge: 10,
    pinTailAccuracy: 25,
  },
};

export const WHEEL_SEGMENTS: WheelSegment[] = [
  { id: '1', label: '🎵 Sing a Christmas Song', points: 10, type: 'challenge', color: '#DC2626', icon: '🎵' },
  { id: '2', label: '💃 Dance Challenge', points: 10, type: 'challenge', color: '#EA580C', icon: '💃' },
  { id: '3', label: '❓ Christmas Trivia', points: 15, type: 'challenge', color: '#16A34A', icon: '❓' },
  { id: '4', label: '🎅 Act Like Santa', points: 10, type: 'challenge', color: '#BE185D', icon: '🎅' },
  { id: '5', label: '🎁 Name 5 Christmas Things', points: 10, type: 'challenge', color: '#7C3AED', icon: '🎁' },
  { id: '6', label: '🎬 Guess Christmas Movie', points: 15, type: 'challenge', color: '#0891B2', icon: '🎬' },
  { id: '7', label: '⭐ Bonus +10 Points', points: 10, type: 'bonus', color: '#F59E0B', icon: '⭐' },
  { id: '8', label: '✨ Bonus +20 Points', points: 20, type: 'bonus', color: '#FBBF24', icon: '✨' },
  { id: '9', label: '🔄 Opponent\'s Turn', points: 0, type: 'penalty', color: '#6B7280', icon: '🔄' },
  { id: '10', label: '🍀 Lucky Spin', points: 15, type: 'bonus', color: '#84CC16', icon: '🍀' },
];

export const MEMORY_EMOJIS = [
  '🎅', '🦌', '⛄', '🎁', '🔔', '🎄', '⭐', '🍬',
  '🎅', '🦌', '⛄', '🎁', '🔔', '🎄', '⭐', '🍬',
];

export const SCRAMBLE_WORDS: ScrambleWord[] = [
  // Easy (3-5 letters)
  { word: 'SANTA', scrambled: 'ATSNA', difficulty: 'easy' },
  { word: 'ELF', scrambled: 'FLE', difficulty: 'easy' },
  { word: 'SNOW', scrambled: 'WNOS', difficulty: 'easy' },
  { word: 'BELL', scrambled: 'LLEB', difficulty: 'easy' },
  { word: 'STAR', scrambled: 'RATS', difficulty: 'easy' },
  { word: 'GIFT', scrambled: 'TGIF', difficulty: 'easy' },
  { word: 'TREE', scrambled: 'REET', difficulty: 'easy' },
  { word: 'SLEIGH', scrambled: 'HGIELS', difficulty: 'easy' },
  
  // Medium (6-7 letters)
  { word: 'REINDEER', scrambled: 'EDREINER', difficulty: 'medium' },
  { word: 'SNOWMAN', scrambled: 'MANWNOS', difficulty: 'medium' },
  { word: 'PRESENT', scrambled: 'TENPRES', difficulty: 'medium' },
  { word: 'CANDLE', scrambled: 'DLECAN', difficulty: 'medium' },
  { word: 'ANGEL', scrambled: 'GLENA', difficulty: 'medium' },
  { word: 'JOYFUL', scrambled: 'FULJOY', difficulty: 'medium' },
  { word: 'MERRY', scrambled: 'YRREM', difficulty: 'medium' },
  { word: 'HOLLY', scrambled: 'YLLOH', difficulty: 'medium' },
  { word: 'CAROL', scrambled: 'LORAC', difficulty: 'medium' },
  { word: 'WREATH', scrambled: 'HTAEWR', difficulty: 'medium' },
  { word: 'MISTLETOE', scrambled: 'OETELTSIM', difficulty: 'medium' },
  { word: 'CHIMNEY', scrambled: 'YENMIHC', difficulty: 'medium' },
  { word: 'STOCKING', scrambled: 'GNIOKCOTS', difficulty: 'medium' },
  { word: 'ORNAMENT', scrambled: 'TNAMNERO', difficulty: 'medium' },
  
  // Hard (8+ letters)
  { word: 'CHRISTMAS', scrambled: 'SAMTSIRHC', difficulty: 'hard' },
  { word: 'GINGERBREAD', scrambled: 'DAERBREGNIG', difficulty: 'hard' },
  { word: 'NUTCRACKER', scrambled: 'REKCARCUTN', difficulty: 'hard' },
  { word: 'SNOWFLAKE', scrambled: 'EKALFOWNS', difficulty: 'hard' },
  { word: 'CELEBRATION', scrambled: 'NOITARBELEC', difficulty: 'hard' },
  { word: 'WINTER', scrambled: 'RETNIW', difficulty: 'hard' },
  { word: 'DECEMBER', scrambled: 'REBMECED', difficulty: 'hard' },
  { word: 'FESTIVE', scrambled: 'EVITSEF', difficulty: 'hard' },
  { word: 'MAGICAL', scrambled: 'CILAGAM', difficulty: 'hard' },
  { word: 'WONDERLAND', scrambled: 'DNALDREDNOW', difficulty: 'hard' },
  { word: 'POLAR', scrambled: 'LAROP', difficulty: 'hard' },
  { word: 'EXPRESS', scrambled: 'SERPXE', difficulty: 'hard' },
  { word: 'NORTH POLE', scrambled: 'ELP HTRON', difficulty: 'hard' },
  { word: 'MRS CLAUS', scrambled: 'SUALC RSM', difficulty: 'hard' },
  { word: 'WORKSHOP', scrambled: 'PHSOWKOR', difficulty: 'hard' },
  { word: 'TOYMAKER', scrambled: 'REKAMYOT', difficulty: 'hard' },
  { word: 'SLEIGH BELLS', scrambled: 'SLLEB HGIELS', difficulty: 'hard' },
  { word: 'HOT CHOCOLATE', scrambled: 'ETALOCOH TOH', difficulty: 'hard' },
];

export const PICTIONARY_WORDS: PictionaryWord[] = [
  { word: 'Santa Claus', category: 'Character', emoji: '🎅' },
  { word: 'Christmas Tree', category: 'Decoration', emoji: '🎄' },
  { word: 'Snowman', category: 'Character', emoji: '⛄' },
  { word: 'Reindeer', category: 'Animal', emoji: '🦌' },
  { word: 'Gift Box', category: 'Object', emoji: '🎁' },
  { word: 'Candy Cane', category: 'Treat', emoji: '🍬' },
  { word: 'Star', category: 'Decoration', emoji: '⭐' },
  { word: 'Bell', category: 'Decoration', emoji: '🔔' },
  { word: 'Sleigh', category: 'Vehicle', emoji: '🛷' },
  { word: 'Snowflake', category: 'Nature', emoji: '❄️' },
  { word: 'Gingerbread Man', category: 'Character', emoji: '🍪' },
  { word: 'Elf', category: 'Character', emoji: '🧝' },
  { word: 'Chimney', category: 'Place', emoji: '🏠' },
  { word: 'Stocking', category: 'Decoration', emoji: '🧦' },
  { word: 'Wreath', category: 'Decoration', emoji: '🎀' },
  { word: 'Angel', category: 'Character', emoji: '👼' },
  { word: 'Nutcracker', category: 'Character', emoji: '🎭' },
  { word: 'Polar Express', category: 'Vehicle', emoji: '🚂' },
  { word: 'Mistletoe', category: 'Plant', emoji: '🌿' },
  { word: 'Hot Chocolate', category: 'Treat', emoji: '☕' },
];

export const STUDENT_CHALLENGES: StudentChallenge[] = [
  { id: '1', text: 'Sing a Christmas song', emoji: '🎵' },
  { id: '2', text: 'Say "Merry Christmas" in three different ways', emoji: '🗣️' },
  { id: '3', text: 'Imitate Santa Claus', emoji: '🎅' },
  { id: '4', text: 'Name five Christmas movies', emoji: '🎬' },
  { id: '5', text: 'Tell a Christmas joke', emoji: '😂' },
  { id: '6', text: 'Perform a Christmas dance', emoji: '💃' },
  { id: '7', text: 'Draw a snowman in the air', emoji: '⛄' },
  { id: '8', text: 'Answer a Christmas riddle', emoji: '❓' },
  { id: '9', text: 'Make a reindeer sound', emoji: '🦌' },
  { id: '10', text: 'Name Santa\'s reindeer', emoji: '🦌' },
  { id: '11', text: 'Act like a melting snowman', emoji: '☃️' },
  { id: '12', text: 'Say "Ho Ho Ho" like Santa', emoji: '🎅' },
  { id: '13', text: 'Name 3 Christmas traditions', emoji: '🎄' },
  { id: '14', text: 'Pretend to wrap a present', emoji: '🎁' },
  { id: '15', text: 'Make a Christmas wish', emoji: '⭐' },
];

export const CHRISTMAS_COLORS = {
  red: '#DC2626',
  darkRed: '#991B1B',
  green: '#16A34A',
  darkGreen: '#14532D',
  gold: '#F59E0B',
  lightGold: '#FBBF24',
  white: '#FFFFFF',
  snow: '#F8FAFC',
  dark: '#1F2937',
};

export const STORAGE_KEYS = {
  SETTINGS: 'christmas-arcade-settings',
  SCORES: 'christmas-arcade-scores',
  GAME_STATE: 'christmas-arcade-game-state',
  STUDENT_HISTORY: 'christmas-arcade-student-history',
  PIN_TAIL_LEADERBOARD: 'christmas-arcade-pin-tail-leaderboard',
};