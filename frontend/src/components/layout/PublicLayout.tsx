import {
  CaretDown,
  Compass,
  EnvelopeSimple,
  GraduationCap,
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
import { MobileBottomNav } from './MobileBottomNav';

const navLinks = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/quran', label: 'Al-Qur\'an' },
  { to: '/light-journey', label: 'Light Journey' },
  { to: '/courses', label: 'Kelas' },
  { to: '/events', label: 'Kegiatan' },
  { to: '/articles', label: 'Jurnal' },
];

const tentangDropdownLinks = [
  { to: '/tentang', label: 'Tentang Kami', desc: 'Visi, misi, dan perjalanan Temani Hati' },
  { to: '/komunitas', label: 'Komunitas', desc: 'Ruang ukhuwah, Mood Circle, & program' },
];

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tentangOpen, setTentangOpen] = useState(false);
  const [dashOpen, setDashOpen] = useState(false);

  const tentangRef = useRef<HTMLDivElement | null>(null);
  const dashRef = useRef<HTMLDivElement | null>(null);

  const { user, clearSession } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const isTentangActive =
    location.pathname === '/tentang' || location.pathname === '/komunitas';

  useEffect(() => {
    setTentangOpen(false);
    setDashOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (tentangRef.current && !tentangRef.current.contains(target)) {
        setTentangOpen(false);
      }
      if (dashRef.current && !dashRef.current.contains(target)) {
        setDashOpen(false);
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
      setDashOpen(false);
      navigate('/login');
    }
  };

  const displayName = user?.profile?.fullName || 'Dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-[#faf6f4] text-[#2b1722]">
      <header
        className="sticky top-0 z-40 w-full border-b"
        style={{
          background: 'rgba(250, 246, 244, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderColor: 'rgba(235, 217, 224, 0.6)',
        }}
      >
        <div className="container-xl">
          <div className="flex h-16 sm:h-18 items-center justify-between">
            <Link to="/" className="py-2 flex items-center gap-2.5">
              <img
                src="/image/th2.png"
                alt="Temani Hati"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-7"
            >
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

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
                  className={`nav-link inline-flex items-center gap-1 py-1 ${
                    isTentangActive ? 'active' : ''
                  }`}
                >
                  <span>Tentang</span>
                  <CaretDown
                    size={13}
                    weight="bold"
                    className={`transition-transform duration-200 ${
                      tentangOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {tentangOpen && (
                  <div className="absolute left-0 top-full pt-2 w-64 z-50">
                    <div className="rounded-2xl border border-[#ebd9e0] bg-white p-2 shadow-lg">
                      {tentangDropdownLinks.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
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
                )}
              </div>
            </nav>

            <div className="flex items-center gap-2.5">
              {user ? (
                <div ref={dashRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setDashOpen((prev) => !prev)}
                    aria-expanded={dashOpen}
                    aria-haspopup="true"
                    className="btn-primary text-xs px-4 py-2"
                  >
                    <Sparkle size={14} weight="fill" />
                    <span className="max-w-[100px] truncate">{displayName}</span>
                    <CaretDown
                      size={12}
                      weight="bold"
                      className={`transition-transform duration-200 ${
                        dashOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {dashOpen && (
                    <div className="absolute right-0 top-full pt-2 w-56 z-50">
                      <div className="rounded-2xl border border-[#ebd9e0] bg-white p-2 shadow-lg space-y-0.5">
                        <div className="px-3 py-2 border-b border-[#ebd9e0]/60 mb-1">
                          <p className="text-xs font-semibold text-[#2b1722] truncate">
                            {user.profile?.fullName ?? 'Member'}
                          </p>
                          <p className="text-[11px] text-[#6c5260] truncate">
                            {user.email}
                          </p>
                        </div>

                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                        >
                          <Compass size={15} className="text-[#be416a]" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/light-journey"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                        >
                          <Sparkle size={15} className="text-[#be416a]" />
                          <span>Light Journey</span>
                        </Link>
                        <Link
                          to="/my-courses"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                        >
                          <GraduationCap size={15} className="text-[#be416a]" />
                          <span>Kelas Saya</span>
                        </Link>
                        <Link
                          to="/tickets"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                        >
                          <Ticket size={15} className="text-[#be416a]" />
                          <span>Tiket Event</span>
                        </Link>
                        <Link
                          to="/profile"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2b1722] hover:bg-[#f6ede9]"
                        >
                          <User size={15} className="text-[#be416a]" />
                          <span>Profil &amp; Pengaturan</span>
                        </Link>

                        {user.role === 'ADMIN' && (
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
              ) : (
                <>
                  <Link
                    to="/login"
                    className="hidden sm:inline-flex btn-outline text-xs px-4 py-2"
                  >
                    <SignIn size={15} />
                    <span>Masuk</span>
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary text-xs px-5 py-2.5"
                  >
                    Daftar
                  </Link>
                </>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#ebd9e0] bg-white/80 text-[#2b1722] md:hidden"
                aria-label="Buka menu navigasi"
              >
                {mobileMenuOpen ? <X size={20} /> : <List size={20} />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="border-b px-4 py-3 md:hidden"
            style={{
              background: 'rgba(250, 246, 244, 0.98)',
              borderColor: 'rgba(235, 217, 224, 0.6)',
            }}
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#f6ede9] text-[#be416a]'
                        : 'text-[#6c5260] hover:bg-[#f6ede9]/60'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              <div className="pt-2 mt-1 border-t border-[#ebd9e0]/60">
                <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#6c5260]">
                  Tentang
                </p>
                {tentangDropdownLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#f6ede9] text-[#be416a]'
                          : 'text-[#6c5260] hover:bg-[#f6ede9]/60'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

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
                  className="h-11 w-auto object-contain"
                />
              </Link>
              <p className="text-sm leading-relaxed mb-6 text-[#6c5260]">
                Ruang aman bagi setiap muslimah untuk bertumbuh, berdaya, dan
                berkarya tanpa mengesampingkan syariat.
              </p>
              <div className="flex items-center gap-3" aria-label="Media sosial">
                <a
                  href="https://www.instagram.com/temani.hati/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Temani Hati"
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 bg-[#be416a]/10 text-[#be416a]"
                >
                  <InstagramLogo size={20} weight="regular" />
                </a>
                <a
                  href="mailto:temani.hati2@gmail.com"
                  aria-label="Email Temani Hati"
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 bg-[#be416a]/10 text-[#be416a]"
                >
                  <EnvelopeSimple size={20} weight="regular" />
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
                    className="text-sm text-[#6c5260] hover:underline"
                  >
                    Tentang Kami
                  </Link>
                </li>
                <li>
                  <Link
                    to="/komunitas"
                    className="text-sm text-[#6c5260] hover:underline"
                  >
                    Program Kami
                  </Link>
                </li>
                <li>
                  <Link
                    to="/articles"
                    className="text-sm text-[#6c5260] hover:underline"
                  >
                    Jurnal &amp; Artikel
                  </Link>
                </li>
                <li>
                  <Link
                    to="/events"
                    className="text-sm text-[#6c5260] hover:underline"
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
                    className="hover:underline"
                  >
                    temani.hati2@gmail.com
                  </a>
                </li>
                <li className="pt-2">
                  <p className="font-semibold text-xs uppercase tracking-widest mb-1 text-[#be416a]">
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
              <Link to="/tentang" className="hover:underline">
                Kebijakan Privasi
              </Link>
              <Link to="/komunitas" className="hover:underline">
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
