import { Heart, List, SignIn, Sparkle, X } from '@phosphor-icons/react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { MobileBottomNav } from './MobileBottomNav';

const navLinks = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/quran', label: 'Al-Qur\'an' },
  { to: '/light-journey', label: 'Light Journey' },
  { to: '/courses', label: 'Kelas' },
  { to: '/events', label: 'Kegiatan' },
  { to: '/articles', label: 'Jurnal' },
];

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const user = useAuthStore((s) => s.user);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf6f4] text-[#2b1722]">
      <header className="sticky top-0 z-30 border-b border-rose-100/80 bg-[#faf6f4]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-cta-gradient text-white shadow-soft">
              <Heart size={19} weight="fill" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-rose-900">
              TemaniHati
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-1 rounded-full border border-rose-100 bg-white/80 px-2 py-1 shadow-card"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-rose-50 text-rose-700'
                      : 'text-[#6c5260] hover:text-rose-600'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-cta-gradient px-4 py-2 text-sm font-medium text-white shadow-soft hover:opacity-95 transition-opacity"
              >
                <Sparkle size={16} weight="fill" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-800 hover:bg-rose-50 transition-colors"
                >
                  <SignIn size={16} />
                  <span>Masuk</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-full bg-cta-gradient px-4 py-2 text-sm font-medium text-white shadow-soft hover:opacity-95 transition-opacity"
                >
                  Daftar
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-100 bg-white text-rose-900 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-rose-100 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-rose-50 text-rose-700'
                        : 'text-[#6c5260] hover:bg-blush-50'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      <footer className="border-t border-rose-100 bg-white py-10 pb-24 md:pb-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-display text-lg font-semibold text-rose-900">
              TemaniHati
            </p>
            <p className="text-sm text-[#6c5260]">
              Ruang tenang menemani perjalanan ibadah, hafalan, dan tadabbur harianmu.
            </p>
          </div>
          <p className="text-xs text-[#6c5260]">
            © {new Date().getFullYear()} TemaniHati. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      <MobileBottomNav />
    </div>
  );
}
