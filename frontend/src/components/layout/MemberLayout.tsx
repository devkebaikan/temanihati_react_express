import {
  Article,
  BookOpenText,
  Compass,
  GraduationCap,
  Notebook,
  SignOut,
  Sparkle,
  Star,
  Ticket,
  Trophy,
  User,
} from '@phosphor-icons/react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { MobileBottomNav } from './MobileBottomNav';

const sidebarGroups = [
  {
    title: 'Pembelajaran',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: Compass, end: true },
      { to: '/light-journey', label: 'Light Journey', icon: Sparkle },
      { to: '/quran', label: 'Al-Qur\'an', icon: BookOpenText },
      { to: '/tadabbur', label: 'Ruang Tadabbur', icon: Notebook },
      { to: '/my-courses', label: 'Kelas Saya', icon: GraduationCap },
      { to: '/leaderboard', label: 'Klasemen', icon: Trophy },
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

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless of network error
    } finally {
      clearSession();
      navigate('/login');
    }
  };

  const displayName = user?.profile?.fullName || user?.email || 'Sahabat';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen flex bg-[#faf6f4] text-[#2b1722]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-[#ebd9e0] md:bg-white/90">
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

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#784a28] border border-[#ebd9e0] shadow-sm">
              <Star size={14} weight="fill" className="text-[#c4824d]" />
              <span>{user?.starBalance ?? 0} Bintang</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f6ede9] border border-[#ebd9e0] text-sm font-semibold text-[#982d50]">
                {initial}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-[#2b1722]">
                {displayName}
              </span>
            </div>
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
