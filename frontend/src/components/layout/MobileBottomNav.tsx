import {
  BookOpenText,
  CalendarBlank,
  House,
  Sparkle,
  UserCircle,
} from '@phosphor-icons/react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

export function MobileBottomNav() {
  const user = useAuthStore((s) => s.user);

  const items = [
    { to: '/', label: 'Beranda', icon: House, end: true },
    { to: '/quran', label: 'Mushaf', icon: BookOpenText, end: false },
    { to: '/light-journey', label: 'Light Journey', icon: Sparkle, end: false },
    { to: '/events', label: 'Kegiatan', icon: CalendarBlank, end: false },
    {
      to: user ? '/dashboard' : '/login',
      label: user ? 'Dashboard' : 'Masuk',
      icon: UserCircle,
      end: false,
    },
  ];

  return (
    <nav
      aria-label="Navigasi bawah mobile"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[#ebd9e0] bg-[#faf6f4]/95 backdrop-blur-md dark:border-[#3d2431] dark:bg-[#160d12]/95 md:hidden"
    >
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#be416a]'
                    : 'text-[#6c5260] hover:text-[#be416a]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={21}
                    weight={isActive ? 'fill' : 'regular'}
                    aria-hidden="true"
                  />
                  <span className="truncate max-w-[68px]">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
