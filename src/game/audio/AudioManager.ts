import { Season } from '../../types/game';

export class AudioManager {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  
  private musicVolume: number = 0.5;
  private sfxVolume: number = 0.5;
  
  private currentMusic: {
    oscillators: OscillatorNode[];
    gainNodes: GainNode[];
    interval: number;
  } | null = null;
  
  private currentSeason: Season = 'spring';
  private currentTimeOfDay: number = 12;
  
  private noteFrequencies: Record<string, number> = {
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
    'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
    'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46,
    'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
  };
  
  private melodies: Record<Season, string[][]> = {
    spring: [
      ['C5', 'E5', 'G5', 'E5'],
      ['F4', 'A4', 'C5', 'A4'],
      ['G4', 'B4', 'D5', 'B4'],
      ['C5', 'E5', 'G5', 'C5'],
    ],
    summer: [
      ['C5', 'D5', 'E5', 'G5'],
      ['F5', 'E5', 'D5', 'C5'],
      ['B4', 'C5', 'D5', 'F5'],
      ['E5', 'D5', 'C5', 'B4'],
    ],
    autumn: [
      ['E5', 'D5', 'C5', 'A4'],
      ['G4', 'E4', 'C4', 'E4'],
      ['F5', 'E5', 'D5', 'B4'],
      ['A4', 'C5', 'E5', 'C5'],
    ],
    winter: [
      ['C4', 'E4', 'G4', 'C5'],
      ['B4', 'D5', 'F5', 'D5'],
      ['A4', 'C5', 'E5', 'A4'],
      ['G4', 'B4', 'D5', 'G4'],
    ],
  };

