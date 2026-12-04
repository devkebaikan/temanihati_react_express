import {
  Article,
  BookOpenText,
  CaretDown,
  Compass,
  GraduationCap,
  HandsPraying,
  House,
  Notebook,
  ShieldCheck,
  SignOut,
  Sparkle,
  Ticket,
  User,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { SeoHead } from '../seo/SeoHead';
import { MobileBottomNav } from './MobileBottomNav';

const sidebarGroups = [
  {
    title: 'Pembelajaran',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: Compass, end: true },
      { to: '/teman-langkah', label: 'Teman Langkah', icon: Sparkle },
      { to: '/quran', label: 'Al-Qur\'an', icon: BookOpenText },
      { to: '/doa', label: 'Doa & Dzikir', icon: HandsPraying },
      { to: '/tadabbur', label: 'Ruang Tadabbur', icon: Notebook },
      { to: '/my-courses', label: 'Kelas Saya', icon: GraduationCap },
    ],
  },
  {
    title: 'Koleksi & Akun',
    items: [
      { to: '/my-articles', label: 'Artikel Saya', icon: Article },
      { to: '/tickets', label: 'Tiket Event', icon: Ticket },
      { to: '/profile', label: 'Profil & Pengaturan', icon: User },
    ],
  },
];

export function MemberLayout() {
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
      // Clear local session regardless of network error
    } finally {
      clearSession();
      setMenuOpen(false);
      navigate('/login');
    }
  };

  const displayName = user?.profile?.fullName || user?.email || 'Sahabat';
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="min-h-screen flex bg-[#faf6f4] text-[#2b1722]">
      <SeoHead title="Ruang Member" noIndex />
      {/* Desktop Sidebar (Fixed / Sticky) */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-r md:border-[#ebd9e0] md:bg-white/90">
        <div className="flex h-16 items-center border-b border-[#ebd9e0] px-5">
          <Link to="/" className="py-1">
            <img
              src="/image/th2.png"
              alt="Temani Hati"
              className="h-8 w-auto object-contain"
            />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {sidebarGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6c5260]">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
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
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[#ebd9e0] p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#6c5260] hover:bg-[#f6ede9] hover:text-[#982d50] transition-colors"
          >
            <SignOut size={18} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 sm:px-6"
          style={{
            background: 'rgba(250, 246, 244, 0.88)',
            backdropFilter: 'blur(16px)',
            borderColor: 'rgba(235, 217, 224, 0.6)',
          }}
        >
          <div className="flex items-center md:hidden">
            <Link to="/">
              <img
                src="/image/th2.png"
                alt="Temani Hati"
                className="h-8 w-auto object-contain"
              />
            </Link>
          </div>

          <div className="hidden md:block text-xs font-medium uppercase tracking-[0.16em] text-[#6c5260]">
            Ruang Teduh Member
          </div>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="true"
              aria-label={`Menu akun ${displayName}`}
              className={`group inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/60 p-1 pr-3 shadow-sm backdrop-blur-md transition-all duration-200 hover:border-white/80 hover:bg-white/80 hover:shadow-md ${
                menuOpen ? 'border-white/80 bg-white/80 shadow-md' : ''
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
                      {user?.profile?.fullName ?? 'Member'}
                    </p>
                    <p className="text-[11px] text-[#6c5260] truncate">
                      {user?.email}
                    </p>
                  </div>

                  <Link
                    to="/"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                  >
                    <House size={15} className="text-[#be416a]" />
                    <span>Beranda</span>
                  </Link>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                  >
                    <User size={15} className="text-[#be416a]" />
                    <span>Profil &amp; Pengaturan</span>
                  </Link>

                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/temanimin"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#be416a] hover:bg-[#f6ede9]"
                    >
                      <ShieldCheck size={15} weight="fill" />
                      <span>Admin Panel</span>
                    </Link>
                  )}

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

        <main className="flex-1 p-4 pb-24 sm:p-6 lg:p-8 md:pb-10">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}
