import {
  ArrowLeft,
  Article,
  CalendarBlank,
  CaretDown,
  ChartPieSlice,
  Compass,
  GraduationCap,
  Heart,
  House,
  Megaphone,
  Receipt,
  ShieldCheck,
  SignOut,
  Sparkle,
  Users,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { SeoHead } from '../seo/SeoHead';

const adminNav = [
  { to: '/temanimin', label: 'Ringkasan', icon: ChartPieSlice, end: true },
  { to: '/temanimin/invoices', label: 'Invoice & Bayar', icon: Receipt },
  { to: '/temanimin/courses', label: 'Kelas & Materi', icon: GraduationCap },
  { to: '/temanimin/events', label: 'Kegiatan & Peserta', icon: CalendarBlank },
  { to: '/temanimin/articles', label: 'Artikel & Moderasi', icon: Article },
  { to: '/temanimin/home-modal', label: 'Modal Beranda', icon: Megaphone },
  { to: '/temanimin/users', label: 'Member', icon: Users },
  { to: '/temanimin/amalans', label: 'Template Amalan', icon: Sparkle },
  { to: '/temanimin/moods', label: 'Mood & Motivasi', icon: Heart },
];

export function AdminLayout() {
  const { user, clearSession } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore error
    } finally {
      clearSession();
      setMenuOpen(false);
      navigate('/login');
    }
  };

  const displayName = user?.profile?.fullName || user?.email || 'Admin';
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="min-h-screen flex bg-[#faf6f4] text-[#2b1722]">
      <SeoHead title="Admin Panel" noIndex />
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-r md:border-[#ebd9e0] md:bg-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#ebd9e0] px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#be416a] text-white">
            <ShieldCheck size={18} weight="fill" />
          </span>
          <div>
            <p className="font-display text-base font-semibold text-[#2b1722] leading-none">
              TemaniMin
            </p>
            <p className="text-[10px] uppercase tracking-wider text-[#6c5260] mt-0.5">
              Admin Panel
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#f6ede9] text-[#be416a]'
                      : 'text-[#6c5260] hover:bg-[#f6ede9]/60 hover:text-[#be416a]'
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#ebd9e0] p-3 space-y-1">
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#6c5260] hover:bg-[#f6ede9]/60"
          >
            <ArrowLeft size={16} />
            <span>Area Member</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#982d50] hover:bg-[#f6ede9]"
          >
            <SignOut size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#ebd9e0] bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 md:hidden">
            <span className="font-display text-base font-semibold text-[#be416a]">
              TemaniMin
            </span>
            <Link to="/temanimin" className="text-xs font-medium text-[#6c5260]">
              Ringkasan
            </Link>
            <Link
              to="/temanimin/articles"
              className="text-xs font-medium text-[#6c5260]"
            >
              Artikel
            </Link>
          </div>
          <div className="hidden md:block text-xs font-semibold uppercase tracking-[0.16em] text-[#6c5260]">
            Panel Pengelola Temani Hati
          </div>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="true"
              aria-label={`Menu akun ${displayName}`}
              className={`group inline-flex items-center gap-2 rounded-full border border-[#ebd9e0]/80 bg-white/80 p-1 pr-3 shadow-sm backdrop-blur-md transition-all duration-200 hover:border-[#be416a]/40 hover:bg-white hover:shadow-md ${
                menuOpen ? 'border-[#be416a]/40 bg-white shadow-md' : ''
              }`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-[#be416a] text-xs font-semibold tracking-wide text-white">
                {initials}
              </span>
              <CaretDown
                size={14}
                weight="bold"
                className={`text-gray-400 transition-all duration-200 group-hover:text-gray-600 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full pt-2 w-56 z-50">
                <div className="rounded-2xl border border-[#ebd9e0] bg-white p-2 shadow-lg space-y-0.5">
                  <div className="px-3 py-2 border-b border-[#ebd9e0]/60 mb-1">
                    <p className="text-xs font-semibold text-[#2b1722] truncate">
                      {user?.profile?.fullName ?? 'Admin'}
                    </p>
                    <p className="text-[11px] text-[#6c5260] truncate">
                      {user?.email}
                    </p>
                  </div>

                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                  >
                    <Compass size={15} className="text-[#be416a]" />
                    <span>Area Member</span>
                  </Link>
                  <Link
                    to="/"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                  >
                    <House size={15} className="text-[#be416a]" />
                    <span>Beranda</span>
                  </Link>

                  <div className="pt-1 mt-1 border-t border-[#ebd9e0]/60">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#982d50] hover:bg-[#f6ede9]"
                    >
                      <SignOut size={15} />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
