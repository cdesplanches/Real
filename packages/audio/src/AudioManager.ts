export interface AudioConfig {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  isMuted: boolean;
}

export class AudioManager {
  private config: AudioConfig = {
    masterVolume: 1,
    musicVolume: 0.7,
    sfxVolume: 1,
    isMuted: false,
  };

  private audioContext: AudioContext | null = null;

  setVolume(category: 'master' | 'music' | 'sfx', volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    switch (category) {
      case 'master':
        this.config.masterVolume = clamped;
        break;
      case 'music':
        this.config.musicVolume = clamped;
        break;
      case 'sfx':
        this.config.sfxVolume = clamped;
        break;
    }
  }

  setMuted(muted: boolean): void {
    this.config.isMuted = muted;
  }

  getConfig(): AudioConfig {
    return { ...this.config };
  }

  dispose(): void {
    this.audioContext?.close();
    this.audioContext = null;
  }
}
