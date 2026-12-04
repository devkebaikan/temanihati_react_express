import { DownloadSimple, Export, X } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { usePwaStore } from '../../stores/pwaStore';

const SESSION_KEY = 'th_pwa_installer_shown_session';
const AUTO_HIDE_MS = 8000; // 8 seconds

function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 767px)').matches;
}

function isWithinCooldown(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markShown() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

export function MobilePwaInstaller() {
  const { deferredPrompt, isInstalled, isIosSafari, triggerInstall } =
    usePwaStore();

  const [visible, setVisible] = useState(false);
  const [progressWidth, setProgressWidth] = useState('100%');

  useEffect(() => {
    if (isInstalled || !isMobileViewport() || isWithinCooldown()) {
      return;
    }

    if (deferredPrompt) {
      setVisible(true);
      markShown();
      return;
    }

    if (isIosSafari) {
      const iosTimer = setTimeout(() => {
        setVisible(true);
        markShown();
      }, 1500);
      return () => clearTimeout(iosTimer);
    }
  }, [deferredPrompt, isInstalled, isIosSafari]);

  useEffect(() => {
    if (!visible) return;

    const animFrame = requestAnimationFrame(() => {
      setProgressWidth('0%');
    });

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, AUTO_HIDE_MS);

    return () => {
      cancelAnimationFrame(animFrame);
      clearTimeout(hideTimer);
    };
  }, [visible]);

  async function handleInstallClick() {
    await triggerInstall();
    setVisible(false);
  }

  function handleDismiss() {
    markShown();
    setVisible(false);
  }

  if (!visible || isInstalled) return null;

  return (
    <div
      className="fixed bottom-4 inset-x-4 z-50 md:hidden"
      role="region"
      aria-label="Pasang Aplikasi Temani Hati"
    >
      <div className="relative overflow-hidden rounded-2xl border border-rose-200 bg-white/95 p-3.5 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <img
            src="/logo.webp"
            alt="Temani Hati"
            className="h-11 w-11 shrink-0 rounded-xl border border-rose-100 object-contain"
          />

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#2b1722]">
              Pasang Aplikasi Temani Hati
            </p>
            {isIosSafari ? (
              <p className="mt-0.5 text-[11px] leading-snug text-[#6c5260]">
                Ketuk ikon{' '}
                <Export size={12} className="inline -mt-0.5 text-rose-700" />{' '}
                <strong>Bagikan</strong> lalu pilih{' '}
                <strong>Tambah ke Layar Utama</strong>.
              </p>
            ) : (
              <p className="mt-0.5 text-[11px] leading-snug text-[#6c5260]">
                Akses lebih cepat &amp; ringan langsung dari layar utama HP.
              </p>
            )}
          </div>

          {!isIosSafari && deferredPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-rose-700 px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-rose-800"
            >
              <DownloadSimple size={14} weight="bold" />
              Pasang
            </button>
          )}

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup banner pasang aplikasi"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={15} weight="bold" />
          </button>
        </div>

        {/* 8-second auto-dismiss progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-100">
          <div
            className="h-full bg-rose-600 transition-[width] ease-linear"
            style={{
              width: progressWidth,
              transitionDuration: `${AUTO_HIDE_MS}ms`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
