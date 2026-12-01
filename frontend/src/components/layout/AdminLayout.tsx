import {
  ArrowLeft,
  Article,
  CalendarBlank,
  ChartPieSlice,
  GraduationCap,
  ShieldCheck,
  SignOut,
  Sparkle,
  Users,
} from '@phosphor-icons/react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';

const adminNav = [
  { to: '/temanimin', label: 'Ringkasan', icon: ChartPieSlice, end: true },
  { to: '/temanimin/articles', label: 'Moderasi Artikel', icon: Article },
  { to: '/temanimin/courses', label: 'Kelas & Materi', icon: GraduationCap },
  { to: '/temanimin/events', label: 'Kegiatan & Peserta', icon: CalendarBlank },
  { to: '/temanimin/users', label: 'Member & Bintang', icon: Users },
  { to: '/temanimin/amalans', label: 'Template Amalan', icon: Sparkle },
];

export function AdminLayout() {
  const { user, clearSession } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore error
    } finally {
      clearSession();
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#faf6f4] text-[#2b1722]">
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-[#ebd9e0] md:bg-white">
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

        <nav className="flex-1 px-3 py-5 space-y-1">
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
          <div className="text-xs font-medium text-[#2b1722]">
            {user?.profile?.fullName ?? user?.email}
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
