'use client';

import { getSettings } from '@/lib/utils';

export type SoundType = 
  | 'click' 
  | 'spin' 
  | 'wheelStop' 
  | 'correct' 
  | 'wrong' 
  | 'applause' 
  | 'victory' 
  | 'cardFlip' 
  | 'cardMatch' 
  | 'pop' 
  | 'chime' 
  | 'background';

class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<SoundType, AudioBuffer> = new Map();
  private musicSource: AudioBufferSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private loaded = false;

  async init(): Promise<void> {
    if (this.loaded) return;
    
    try {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      
      this.musicGain = this.audioContext.createGain();
      this.sfxGain = this.audioContext.createGain();
      
      this.musicGain.connect(this.audioContext.destination);
      this.sfxGain.connect(this.audioContext.destination);
      
      this.updateVolumes();
      await this.generateSounds();
      this.loaded = true;
    } catch (e) {
      console.warn('Audio initialization failed:', e);
    }
  }

  private async generateSounds(): Promise<void> {
    if (!this.audioContext) return;

    const ctx = this.audioContext;
    
    const createTone = (frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.3) => {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < buffer.length; i++) {
        const t = i / ctx.sampleRate;
        let value = 0;
        if (type === 'sine') {
          value = Math.sin(2 * Math.PI * frequency * t);
        } else if (type === 'square') {
          value = Math.sin(2 * Math.PI * frequency * t) > 0 ? 1 : -1;
        } else if (type === 'triangle') {
          value = 2 * Math.abs(2 * (t * frequency - Math.floor(t * frequency + 0.5))) - 1;
        }
        const envelope = Math.exp(-t * 3);
        data[i] = value * envelope * volume;
      }
      return buffer;
    };

    const createNoise = (duration: number, volume = 0.1) => {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < buffer.length; i++) {
        const envelope = Math.exp(-i / (ctx.sampleRate * 0.1));
        data[i] = (Math.random() * 2 - 1) * envelope * volume;
      }
      return buffer;
    };

    const createChord = (frequencies: number[], duration: number, volume = 0.2) => {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < buffer.length; i++) {
        const t = i / ctx.sampleRate;
        let value = 0;
        for (const freq of frequencies) {
          value += Math.sin(2 * Math.PI * freq * t);
        }
        const envelope = Math.exp(-t * 2);
        data[i] = (value / frequencies.length) * envelope * volume;
      }
      return buffer;
    };

    this.sounds.set('click', createTone(800, 0.1, 'square', 0.2));
    this.sounds.set('spin', createTone(200, 2, 'sawtooth', 0.15));
    this.sounds.set('wheelStop', createChord([523, 659, 784], 0.5, 0.3));
    this.sounds.set('correct', createChord([523, 659, 784, 1047], 0.6, 0.3));
    this.sounds.set('wrong', createTone(200, 0.5, 'square', 0.2));
    this.sounds.set('applause', createNoise(1.5, 0.15));
    this.sounds.set('victory', createChord([523, 659, 784, 1047, 1319], 2, 0.25));
    this.sounds.set('cardFlip', createTone(600, 0.15, 'sine', 0.2));
    this.sounds.set('cardMatch', createChord([523, 659, 784], 0.4, 0.25));
    this.sounds.set('pop', createTone(1000, 0.1, 'sine', 0.25));
    this.sounds.set('chime', createChord([1047, 1319, 1568], 1, 0.2));
    
    const bgBuffer = ctx.createBuffer(2, ctx.sampleRate * 30, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = bgBuffer.getChannelData(channel);
      for (let i = 0; i < bgBuffer.length; i++) {
        const t = i / ctx.sampleRate;
        const note = Math.floor(t * 0.5) % 8;
        const frequencies = [262, 294, 330, 349, 392, 440, 494, 523];
        const freq = frequencies[note];
        data[i] = Math.sin(2 * Math.PI * freq * t) * 0.02 * Math.exp(-t * 0.01);
      }
    }
    this.sounds.set('background', bgBuffer);
  }

  private updateVolumes(): void {
    const settings = getSettings();
    if (this.musicGain) this.musicGain.gain.value = settings.musicEnabled ? 0.15 : 0;
    if (this.sfxGain) this.sfxGain.gain.value = settings.soundEnabled ? 0.5 : 0;
  }

  play(type: SoundType, options?: { volume?: number; loop?: boolean }): void {
    if (!this.audioContext || !this.sounds.has(type)) return;
    
    const settings = getSettings();
    if (!settings.soundEnabled && type !== 'background') return;
    if (!settings.musicEnabled && type === 'background') return;

    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    const buffer = this.sounds.get(type)!;
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = options?.loop ?? false;

    const gain = this.audioContext.createGain();
    gain.gain.value = options?.volume ?? 1;

    if (type === 'background') {
      source.connect(gain);
      gain.connect(this.musicGain!);
      this.musicSource = source;
    } else {
      source.connect(gain);
      gain.connect(this.sfxGain!);
    }

    source.start(0);
  }

  stopMusic(): void {
    if (this.musicSource) {
      this.musicSource.stop();
      this.musicSource = null;
    }
  }

  playMusic(): void {
    this.play('background', { loop: true, volume: 0.3 });
  }

  setSoundEnabled(enabled: boolean): void {
    if (this.sfxGain) this.sfxGain.gain.value = enabled ? 0.5 : 0;
  }

  setMusicEnabled(enabled: boolean): void {
    if (this.musicGain) this.musicGain.gain.value = enabled ? 0.15 : 0;
    if (enabled && !this.musicSource) {
      this.playMusic();
    } else if (!enabled) {
      this.stopMusic();
    }
  }
}

export const soundManager = new SoundManager();