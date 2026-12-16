'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, UserPlus, UserMinus, Edit3, Trash2, Save, RotateCcw, 
  Volume2, VolumeX, Music, Music2, Maximize2, Minimize2,
  Target, Clock, Award, Settings, Shuffle, AlertTriangle,
  CheckCircle, XCircle, ArrowUpDown, GripVertical
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Confetti } from '@/components/ui/Confetti';
import { useApp } from '@/context/AppContext';
import { soundManager, type SoundType } from '@/lib/sound';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '@/lib/constants';
import { cn, distributeStudents, addScore, generateId, saveSettings, resetScores } from '@/lib/utils';
import { useFullscreen } from '@/hooks/useFullscreen';

const DEFAULT_STUDENT_NAMES = [
  'Alice', 'Bob', 'Charlie', 'Diana', 'Ethan', 'Fiona', 'George', 'Hannah',
  'Isaac', 'Julia', 'Kevin', 'Laura', 'Michael', 'Nina', 'Oscar', 'Paula',
  'Quinn', 'Rachel', 'Samuel', 'Tara', 'Victor', 'Wendy', 'Xavier', 'Yara',
  'Zoe', 'Adam', 'Bella', 'Chris', 'Daisy', 'Eli', 'Grace', 'Henry',
  'Iris', 'Jack', 'Kate', 'Leo', 'Maya'
];