  init() {
    if (this.audioContext) return;
    
    try {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      
      this.musicGain = this.audioContext.createGain();
      this.musicGain.connect(this.masterGain);
      this.musicGain.gain.value = this.musicVolume * 0.3;
      
      this.sfxGain = this.audioContext.createGain();
      this.sfxGain.connect(this.masterGain);
      this.sfxGain.gain.value = this.sfxVolume * 0.5;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  resume() {
    if (this.audioContext?.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain) {
      this.musicGain.gain.value = this.musicVolume * 0.3;
    }
  }

  setSfxVolume(volume: number) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    if (this.sfxGain) {
      this.sfxGain.gain.value = this.sfxVolume * 0.5;
    }
  }

  playNote(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 1) {
    if (!this.audioContext || !this.sfxGain) return;
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(this.sfxGain);
    
    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  playFootstep() {
    this.playNote(80 + Math.random() * 40, 0.05, 'square', 0.3);
  }

  playWater() {
    if (!this.audioContext || !this.sfxGain) return;
    
    const bufferSize = this.audioContext.sampleRate * 0.2;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;
    
    const gain = this.audioContext.createGain();
    gain.gain.value = this.sfxVolume * 0.4;
    
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    
    source.start();
  }

  playHoe() {
    this.playNote(150, 0.1, 'sawtooth', 0.4);
    setTimeout(() => this.playNote(100, 0.08, 'square', 0.3), 50);
  }

  playPlant() {
    this.playNote(400, 0.08, 'sine', 0.3);
    setTimeout(() => this.playNote(600, 0.06, 'sine', 0.2), 40);
  }

  playHarvest() {
    this.playNote(523, 0.1, 'sine', 0.4);
    setTimeout(() => this.playNote(659, 0.1, 'sine', 0.4), 80);
    setTimeout(() => this.playNote(784, 0.15, 'sine', 0.4), 160);
  }

  playFishBite() {
    this.playNote(200, 0.1, 'square', 0.5);
    setTimeout(() => this.playNote(150, 0.1, 'square', 0.4), 50);
  }

  playFishCatch() {
    this.playNote(523, 0.1, 'triangle', 0.5);
    setTimeout(() => this.playNote(659, 0.1, 'triangle', 0.5), 100);
    setTimeout(() => this.playNote(784, 0.1, 'triangle', 0.5), 200);
    setTimeout(() => this.playNote(1047, 0.2, 'triangle', 0.5), 300);
  }

  playFishFail() {
    this.playNote(300, 0.15, 'sawtooth', 0.4);
    setTimeout(() => this.playNote(200, 0.2, 'sawtooth', 0.3), 100);
  }

  playCooking() {
    this.playNote(330, 0.1, 'sine', 0.3);
    setTimeout(() => this.playNote(392, 0.1, 'sine', 0.3), 150);
    setTimeout(() => this.playNote(440, 0.1, 'sine', 0.3), 300);
  }

  playCookingDone() {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        this.playNote(523 + i * 66, 0.12, 'sine', 0.4);
      }, i * 100);
    }
  }

  playDialogue() {
    this.playNote(800 + Math.random() * 200, 0.03, 'square', 0.2);
  }

  playBird() {
    const baseFreq = 2000 + Math.random() * 1000;
    this.playNote(baseFreq, 0.05, 'sine', 0.2);
    setTimeout(() => this.playNote(baseFreq * 1.2, 0.05, 'sine', 0.15), 80);
    setTimeout(() => this.playNote(baseFreq * 0.9, 0.08, 'sine', 0.1), 160);
  }

  playRain() {
    if (!this.audioContext || !this.sfxGain) return;
    
    const bufferSize = this.audioContext.sampleRate * 0.1;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.1;
    }
    
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2000;
    
    const gain = this.audioContext.createGain();
    gain.gain.value = this.sfxVolume * 0.15;
    
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    
    source.start();
  }

  startMusic(season: Season, timeOfDay: number) {
    if (!this.audioContext || !this.musicGain) return;
    
    this.stopMusic();
    this.currentSeason = season;
    this.currentTimeOfDay = timeOfDay;
    
    const melody = this.melodies[season];
    let noteIndex = 0;
    let barIndex = 0;
    
    const baseTempo = this.getTimeOfDayTempo(timeOfDay);
    const noteDuration = 60000 / (baseTempo * 2);
    
    const playBar = () => {
      if (!this.audioContext || !this.musicGain) return;
      
      const bar = melody[barIndex % melody.length];
      
      bar.forEach((note, i) => {
        setTimeout(() => {
          if (!this.currentMusic || !this.audioContext || !this.musicGain) return;
          
          const freq = this.noteFrequencies[note];
          if (!freq) return;
          
          const oscillator = this.audioContext.createOscillator();
          const gainNode = this.audioContext.createGain();
          
          oscillator.type = 'sine';
          oscillator.frequency.value = freq;
          
          const volume = this.getTimeOfDayVolume(timeOfDay) * 0.3;
          gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
          gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.1);
          gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime + noteDuration / 1000 - 0.1);
          gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + noteDuration / 1000);
          
          oscillator.connect(gainNode);
          gainNode.connect(this.musicGain);
          
          oscillator.start();
          oscillator.stop(this.audioContext.currentTime + noteDuration / 1000);
          
          this.currentMusic!.oscillators.push(oscillator);
          this.currentMusic!.gainNodes.push(gainNode);
        }, i * noteDuration);
      });
      
      barIndex++;
    };
    
    playBar();
    
    const interval = window.setInterval(playBar, noteDuration * 4);
    
    this.currentMusic = {
      oscillators: [],
      gainNodes: [],
      interval,
    };
  }

  updateMusic(timeOfDay: number) {
    if (Math.abs(this.currentTimeOfDay - timeOfDay) > 1) {
      this.currentTimeOfDay = timeOfDay;
      if (this.currentMusic) {
        this.startMusic(this.currentSeason, timeOfDay);
      }
    }
  }

  private getTimeOfDayTempo(time: number): number {
    if (time >= 5 && time < 8) return 60;
    if (time >= 8 && time < 12) return 72;
    if (time >= 12 && time < 17) return 76;
    if (time >= 17 && time < 20) return 68;
    return 54;
  }

  private getTimeOfDayVolume(time: number): number {
    if (time >= 5 && time < 8) return 0.5;
    if (time >= 8 && time < 12) return 0.7;
    if (time >= 12 && time < 17) return 0.8;
    if (time >= 17 && time < 20) return 0.6;
    return 0.3;
  }

  stopMusic() {
    if (this.currentMusic) {
      clearInterval(this.currentMusic.interval);
      
      this.currentMusic.oscillators.forEach((osc) => {
        try { osc.stop(); } catch (e) {}
      });
      
      this.currentMusic.gainNodes.forEach((gain) => {
        try { gain.disconnect(); } catch (e) {}
      });
      
      this.currentMusic = null;
    }
  }

  setSeason(season: Season) {
    if (season !== this.currentSeason && this.currentMusic) {
      this.startMusic(season, this.currentTimeOfDay);
    }
  }

  dispose() {
    this.stopMusic();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const audioManager = new AudioManager();
