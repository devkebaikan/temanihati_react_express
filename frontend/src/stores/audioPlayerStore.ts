import { create } from 'zustand';

interface AudioPlayerState {
  activeKey: string | null; // e.g., "surah-1" or "ayah-1-5"
  qariId: string;
  isPlaying: boolean;
  setQariId: (qariId: string) => void;
  setPlayback: (activeKey: string | null, isPlaying: boolean) => void;
}

export const useAudioPlayerStore = create<AudioPlayerState>((set) => ({
  activeKey: null,
  qariId: '05',
  isPlaying: false,
  setQariId: (qariId) => set({ qariId }),
  setPlayback: (activeKey, isPlaying) => set({ activeKey, isPlaying }),
}));