export default function AdminPage() {
  const { state, teams, dispatch } = useApp();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const [activeTab, setActiveTab] = useState<'students' | 'teams' | 'games' | 'settings'>('students');
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingStudentName, setEditingStudentName] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showResetStudentsConfirm, setShowResetStudentsConfirm] = useState(false);
  const [showRedistributeConfirm, setShowRedistributeConfirm] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [testSound, setTestSound] = useState<string | null>(null);

  const tabs = [
    { id: 'students', label: 'Students', icon: Users },
    { id: 'teams', label: 'Teams', icon: Target },
    { id: 'games', label: 'Game Settings', icon: Settings },
    { id: 'settings', label: 'General', icon: Settings },
  ] as const;

  // Initialize with default students if empty
  useEffect(() => {
    if (state.settings.students.length === 0) {
      const students = DEFAULT_STUDENT_NAMES.map((name, index) => ({
        id: generateId(),
        name,
        team: index < 18 ? 'red' as const : 'green' as const,
        selected: false,
      }));
      dispatch({ type: 'SET_SETTINGS', payload: { students } });
    }
  }, [state.settings.students.length, dispatch]);

  const handleAddStudent = () => {
    if (!newStudentName.trim()) return;
    
    const redCount = state.settings.students.filter(s => s.team === 'red').length;
    const greenCount = state.settings.students.filter(s => s.team === 'green').length;
    
    dispatch({ 
      type: 'ADD_STUDENT', 
      payload: { 
        name: newStudentName.trim(), 
        team: redCount <= greenCount ? 'red' : 'green',
        selected: false,
      } 
    });
    setNewStudentName('');
    setShowAddStudent(false);
    soundManager.play('pop');
  };

  const handleEditStudent = (student: typeof state.settings.students[0]) => {
    setEditingStudentId(student.id);
    setEditingStudentName(student.name);
  };

  const handleSaveEdit = () => {
    if (!editingStudentName.trim() || !editingStudentId) return;
    
    dispatch({ 
      type: 'UPDATE_STUDENT', 
      payload: { 
        id: editingStudentId, 
        name: editingStudentName.trim(),
        team: state.settings.students.find(s => s.id === editingStudentId)?.team || 'red',
        selected: false,
      } 
    });
    setEditingStudentId(null);
    setEditingStudentName('');
    soundManager.play('pop');
  };

  const handleDeleteStudent = (id: string) => {
    dispatch({ type: 'REMOVE_STUDENT', payload: id });
    soundManager.play('pop');
  };

  const handleRedistribute = () => {
    dispatch({ type: 'REDISTRIBUTE_STUDENTS' });
    soundManager.play('chime');
    setConfettiTrigger(c => c + 1);
    setShowRedistributeConfirm(false);
  };

  const handleResetStudents = () => {
    // Reset all selections
    state.settings.students.forEach(student => {
      dispatch({ 
        type: 'UPDATE_STUDENT', 
        payload: { ...student, selected: false } 
      });
    });
    soundManager.play('chime');
    setShowResetStudentsConfirm(false);
  };

  const handleResetAll = () => {
    dispatch({ type: 'RESET_SCORES' });
    state.settings.students.forEach(student => {
      dispatch({ 
        type: 'UPDATE_STUDENT', 
        payload: { ...student, selected: false } 
      });
    });
    // Reset to defaults
    const students = DEFAULT_STUDENT_NAMES.map((name, index) => ({
      id: generateId(),
      name,
      team: index < 18 ? 'red' as const : 'green' as const,
      selected: false,
    }));
    dispatch({ type: 'SET_SETTINGS', payload: { 
      students,
      teamRedName: DEFAULT_SETTINGS.teamRedName,
      teamGreenName: DEFAULT_SETTINGS.teamGreenName,
      soundEnabled: true,
      musicEnabled: true,
      gameTimers: DEFAULT_SETTINGS.gameTimers,
      pointValues: DEFAULT_SETTINGS.pointValues,
    } });
    soundManager.play('victory');
    setConfettiTrigger(c => c + 1);
    setShowResetConfirm(false);
  };

  const updateTeamName = (team: 'red' | 'green', name: string) => {
    if (team === 'red') {
      dispatch({ type: 'SET_SETTINGS', payload: { teamRedName: name } });
    } else {
      dispatch({ type: 'SET_SETTINGS', payload: { teamGreenName: name } });
    }
  };

  const updateTimer = (game: 'memory' | 'scramble' | 'pictionary', value: number) => {
    dispatch({ 
      type: 'SET_SETTINGS', 
      payload: { 
        gameTimers: { ...state.settings.gameTimers, [game]: Math.max(10, value) } 
      } 
    });
  };

  const updatePointValue = (game: keyof typeof state.settings.pointValues, value: number) => {
    dispatch({ 
      type: 'SET_SETTINGS', 
      payload: { 
        pointValues: { ...state.settings.pointValues, [game]: Math.max(0, value) } 
      } 
    });
  };

  const playTestSound = (sound: string) => {
    setTestSound(sound);
    soundManager.play(sound as SoundType);
    setTimeout(() => setTestSound(null), 1000);
  };

  const redStudents = state.settings.students.filter(s => s.team === 'red');
  const greenStudents = state.settings.students.filter(s => s.team === 'green');

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <motion.div
        className="relative mx-4 sm:mx-6 lg:mx-8 mt-6 mb-4 overflow-hidden rounded-3xl bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 p-6 sm:p-8 shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width%3D%2260%22 height%3D%2260%22 viewBox%3D%220 0 60 60%22 xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath d%3D%22M30 0L30 60M0 30L60 30%22 stroke%3D%22white%22 stroke-width%3D%220.5%22 stroke-opacity%3D%220.1%22/%3E%3C/svg%3E')] opacity-20" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-1">Admin Panel</h1>
            <p className="text-lg text-white/90">Manage students, teams, and game settings</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="lg" onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize2 className="w-5 h-5 mr-2" /> : <Maximize2 className="w-5 h-5 mr-2" />}
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <motion.nav
        className="px-4 sm:px-6 lg:px-8 mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-2 bg-white rounded-2xl border-2 border-gray-200 p-2 shadow-lg">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); soundManager.play('click'); }}
                  className={cn(
                    'flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 touch-manipulation',
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </motion.nav>

      {/* Tab Content */}
      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          
          {/* Students Tab */}
          <AnimatePresence mode="wait">
            {activeTab === 'students' && (
              <motion.div
                key="students"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {/* Add Student Form */}
                <motion.div
                  className="mb-6 p-4 bg-white rounded-2xl border-2 border-gray-200 shadow-lg"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <UserPlus className="w-6 h-6 text-purple-600" />
                      Add New Student
                    </h2>
                    <Button 
                      variant={showAddStudent ? 'secondary' : 'outline'} 
                      onClick={() => { setShowAddStudent(!showAddStudent); soundManager.play('click'); }}
                    >
                      {showAddStudent ? <XCircle className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                      {showAddStudent ? 'Cancel' : 'Add Student'}
                    </Button>
                  </div>
                  
                  {showAddStudent && (
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={newStudentName}
                        onChange={(e) => setNewStudentName(e.target.value)}
                        placeholder="Enter student name..."
                        className="flex-1 px-4 py-3 text-lg border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400/20 touch-manipulation"
                        maxLength={30}
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleAddStudent()}
                      />
                      <Button onClick={handleAddStudent} size="touch" variant="gold" className="text-lg">
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Add
                      </Button>
                    </div>
                  )}
                </motion.div>

                {/* Student Lists */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {[
                    { team: 'red' as const, students: redStudents, color: 'red', emoji: '🎄' },
                    { team: 'green' as const, students: greenStudents, color: 'green', emoji: '🎅' },
                  ].map(({ team, students, color, emoji }) => (
                    <motion.div
                      key={team}
                      className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg overflow-hidden"
                    >
                      <div className={cn(
                        'px-6 py-4 font-bold text-white flex items-center justify-between',
                        color === 'red' ? 'bg-gradient-to-r from-red-500 to-red-700' : 'bg-gradient-to-r from-green-500 to-green-700'
                      )}>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{emoji}</span>
                          <span>Team {color === 'red' ? 'Red' : 'Green'}</span>
                        </div>
                        <span className="bg-white/20 px-3 py-1 rounded-full text-sm">{students.length} students</span>
                      </div>
                      
                      <div className="p-4 max-h-96 overflow-y-auto">
                        {students.length === 0 ? (
                          <p className="text-center text-gray-500 py-8">No students in this team</p>
                        ) : (
                          <div className="space-y-2">
                            {students.map((student, index) => (
                              <motion.div
                                key={student.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.02 }}
                                className={cn(
                                  'flex items-center gap-3 p-3 rounded-xl transition-colors group',
                                  editingStudentId === student.id ? 'bg-purple-50 border-2 border-purple-400' : 
                                  student.selected ? 'bg-green-50 border border-green-200' : 'bg-gray-50 hover:bg-gray-100'
                                )}
                              >
                                <span className={cn(
                                  'w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0',
                                  color === 'red' ? 'bg-red-500' : 'bg-green-500'
                                )}>
                                  {index + 1}
                                </span>
                                
                                {editingStudentId === student.id ? (
                                  <input
                                    type="text"
                                    value={editingStudentName}
                                    onChange={(e) => setEditingStudentName(e.target.value)}
                                    className="flex-1 px-3 py-2 border-2 border-purple-400 rounded-lg text-lg font-medium focus:outline-none"
                                    autoFocus
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveEdit();
                                      if (e.key === 'Escape') { setEditingStudentId(null); soundManager.play('click'); }
                                    }}
                                  />
                                ) : (
                                  <span className={cn(
                                    'flex-1 font-medium truncate',
                                    student.selected ? 'text-green-700 line-through' : 'text-gray-700'
                                  )}>
                                    {student.name}
                                  </span>
                                )}
                                
                                <div className="flex items-center gap-1">
                                  {editingStudentId === student.id ? (
                                    <>
                                      <Button 
                                        variant="gold" 
                                        size="sm" 
                                        onClick={handleSaveEdit}
                                        className="p-2"
                                      >
                                        <CheckCircle className="w-5 h-5" />
                                      </Button>
                                      <Button 
                                        variant="secondary" 
                                        size="sm" 
                                        onClick={() => { setEditingStudentId(null); soundManager.play('click'); }}
                                        className="p-2"
                                      >
                                        <XCircle className="w-5 h-5" />
                                      </Button>
                                    </>
                                  ) : (
                                    <>
                                      {!student.selected && (
                                        <Button 
                                          variant="outline" 
                                          size="sm" 
                                          onClick={() => handleEditStudent(student)}
                                          className="p-2"
                                        >
                                          <Edit3 className="w-5 h-5" />
                                        </Button>
                                      )}
                                      <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => { 
                                          if (confirm(`Delete ${student.name}?`)) handleDeleteStudent(student.id); 
                                        }}
                                        className="p-2 text-rose-600 hover:bg-rose-50 border-rose-200"
                                      >
                                        <Trash2 className="w-5 h-5" />
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Bulk Actions */}
                <motion.div
                  className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Button 
                    variant="outline" 
                    onClick={() => setShowRedistributeConfirm(true)}
                    size="lg"
                    className="gap-2"
                  >
                    <Shuffle className="w-5 h-5" />
                    Redistribute Teams
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => setShowResetStudentsConfirm(true)}
                    size="lg"
                    className="gap-2"
                  >
                    <RotateCcw className="w-5 h-5" />
                    Reset Selections
                  </Button>
                  <Button 
                    variant="danger" 
                    onClick={() => setShowResetConfirm(true)}
                    size="lg"
                    className="gap-2"
                  >
                    <AlertTriangle className="w-5 h-5" />
                    Full Reset
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Teams Tab */}
          <AnimatePresence mode="wait">
            {activeTab === 'teams' && (
              <motion.div
                key="teams"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {teams.map((team) => (
                    <motion.div
                      key={team.id}
                      className="bg-white rounded-2xl border-4 shadow-xl overflow-hidden"
                      style={{ borderColor: team.color }}
                    >
                      <div className={cn(
                        'px-6 py-6 font-bold text-white text-2xl flex items-center gap-4',
                        team.id === 'red' ? 'bg-gradient-to-r from-red-500 to-red-700' : 'bg-gradient-to-r from-green-500 to-green-700'
                      )}>
                        <span className="text-4xl">{team.id === 'red' ? '🎄' : '🎅'}</span>
                        <input
                          type="text"
                          value={team.id === 'red' ? state.settings.teamRedName : state.settings.teamGreenName}
                          onChange={(e) => updateTeamName(team.id, e.target.value)}
                          className="flex-1 bg-white/20 border-none text-white text-2xl font-black rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white/50"
                        />
                      </div>
                      
                      <div className="p-6 space-y-4">
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-3xl font-black text-gray-900">{team.students.length}</p>
                            <p className="text-sm text-gray-500">Students</p>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-3xl font-black text-gray-900">{state.scores[team.id === 'red' ? 'teamRed' : 'teamGreen']}</p>
                            <p className="text-sm text-gray-500">Current Score</p>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-3xl font-black text-gray-900">{team.students.filter(s => s.selected).length}</p>
                            <p className="text-sm text-gray-500">Completed</p>
                          </div>
                        </div>
                        
                        <Button 
                          variant={team.id === 'red' ? 'gold' : 'green'} 
                          onClick={() => dispatch({ type: 'ADD_SCORE', payload: { team: team.id, points: 10 } })}
                          fullWidth
                          size="lg"
                        >
                          <Award className="w-5 h-5 mr-2" />
                          Award Test Points (+10)
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Manual Score Adjustment */}
                <motion.div
                  className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Award className="w-6 h-6 text-amber-600" />
                    Manual Score Adjustment
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {teams.map((team) => (
                      <div key={team.id} className={cn('p-4 rounded-xl', team.id === 'red' ? 'bg-red-50 border-2 border-red-200' : 'bg-green-50 border-2 border-green-200')}>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className={cn('font-bold text-lg', team.id === 'red' ? 'text-red-700' : 'text-green-700')}>
                            {team.name}
                          </h4>
                          <span className={cn('text-3xl font-black', team.id === 'red' ? 'text-red-600' : 'text-green-600')}>
                            {state.scores[team.id === 'red' ? 'teamRed' : 'teamGreen']}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="secondary"
                            onClick={() => dispatch({ type: 'ADD_SCORE', payload: { team: team.id, points: -5 } })}
                            disabled={state.scores[team.id === 'red' ? 'teamRed' : 'teamGreen'] <= 0}
                          >
                            <span className="text-xl">−5</span>
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => dispatch({ type: 'ADD_SCORE', payload: { team: team.id, points: 5 } })}
                          >
                            <span className="text-xl">+5</span>
                          </Button>
                          <Button 
                            variant="gold"
                            onClick={() => dispatch({ type: 'ADD_SCORE', payload: { team: team.id, points: 10 } })}
                          >
                            <span className="text-xl">+10</span>
                          </Button>
                          <Button 
                            variant={team.id === 'red' ? 'primary' : 'green'}
                            onClick={() => dispatch({ type: 'ADD_SCORE', payload: { team: team.id, points: 25 } })}
                          >
                            <span className="text-xl">+25</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Game Settings Tab */}
          <AnimatePresence mode="wait">
            {activeTab === 'games' && (
              <motion.div
                key="games"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {/* Timers */}
                <motion.div
                  className="mb-8 bg-white rounded-2xl border-2 border-gray-200 shadow-lg p-6"
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Clock className="w-6 h-6 text-purple-600" />
                    Game Timers (seconds)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {([
                      { key: 'memory', label: 'Memory Challenge', icon: '🧠', default: 120 },
                      { key: 'scramble', label: 'Word Scramble', icon: '🔤', default: 60 },
                      { key: 'pictionary', label: 'Pictionary', icon: '🎨', default: 90 },
                    ] as const).map(({ key, label, icon, default: def }) => (
                      <div key={key} className="text-center p-4 bg-gray-50 rounded-xl">
                        <span className="text-4xl mb-2 block">{icon}</span>
                        <label className="block text-sm font-medium text-gray-600 mb-2">{label}</label>
                        <div className="flex items-center justify-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateTimer(key, state.settings.gameTimers[key as keyof typeof state.settings.gameTimers] - 10)}
                          >
                            −10
                          </Button>
                          <input
                            type="number"
                            value={state.settings.gameTimers[key as keyof typeof state.settings.gameTimers]}
                            onChange={(e) => updateTimer(key, parseInt(e.target.value) || def)}
                            className="w-24 text-center text-xl font-bold border-2 border-gray-200 rounded-lg px-2 py-1 focus:border-purple-400 focus:outline-none"
                            min="10"
                            max="300"
                          />
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateTimer(key, state.settings.gameTimers[key as keyof typeof state.settings.gameTimers] + 10)}
                          >
                            +10
                          </Button>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Default: {def}s</p>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Point Values */}
                <motion.div
                  className="mb-8 bg-white rounded-2xl border-2 border-gray-200 shadow-lg p-6"
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Award className="w-6 h-6 text-amber-600" />
                    Point Values
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {([
                      { key: 'wheelSpin', label: 'Wheel Spin', icon: '🎡' },
                      { key: 'memoryMatch', label: 'Memory Match', icon: '🧠' },
                      { key: 'scrambleCorrect', label: 'Scramble Correct', icon: '🔤' },
                      { key: 'pictionaryCorrect', label: 'Pictionary Correct', icon: '🎨' },
                      { key: 'studentChallenge', label: 'Student Challenge', icon: '🎲' },
                      { key: 'pinTailAccuracy', label: 'Pin Tail Accuracy', icon: '🦌' },
                    ] as const).map(({ key, label, icon }) => (
                      <div key={key} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{icon}</span>
                          <span className="font-medium text-gray-700">{label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updatePointValue(key, state.settings.pointValues[key as keyof typeof state.settings.pointValues] - 1)}
                          >
                            −
                          </Button>
                          <input
                            type="number"
                            value={state.settings.pointValues[key as keyof typeof state.settings.pointValues]}
                            onChange={(e) => updatePointValue(key, parseInt(e.target.value) || 0)}
                            className="w-20 text-center text-lg font-bold border-2 border-gray-200 rounded-lg px-2 py-1 focus:border-purple-400 focus:outline-none"
                            min="0"
                            max="100"
                          />
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updatePointValue(key, state.settings.pointValues[key as keyof typeof state.settings.pointValues] + 1)}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* General Settings Tab */}
          <AnimatePresence mode="wait">
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {/* Sound Settings */}
                <motion.div
                  className="mb-8 bg-white rounded-2xl border-2 border-gray-200 shadow-lg p-6"
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Volume2 className="w-6 h-6 text-purple-600" />
                    Sound & Music
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="font-semibold text-gray-900">Sound Effects</p>
                          <p className="text-sm text-gray-500">Button clicks, game sounds, etc.</p>
                        </div>
                        <Button
                          variant={state.settings.soundEnabled ? 'gold' : 'outline'}
                          onClick={() => dispatch({ type: 'SET_SETTINGS', payload: { soundEnabled: !state.settings.soundEnabled } })}
                          className="text-lg"
                        >
                          {state.settings.soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
                        </Button>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => playTestSound('click')}>Click</Button>
                        <Button variant="outline" size="sm" onClick={() => playTestSound('correct')}>Correct</Button>
                        <Button variant="outline" size="sm" onClick={() => playTestSound('wrong')}>Wrong</Button>
                        <Button variant="outline" size="sm" onClick={() => playTestSound('applause')}>Applause</Button>
                      </div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="font-semibold text-gray-900">Background Music</p>
                          <p className="text-sm text-gray-500">Festive background music</p>
                        </div>
                        <Button
                          variant={state.settings.musicEnabled ? 'gold' : 'outline'}
                          onClick={() => dispatch({ type: 'SET_SETTINGS', payload: { musicEnabled: !state.settings.musicEnabled } })}
                          className="text-lg"
                        >
                          {state.settings.musicEnabled ? <Music className="w-6 h-6" /> : <Music2 className="w-6 h-6" />}
                        </Button>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => playTestSound('background')}>
                        Test Background Music
                      </Button>
                    </div>
                  </div>
                </motion.div>

                {/* Danger Zone */}
                <motion.div
                  className="bg-white rounded-2xl border-2 border-rose-200 shadow-lg p-6"
                >
                  <h3 className="text-xl font-bold text-rose-700 mb-6 flex items-center gap-2">
                    <AlertTriangle className="w-6 h-6" />
                    Danger Zone
                  </h3>
                  <p className="text-gray-600 mb-6">These actions are irreversible. Use with caution.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowResetStudentsConfirm(true)}
                      className="border-rose-300 text-rose-600 hover:bg-rose-50"
                    >
                      <RotateCcw className="w-5 h-5 mr-2" />
                      Reset Student Selections
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowRedistributeConfirm(true)}
                      className="border-amber-300 text-amber-600 hover:bg-amber-50"
                    >
                      <Shuffle className="w-5 h-5 mr-2" />
                      Redistribute Teams
                    </Button>
                    <Button 
                      variant="danger" 
                      onClick={() => setShowResetConfirm(true)}
                    >
                      <AlertTriangle className="w-5 h-5 mr-2" />
                      Full Championship Reset
                    </Button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* Modals */}
      <ConfirmDialog
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={handleResetAll}
        title="⚠️ Full Championship Reset"
        message="This will reset ALL scores, student selections, team names, and game settings to defaults. This action cannot be undone."
        confirmText="Reset Everything"
        cancelText="Cancel"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={showResetStudentsConfirm}
        onClose={() => setShowResetStudentsConfirm(false)}
        onConfirm={handleResetStudents}
        title="🔄 Reset Student Selections"
        message="This will mark all students as available for selection again (uncheck all 'completed' status). Scores will not be affected."
        confirmText="Reset Selections"
        cancelText="Cancel"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={showRedistributeConfirm}
        onClose={() => setShowRedistributeConfirm(false)}
        onConfirm={handleRedistribute}
        title="🔀 Redistribute Teams"
        message="This will randomly shuffle all students between Team Red (18) and Team Green (17). Current team assignments will be lost."
        confirmText="Redistribute"
        cancelText="Cancel"
        variant="danger"
      />

      <Confetti trigger={confettiTrigger} />
    </div>
  );
}