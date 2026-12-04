import { create } from 'zustand';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PwaState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isIosSafari: boolean;
  setDeferredPrompt: (ev: BeforeInstallPromptEvent | null) => void;
  setInstalled: (installed: boolean) => void;
  setIosSafari: (ios: boolean) => void;
  triggerInstall: () => Promise<'prompted' | 'ios' | 'unavailable'>;
}

function checkIsInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean(nav.standalone)
  );
}

function checkIsIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  return isIos && isSafari;
}

export const usePwaStore = create<PwaState>((set, get) => ({
  deferredPrompt: null,
  isInstalled: checkIsInstalled(),
  isIosSafari: checkIsIosSafari(),
  setDeferredPrompt: (deferredPrompt) => set({ deferredPrompt }),
  setInstalled: (isInstalled) => set({ isInstalled }),
  setIosSafari: (isIosSafari) => set({ isIosSafari }),
  triggerInstall: async () => {
    const { deferredPrompt, isIosSafari } = get();
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      set({ deferredPrompt: null });
      if (choice.outcome === 'accepted') {
        set({ isInstalled: true });
      }
      return 'prompted';
    }
    if (isIosSafari) {
      return 'ios';
    }
    return 'unavailable';
  },
}));

let listenersInitialized = false;

export function initPwaListeners() {
  if (typeof window === 'undefined' || listenersInitialized) return;
  listenersInitialized = true;

  usePwaStore.setState({
    isInstalled: checkIsInstalled(),
    isIosSafari: checkIsIosSafari(),
  });

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    usePwaStore
      .getState()
      .setDeferredPrompt(e as BeforeInstallPromptEvent);
  });

  window.addEventListener('appinstalled', () => {
    usePwaStore.getState().setInstalled(true);
    usePwaStore.getState().setDeferredPrompt(null);
  });

  if (import.meta.env.DEV && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    });
  }
}
