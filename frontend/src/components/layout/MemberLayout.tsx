import {
  Article,
  BookOpenText,
  Compass,
  GraduationCap,
  Heart,
  Notebook,
  ShieldCheck,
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
      { to: '/gotl', label: 'Guardian of Light', icon: ShieldCheck },
      { to: '/tadabbur', label: 'Tadabbur', icon: Notebook },
      { to: '/courses', label: 'Kelas Saya', icon: GraduationCap },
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
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-rose-100 md:bg-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-rose-100 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cta-gradient text-white shadow-soft">
              <Heart size={17} weight="fill" />
            </span>
            <span className="font-display text-lg font-semibold text-rose-900">
              TemaniHati
            </span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {sidebarGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6c5260]">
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
                            ? 'bg-rose-50 text-rose-700'
                            : 'text-[#6c5260] hover:bg-blush-50 hover:text-rose-700'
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

        <div className="border-t border-rose-100 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#6c5260] hover:bg-rose-50 hover:text-rose-700 transition-colors"
          >
            <SignOut size={18} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-rose-100 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cta-gradient text-white">
              <Heart size={16} weight="fill" />
            </span>
            <span className="font-display text-base font-semibold text-rose-900">
              TemaniHati
            </span>
          </div>

          <div className="hidden md:block text-sm text-[#6c5260]">
            Ruang Member
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-cream-800 border border-cream-200">
              <Star size={14} weight="fill" className="text-cream-500" />
              <span>{user?.starBalance ?? 0} Bintang</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-sm font-semibold text-rose-800">
                {initial}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-[#2b1722]">
                {displayName}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 md:pb-8">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}
