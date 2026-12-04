import {
  Article,
  BookBookmark,
  BookOpenText,
  CalendarBlank,
  CaretDown,
  Compass,
  DownloadSimple,
  EnvelopeSimple,
  GraduationCap,
  House,
  Info,
  InstagramLogo,
  List,
  ShieldCheck,
  SignIn,
  SignOut,
  Sparkle,
  Ticket,
  User,
  X,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { usePwaStore } from '../../stores/pwaStore';
import { MobileBottomNav } from './MobileBottomNav';

const navLinks = [
  { to: '/', label: 'Beranda', icon: House, end: true },
  { to: '/teman-langkah', label: 'Teman Langkah', icon: Sparkle },
];

const belajarDropdownLinks = [
  {
    to: '/quran',
    label: "Al-Qur'an",
    desc: 'Baca, terjemah, dan tadabbur mushaf',
    icon: BookOpenText,
  },
  {
    to: '/doa',
    label: 'Doa & Dzikir',
    desc: 'Kumpulan doa harian dan dzikir pagi-petang',
    icon: BookBookmark,
  },
  {
    to: '/courses',
    label: 'Kelas',
    desc: 'Kelas tematik dan pembinaan muslimah',
    icon: GraduationCap,
  },
];

const jelajahDropdownLinks = [
  {
    to: '/events',
    label: 'Kegiatan',
    desc: 'Agenda kajian, kelas langsung, & silaturahmi',
    icon: CalendarBlank,
  },
  {
    to: '/articles',
    label: 'Jurnal',
    desc: 'Artikel, refleksi, & tulisan inspiratif',
    icon: Article,
  },
];

const tentangDropdownLinks = [
  { to: '/tentang', label: 'Tentang Kami', desc: 'Visi, misi, dan perjalanan Temani Hati' },
  { to: '/komunitas', label: 'Komunitas', desc: 'Ruang ukhuwah, Mood Circle, & program' },
];

const accountMenuLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: Compass },
  { to: '/teman-langkah', label: 'Teman Langkah', icon: Sparkle },
  { to: '/my-courses', label: 'Kelas Saya', icon: GraduationCap },
  { to: '/tickets', label: 'Tiket Event', icon: Ticket },
  { to: '/profile', label: 'Profil & Pengaturan', icon: User },
];

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [belajarOpen, setBelajarOpen] = useState(false);
  const [mobileBelajarOpen, setMobileBelajarOpen] = useState(false);
  const [jelajahOpen, setJelajahOpen] = useState(false);
  const [mobileJelajahOpen, setMobileJelajahOpen] = useState(false);
  const [tentangOpen, setTentangOpen] = useState(false);
  const [mobileTentangOpen, setMobileTentangOpen] = useState(false);
  const [dashOpen, setDashOpen] = useState(false);
  const [pwaManualHint, setPwaManualHint] = useState(false);

  const { isInstalled, isIosSafari, triggerInstall } = usePwaStore();

  const belajarRef = useRef<HTMLDivElement | null>(null);
  const jelajahRef = useRef<HTMLDivElement | null>(null);
  const tentangRef = useRef<HTMLDivElement | null>(null);
  const dashRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);

  const { user, clearSession } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const isBelajarActive =
    location.pathname.startsWith('/quran') ||
    location.pathname.startsWith('/doa') ||
    location.pathname.startsWith('/courses');
  const isJelajahActive =
    location.pathname.startsWith('/events') ||
    location.pathname.startsWith('/articles');
  const isTentangActive =
    location.pathname === '/tentang' || location.pathname === '/komunitas';

  useEffect(() => {
    setBelajarOpen(false);
    setJelajahOpen(false);
    setTentangOpen(false);
    setDashOpen(false);
    setMobileMenuOpen(false);
    setMobileBelajarOpen(isBelajarActive);
    setMobileJelajahOpen(isJelajahActive);
    setMobileTentangOpen(isTentangActive);
  }, [location.pathname, isBelajarActive, isJelajahActive, isTentangActive]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (belajarRef.current && !belajarRef.current.contains(target)) {
        setBelajarOpen(false);
      }
      if (jelajahRef.current && !jelajahRef.current.contains(target)) {
        setJelajahOpen(false);
      }
      if (tentangRef.current && !tentangRef.current.contains(target)) {
        setTentangOpen(false);
      }
      if (dashRef.current && !dashRef.current.contains(target)) {
        setDashOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setBelajarOpen(false);
        setJelajahOpen(false);
        setTentangOpen(false);
        setDashOpen(false);
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      drawerCloseRef.current?.focus();
    }, 50);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore error
    } finally {
      clearSession();
      setDashOpen(false);
      setMobileMenuOpen(false);
      navigate('/login');
    }
  };

  const displayName = user?.profile?.fullName || 'Dashboard';
  const userInitials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="min-h-screen flex flex-col bg-[#faf6f4] text-[#2b1722]">
      <header
        className="sticky top-0 z-40 w-full border-b"
        style={{
          background: 'rgba(250, 246, 244, 0.9)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderColor: 'rgba(235, 217, 224, 0.7)',
        }}
      >
        <div className="container-xl">
          <div className="flex h-16 lg:h-[72px] items-center justify-between gap-4">
            <Link to="/" className="py-1.5 flex items-center gap-2.5 shrink-0">
              <img
                src="/image/th2.png"
                alt="Temani Hati"
                width={120}
                height={40}
                className="h-9 lg:h-10 w-auto object-contain"
              />
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden lg:flex items-center gap-6 xl:gap-7"
            >
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `nav-link whitespace-nowrap ${isActive ? 'active' : ''}`
                }
              >
                Beranda
              </NavLink>

              {/* Dropdown Belajar */}
              <div
                ref={belajarRef}
                className="relative"
                onMouseEnter={() => setBelajarOpen(true)}
                onMouseLeave={() => setBelajarOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setBelajarOpen((prev) => !prev)}
                  aria-expanded={belajarOpen}
                  aria-haspopup="true"
                  className={`nav-link inline-flex items-center gap-1 py-1 whitespace-nowrap ${
                    isBelajarActive ? 'active' : ''
                  }`}
                >
                  <span>Belajar</span>
                  <CaretDown
                    size={13}
                    weight="bold"
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                      belajarOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`absolute left-0 top-full pt-2.5 w-72 z-50 transition-all duration-200 ease-out motion-reduce:transition-none ${
                    belajarOpen
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 -translate-y-1 pointer-events-none'
                  }`}
                >
                  <div className="rounded-2xl border border-[#ebd9e0] bg-white p-2 shadow-lg">
                    {belajarDropdownLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          tabIndex={belajarOpen ? 0 : -1}
                          className={({ isActive }) =>
                            `flex items-start gap-3 rounded-xl px-3.5 py-2.5 transition-colors ${
                              isActive
                                ? 'bg-[#f6ede9] text-[#be416a]'
                                : 'text-[#2b1722] hover:bg-[#faf6f4]'
                            }`
                          }
                        >
                          <Icon
                            size={18}
                            className="mt-0.5 shrink-0 text-[#be416a]"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-semibold">{item.label}</p>
                            <p className="text-xs text-[#6c5260] mt-0.5">
                              {item.desc}
                            </p>
                          </div>
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              </div>

              {navLinks.slice(1).map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `nav-link whitespace-nowrap ${isActive ? 'active' : ''}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              {/* Dropdown Jelajah */}
              <div
                ref={jelajahRef}
                className="relative"
                onMouseEnter={() => setJelajahOpen(true)}
                onMouseLeave={() => setJelajahOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setJelajahOpen((prev) => !prev)}
                  aria-expanded={jelajahOpen}
                  aria-haspopup="true"
                  className={`nav-link inline-flex items-center gap-1 py-1 whitespace-nowrap ${
                    isJelajahActive ? 'active' : ''
                  }`}
                >
                  <span>Jelajah</span>
                  <CaretDown
                    size={13}
                    weight="bold"
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                      jelajahOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`absolute left-0 top-full pt-2.5 w-72 z-50 transition-all duration-200 ease-out motion-reduce:transition-none ${
                    jelajahOpen
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 -translate-y-1 pointer-events-none'
                  }`}
                >
                  <div className="rounded-2xl border border-[#ebd9e0] bg-white p-2 shadow-lg">
                    {jelajahDropdownLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          tabIndex={jelajahOpen ? 0 : -1}
                          className={({ isActive }) =>
                            `flex items-start gap-3 rounded-xl px-3.5 py-2.5 transition-colors ${
                              isActive
                                ? 'bg-[#f6ede9] text-[#be416a]'
                                : 'text-[#2b1722] hover:bg-[#faf6f4]'
                            }`
                          }
                        >
                          <Icon
                            size={18}
                            className="mt-0.5 shrink-0 text-[#be416a]"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-semibold">{item.label}</p>
                            <p className="text-xs text-[#6c5260] mt-0.5">
                              {item.desc}
                            </p>
                          </div>
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Dropdown Tentang */}
              <div
                ref={tentangRef}
                className="relative"
                onMouseEnter={() => setTentangOpen(true)}
                onMouseLeave={() => setTentangOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setTentangOpen((prev) => !prev)}
                  aria-expanded={tentangOpen}
                  aria-haspopup="true"
                  className={`nav-link inline-flex items-center gap-1 py-1 whitespace-nowrap ${
                    isTentangActive ? 'active' : ''
                  }`}
                >
                  <span>Tentang</span>
                  <CaretDown
                    size={13}
                    weight="bold"
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                      tentangOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`absolute left-0 top-full pt-2.5 w-64 z-50 transition-all duration-200 ease-out motion-reduce:transition-none ${
                    tentangOpen
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 -translate-y-1 pointer-events-none'
                  }`}
                >
                  <div className="rounded-2xl border border-[#ebd9e0] bg-white p-2 shadow-lg">
                    {tentangDropdownLinks.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        tabIndex={tentangOpen ? 0 : -1}
                        className={({ isActive }) =>
                          `block rounded-xl px-3.5 py-2.5 transition-colors ${
                            isActive
                              ? 'bg-[#f6ede9] text-[#be416a]'
                              : 'text-[#2b1722] hover:bg-[#faf6f4]'
                          }`
                        }
                      >
                        <p className="text-sm font-semibold">{item.label}</p>
                        <p className="text-xs text-[#6c5260] mt-0.5">
                          {item.desc}
                        </p>
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            </nav>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {user ? (
                <div ref={dashRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setDashOpen((prev) => !prev)}
                    aria-expanded={dashOpen}
                    aria-haspopup="true"
                    aria-label={`Menu akun ${displayName}`}
                    className={`group hidden lg:inline-flex items-center gap-2 rounded-full border border-[#ebd9e0] bg-white p-1 pr-3 transition-colors duration-200 hover:border-[#be416a]/40 hover:bg-[#f6ede9]/50 ${
                      dashOpen ? 'border-[#be416a]/50 bg-[#f6ede9]/60' : ''
                    }`}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#be416a] text-xs font-semibold tracking-wide text-white">
                      {userInitials}
                    </span>

                    <CaretDown
                      size={14}
                      weight="bold"
                      aria-hidden="true"
                      className={`text-[#6c5260] transition-transform duration-200 group-hover:text-[#be416a] ${
                        dashOpen ? 'rotate-180 text-[#be416a]' : ''
                      }`}
                    />
                  </button>

                  <div
                    className={`absolute right-0 top-full pt-2.5 w-56 z-50 transition-all duration-200 ease-out motion-reduce:transition-none ${
                      dashOpen
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 -translate-y-1 pointer-events-none'
                    }`}
                  >
                    <div className="rounded-2xl border border-[#ebd9e0] bg-white p-2 shadow-lg space-y-0.5">
                      <div className="px-3 py-2 border-b border-[#ebd9e0]/60 mb-1">
                        <p className="text-xs font-semibold text-[#2b1722] truncate">
                          {user.profile?.fullName ?? 'Member'}
                        </p>
                        <p className="text-[11px] text-[#6c5260] truncate">
                          {user.email}
                        </p>
                      </div>

                      {accountMenuLinks.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            tabIndex={dashOpen ? 0 : -1}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9] transition-colors"
                          >
                            <Icon size={15} className="text-[#be416a]" aria-hidden="true" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}

                      {user.role === 'ADMIN' && (
                        <Link
                          to="/temanimin"
                          tabIndex={dashOpen ? 0 : -1}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#be416a] hover:bg-[#f6ede9] transition-colors"
                        >
                          <ShieldCheck size={15} weight="fill" aria-hidden="true" />
                          <span>Admin Panel</span>
                        </Link>
                      )}

                      <div className="pt-1 mt-1 border-t border-[#ebd9e0]/60">
                        <button
                          type="button"
                          tabIndex={dashOpen ? 0 : -1}
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#982d50] hover:bg-[#f6ede9] transition-colors"
                        >
                          <SignOut size={15} aria-hidden="true" />
                          <span>Keluar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="hidden sm:inline-flex btn-outline text-xs px-4 py-2"
                  >
                    <SignIn size={15} aria-hidden="true" />
                    <span>Masuk</span>
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary text-xs px-4 sm:px-5 py-2.5"
                  >
                    Daftar
                  </Link>
                </>
              )}

              {user ? (
                <button
                  ref={menuButtonRef}
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-nav-drawer"
                  aria-label={`Buka menu navigasi dan akun ${displayName}`}
                  className={`group inline-flex lg:hidden items-center gap-2 rounded-full border border-[#ebd9e0] bg-white p-1 pr-3 transition-colors duration-200 hover:border-[#be416a]/40 hover:bg-[#f6ede9]/50 ${
                    mobileMenuOpen ? 'border-[#be416a]/50 bg-[#f6ede9]/60' : ''
                  }`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#be416a] text-xs font-semibold tracking-wide text-white">
                    {userInitials}
                  </span>

                  <CaretDown
                    size={14}
                    weight="bold"
                    aria-hidden="true"
                    className={`text-[#6c5260] transition-transform duration-200 group-hover:text-[#be416a] ${
                      mobileMenuOpen ? 'rotate-180 text-[#be416a]' : ''
                    }`}
                  />
                </button>
              ) : (
                <button
                  ref={menuButtonRef}
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#ebd9e0] bg-white text-[#2b1722] transition-colors hover:bg-[#f6ede9]/70 lg:hidden"
                  aria-label="Buka menu navigasi"
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-nav-drawer"
                >
                  <List size={20} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Over Drawer (Right) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        {/* Backdrop */}
        <div
          onClick={() => {
            setMobileMenuOpen(false);
            menuButtonRef.current?.focus();
          }}
          className={`fixed inset-0 bg-[#2b1722]/35 transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Drawer Panel */}
        <aside
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          className={`fixed top-0 right-0 bottom-0 flex w-[min(84vw,340px)] flex-col border-l border-[#ebd9e0] bg-[#faf6f4] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-[#ebd9e0]/70 px-5">
            <Link
              to="/"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center py-1"
            >
              <img
                src="/image/th2.png"
                alt="Temani Hati"
                width={108}
                height={36}
                className="h-8 w-auto object-contain"
              />
            </Link>
            <button
              ref={drawerCloseRef}
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => {
                setMobileMenuOpen(false);
                menuButtonRef.current?.focus();
              }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#ebd9e0] bg-white text-[#2b1722] transition-colors hover:bg-[#f6ede9]"
              aria-label="Tutup menu navigasi"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Navigasi mobile dan tablet"
            className="flex-1 overflow-y-auto px-4 py-4"
          >
            {user && (
              <div className="mb-4 rounded-2xl bg-white/60 px-3.5 py-3">
                <p className="truncate text-sm font-semibold text-[#2b1722]">
                  {user.profile?.fullName ?? 'Member'}
                </p>
                <p className="truncate text-xs text-[#6c5260]">{user.email}</p>
                <span className="mt-2 inline-block rounded-full bg-[#faf6f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#6c5260]">
                  {user.role === 'ADMIN' ? 'Admin' : 'Member'}
                </span>
              </div>
            )}

            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6c5260]">
              Jelajahi Menu
            </p>
            <div className="flex flex-col gap-0.5">
              <NavLink
                to="/"
                end
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#be416a] font-semibold text-white'
                      : 'text-[#2b1722] hover:bg-[#f6ede9]/70'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <House
                      size={18}
                      weight={isActive ? 'fill' : 'regular'}
                      className={`shrink-0 ${
                        isActive ? 'text-white' : 'text-[#6c5260]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Beranda</span>
                  </>
                )}
              </NavLink>

              {/* Accordion Belajar */}
              <div>
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => setMobileBelajarOpen((prev) => !prev)}
                  aria-expanded={mobileBelajarOpen}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    isBelajarActive
                      ? 'bg-[#f6ede9] font-semibold text-[#be416a]'
                      : 'text-[#2b1722] hover:bg-[#f6ede9]/70'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <BookOpenText
                      size={18}
                      className={`shrink-0 ${
                        isBelajarActive ? 'text-[#be416a]' : 'text-[#6c5260]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Belajar</span>
                  </span>
                  <CaretDown
                    size={14}
                    weight="bold"
                    aria-hidden="true"
                    className={`text-[#6c5260] transition-transform duration-200 ${
                      mobileBelajarOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileBelajarOpen && (
                  <div className="mt-0.5 flex flex-col gap-0.5 pl-9 pr-1">
                    {belajarDropdownLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          tabIndex={mobileMenuOpen ? 0 : -1}
                          onClick={() => setMobileMenuOpen(false)}
                          className={({ isActive }) =>
                            `flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${
                              isActive
                                ? 'bg-[#be416a] font-semibold text-white'
                                : 'text-[#2b1722] hover:bg-[#f6ede9]/60'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                size={16}
                                weight={isActive ? 'fill' : 'regular'}
                                className={`shrink-0 ${
                                  isActive ? 'text-white' : 'text-[#6c5260]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>

              {navLinks.slice(1).map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#be416a] font-semibold text-white'
                          : 'text-[#2b1722] hover:bg-[#f6ede9]/70'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={18}
                          weight={isActive ? 'fill' : 'regular'}
                          className={`shrink-0 ${
                            isActive ? 'text-white' : 'text-[#6c5260]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{link.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}

              {/* Accordion Jelajah */}
              <div>
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => setMobileJelajahOpen((prev) => !prev)}
                  aria-expanded={mobileJelajahOpen}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    isJelajahActive
                      ? 'bg-[#f6ede9] font-semibold text-[#be416a]'
                      : 'text-[#2b1722] hover:bg-[#f6ede9]/70'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <CalendarBlank
                      size={18}
                      className={`shrink-0 ${
                        isJelajahActive ? 'text-[#be416a]' : 'text-[#6c5260]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Jelajah</span>
                  </span>
                  <CaretDown
                    size={14}
                    weight="bold"
                    aria-hidden="true"
                    className={`text-[#6c5260] transition-transform duration-200 ${
                      mobileJelajahOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileJelajahOpen && (
                  <div className="mt-0.5 flex flex-col gap-0.5 pl-9 pr-1">
                    {jelajahDropdownLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          tabIndex={mobileMenuOpen ? 0 : -1}
                          onClick={() => setMobileMenuOpen(false)}
                          className={({ isActive }) =>
                            `flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${
                              isActive
                                ? 'bg-[#be416a] font-semibold text-white'
                                : 'text-[#2b1722] hover:bg-[#f6ede9]/60'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                size={16}
                                weight={isActive ? 'fill' : 'regular'}
                                className={`shrink-0 ${
                                  isActive ? 'text-white' : 'text-[#6c5260]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Accordion Tentang */}
              <div>
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => setMobileTentangOpen((prev) => !prev)}
                  aria-expanded={mobileTentangOpen}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    isTentangActive
                      ? 'bg-[#f6ede9] font-semibold text-[#be416a]'
                      : 'text-[#2b1722] hover:bg-[#f6ede9]/70'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Info
                      size={18}
                      className={`shrink-0 ${
                        isTentangActive ? 'text-[#be416a]' : 'text-[#6c5260]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Tentang</span>
                  </span>
                  <CaretDown
                    size={14}
                    weight="bold"
                    aria-hidden="true"
                    className={`text-[#6c5260] transition-transform duration-200 ${
                      mobileTentangOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileTentangOpen && (
                  <div className="mt-0.5 flex flex-col gap-0.5 pl-9 pr-1">
                    {tentangDropdownLinks.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        tabIndex={mobileMenuOpen ? 0 : -1}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex min-h-[40px] items-center rounded-xl px-3 py-2 text-sm transition-colors ${
                            isActive
                              ? 'bg-[#f6ede9] font-semibold text-[#be416a]'
                              : 'text-[#2b1722] hover:bg-[#f6ede9]/60'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {user && (
              <div className="mt-4 border-t border-[#ebd9e0]/70 pt-3.5">
                <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6c5260]">
                  Akun Saya
                </p>
                <div className="flex flex-col gap-0.5">
                  {accountMenuLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        tabIndex={mobileMenuOpen ? 0 : -1}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                            isActive
                              ? 'bg-[#be416a] font-semibold text-white'
                              : 'text-[#2b1722] hover:bg-[#f6ede9]/70'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              size={18}
                              weight={isActive ? 'fill' : 'regular'}
                              className={`shrink-0 ${
                                isActive ? 'text-white' : 'text-[#6c5260]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}

                  {user.role === 'ADMIN' && (
                    <NavLink
                      to="/temanimin"
                      tabIndex={mobileMenuOpen ? 0 : -1}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#be416a] text-white'
                            : 'text-[#be416a] hover:bg-[#f6ede9]/70'
                        }`
                      }
                    >
                      <ShieldCheck
                        size={18}
                        weight="fill"
                        className="shrink-0"
                        aria-hidden="true"
                      />
                      <span>Admin Panel</span>
                    </NavLink>
                  )}
                </div>
              </div>
            )}
          </nav>

          {/* Pasang Aplikasi PWA (Khusus Mobile & Tablet) */}
          {!isInstalled && (
            <div className="border-t border-[#ebd9e0]/70 px-4 py-3 lg:hidden">
              <button
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={async () => {
                  const res = await triggerInstall();
                  if (res === 'ios' || res === 'unavailable') {
                    setPwaManualHint((prev) => !prev);
                  } else {
                    setMobileMenuOpen(false);
                  }
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100/80"
              >
                <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                <span>Pasang Aplikasi (PWA)</span>
              </button>
              {pwaManualHint && (
                <p className="mt-2 rounded-xl bg-white px-3 py-2 text-[11px] leading-relaxed text-[#6c5260] border border-rose-100">
                  {isIosSafari
                    ? "Ketuk ikon Bagikan di Safari lalu pilih 'Tambah ke Layar Utama'."
                    : "Buka menu browser (⋮ / Bagikan) lalu pilih 'Install Aplikasi' atau 'Tambah ke Layar Utama'."}
                </p>
              )}
            </div>
          )}

          <div className="border-t border-[#ebd9e0]/70 bg-white/70 p-4">
            {user ? (
              <button
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#ebd9e0] bg-white px-4 py-2.5 text-xs font-semibold text-[#982d50] transition-colors hover:bg-[#f6ede9]"
              >
                <SignOut size={15} aria-hidden="true" />
                <span>Keluar</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-outline min-h-[44px] w-full justify-center px-4 py-2.5 text-xs"
                >
                  <SignIn size={15} aria-hidden="true" />
                  <span>Masuk</span>
                </Link>
                <Link
                  to="/register"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary min-h-[44px] w-full justify-center px-4 py-2.5 text-xs"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>

      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Footer matching temanihati_new-astro */}
      <footer
        className="border-t pb-16 md:pb-0"
        style={{
          background: '#faf6f4',
          borderColor: 'rgba(235, 217, 224, 0.6)',
        }}
      >
        <div className="container-xl py-14 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12">
            {/* Brand column */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Link to="/" className="inline-flex items-center gap-3 mb-5">
                <img
                  src="/image/th2.png"
                  alt="Logo Temani Hati"
                  width={132}
                  height={44}
                  className="h-11 w-auto object-contain"
                />
              </Link>
              <p className="text-sm leading-relaxed mb-6 text-[#6c5260] max-w-sm">
                Ruang aman bagi setiap muslimah untuk bertumbuh, berdaya, dan
                berkarya tanpa mengesampingkan syariat.
              </p>
              <div className="flex items-center gap-3" aria-label="Media sosial">
                <a
                  href="https://www.instagram.com/temani.hati/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Temani Hati"
                  className="w-11 h-11 rounded-xl flex items-center justify-center transition-colors duration-200 bg-[#be416a]/10 text-[#be416a] hover:bg-[#be416a] hover:text-white"
                >
                  <InstagramLogo size={20} weight="regular" aria-hidden="true" />
                </a>
                <a
                  href="mailto:temani.hati2@gmail.com"
                  aria-label="Email Temani Hati"
                  className="w-11 h-11 rounded-xl flex items-center justify-center transition-colors duration-200 bg-[#be416a]/10 text-[#be416a] hover:bg-[#be416a] hover:text-white"
                >
                  <EnvelopeSimple size={20} weight="regular" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Platform links */}
            <nav aria-label="Tautan platform">
              <p className="font-display font-semibold text-base mb-5 text-[#2b1722]">
                Platform
              </p>
              <ul className="space-y-3">
                <li>
                  <Link
                    to="/tentang"
                    className="text-sm text-[#6c5260] transition-colors hover:text-[#be416a]"
                  >
                    Tentang Kami
                  </Link>
                </li>
                <li>
                  <Link
                    to="/komunitas"
                    className="text-sm text-[#6c5260] transition-colors hover:text-[#be416a]"
                  >
                    Program Kami
                  </Link>
                </li>
                <li>
                  <Link
                    to="/articles"
                    className="text-sm text-[#6c5260] transition-colors hover:text-[#be416a]"
                  >
                    Jurnal &amp; Artikel
                  </Link>
                </li>
                <li>
                  <Link
                    to="/events"
                    className="text-sm text-[#6c5260] transition-colors hover:text-[#be416a]"
                  >
                    Kegiatan Komunitas
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Contact */}
            <address className="not-italic">
              <p className="font-display font-semibold text-base mb-5 text-[#2b1722]">
                Kontak
              </p>
              <ul className="space-y-3 text-sm text-[#6c5260]">
                <li>
                  <a
                    href="mailto:temani.hati2@gmail.com"
                    className="transition-colors hover:text-[#be416a]"
                  >
                    temani.hati2@gmail.com
                  </a>
                </li>
                <li className="pt-2">
                  <p className="font-semibold text-xs mb-1 text-[#be416a]">
                    Jam Aktif
                  </p>
                  <p>Senin – Jumat, 09.00 – 17.00 WIB</p>
                </li>
              </ul>
            </address>
          </div>
        </div>

        <div className="border-t border-[#ebd9e0]/60">
          <div className="container-xl py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6c5260]">
            <p>© {new Date().getFullYear()} Temani Hati.</p>
            <nav aria-label="Tautan legal" className="flex items-center gap-4">
              <Link to="/tentang" className="transition-colors hover:text-[#be416a]">
                Kebijakan Privasi
              </Link>
              <Link to="/komunitas" className="transition-colors hover:text-[#be416a]">
                Syarat &amp; Ketentuan
              </Link>
            </nav>
          </div>
        </div>
      </footer>

      <MobileBottomNav />
    </div>
  );
}
