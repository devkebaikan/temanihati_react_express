import {
  Check,
  Copy,
  FacebookLogo,
  InstagramLogo,
  ShareNetwork,
  WhatsappLogo,
  X,
  XLogo,
} from '@phosphor-icons/react';
import { useEffect, useState } from 'react';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  url?: string;
}

export function ShareModal({
  open,
  onClose,
  title,
  description,
  url,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [igNotice, setIgNotice] = useState(false);

  const shareUrl =
    url || (typeof window !== 'undefined' ? window.location.href : '');
  const shareText = description ? `${title} — ${description}` : title;

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  }

  async function handleInstagramShare() {
    await handleCopy();
    setIgNotice(true);
    setTimeout(() => setIgNotice(false), 3500);
  }

  const channels = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`,
      bgClass: 'bg-[#25D366] text-white',
      icon: WhatsappLogo,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      bgClass: 'bg-[#1877F2] text-white',
      icon: FacebookLogo,
    },
    {
      name: 'Instagram',
      onClick: handleInstagramShare,
      bgClass:
        'bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white',
      icon: InstagramLogo,
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      bgClass: 'bg-black text-white',
      icon: XLogo,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan Kebaikan"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl border border-rose-100 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-200"
      >
        {/* Mobile bottom-sheet handle */}
        <div className="mx-auto -mt-2 h-1.5 w-10 rounded-full bg-gray-200 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#2b1722]">
              Bagikan Kebaikan
            </h2>
            <p className="mt-0.5 text-xs text-[#6c5260]">
              Ajak kerabat dan teman untuk bertumbuh dalam kebaikan bersama
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal bagikan"
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800"
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        {/* Preview Box */}
        <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50/70 p-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
            <ShareNetwork size={20} weight="duotone" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#2b1722]">
              {title}
            </p>
            <p className="truncate text-xs text-gray-500">{shareUrl}</p>
          </div>
        </div>

        {/* Share Channels */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Bagikan Ke
          </p>
          <div className="grid grid-cols-4 gap-3 text-center">
            {channels.map((ch) => {
              const Icon = ch.icon;
              if (ch.href) {
                return (
                  <a
                    key={ch.name}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col items-center gap-1.5"
                  >
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-full shadow-sm transition group-hover:scale-105 ${ch.bgClass}`}
                    >
                      <Icon size={24} weight="fill" />
                    </span>
                    <span className="text-xs font-medium text-gray-700">
                      {ch.name}
                    </span>
                  </a>
                );
              }
              return (
                <button
                  key={ch.name}
                  type="button"
                  onClick={ch.onClick}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full shadow-sm transition group-hover:scale-105 ${ch.bgClass}`}
                  >
                    <Icon size={24} weight="fill" />
                  </span>
                  <span className="text-xs font-medium text-gray-700">
                    {ch.name}
                  </span>
                </button>
              );
            })}
          </div>
          {igNotice && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-center text-xs font-medium text-rose-700">
              Tautan disalin! Silakan tempel di Instagram Story atau Bio.
            </p>
          )}
        </div>

        {/* Copy Link */}
        <div className="space-y-1.5 border-t border-gray-100 pt-4">
          <label className="block text-xs font-medium text-gray-600">
            Salin Tautan
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1.5 pl-3">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="min-w-0 flex-1 bg-transparent text-xs text-gray-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-800"
            >
              {copied ? (
                <>
                  <Check size={14} weight="bold" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy size={14} />
                  Salin
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ShareButtonProps {
  title: string;
  description?: string;
  url?: string;
  label?: string;
  iconOnly?: boolean;
  className?: string;
}

export function ShareButton({
  title,
  description,
  url,
  label = 'Bagikan',
  iconOnly = false,
  className,
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);

  const defaultClass = iconOnly
    ? 'inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#ebd9e0] bg-white text-[#6c5260] shadow-xs transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700'
    : 'btn-outline text-xs';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        title={label}
        className={className ?? defaultClass}
      >
        <ShareNetwork size={iconOnly ? 17 : 15} />
        {!iconOnly && <span>{label}</span>}
      </button>
      <ShareModal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        description={description}
        url={url}
      />
    </>
  );
}
