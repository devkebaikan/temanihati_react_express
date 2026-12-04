import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthShellProps {
  mode: 'login' | 'register';
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthShell({ mode, title, subtitle, children }: AuthShellProps) {
  const isLogin = mode === 'login';

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#faf6f4] text-[#2b1722] flex flex-col justify-between">
      {/* Custom Editorial Background Illustration */}
      <img
        src="/image/auth-bg.jpg"
        alt=""
        aria-hidden="true"
        width={1920}
        height={1080}
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none opacity-45 md:opacity-100"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-start justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <div>
          <Link to="/" className="inline-flex items-center">
            <img
              src="/image/th2.png"
              alt="Temani Hati"
              width={116}
              height={36}
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </Link>
          <div className="mt-2 hidden sm:block border-t border-[#2b1722]/15 pt-1.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6c5260] transition-colors hover:text-[#be416a]"
            >
              <ArrowLeft size={12} aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>

        {/* <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/"
            className="sm:hidden inline-flex items-center gap-1 text-xs font-medium text-[#6c5260] hover:text-[#be416a]"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            <span>Beranda</span>
          </Link>
          <Link
            to={isLogin ? '/register' : '/login'}
            className="hidden sm:inline-flex text-xs font-semibold text-[#2b1722] transition-colors hover:text-[#be416a]"
          >
            {isLogin ? 'Daftar Akun' : 'Masuk Akun'}
          </Link>
          <Link
            to={isLogin ? '/register' : '/login'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#be416a] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#982d50]"
          >
            <span>{isLogin ? 'Daftar' : 'Masuk'}</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div> */}
      </header>

      {/* Centered Floating Auth Card */}
      <main className="relative z-10 mx-auto my-auto w-full max-w-[436px] px-4 py-8">
        <div className="rounded-[28px] border border-[#ebd9e0]/90 bg-white p-7 sm:p-9 shadow-[0_24px_60px_-18px_rgba(43,23,34,0.12)]">
          <div className="mb-6 text-center">
            <h1 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#2b1722] leading-tight">
              {title}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-[#6c5260] leading-relaxed max-w-[300px] mx-auto">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </main>

      {/* Minimal Bottom Footer */}
      <footer className="relative z-10 px-4 pb-5 pt-2 text-center text-xs text-[#6c5260]">
        <span>© {new Date().getFullYear()} Temani Hati</span>
        <span className="mx-2 text-[#ebd9e0]" aria-hidden="true">
          |
        </span>
        <Link to="/tentang" className="transition-colors hover:text-[#be416a] hover:underline">
          Tentang Kami
        </Link>
      </footer>
    </div>
  );
}
