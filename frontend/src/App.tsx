import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { MemberLayout } from './components/layout/MemberLayout';
import { PublicLayout } from './components/layout/PublicLayout';
import { PlaceholderPage } from './components/ui/PlaceholderPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { LightJourneyPage } from './features/light-journey/LightJourneyPage';
import { HomePage } from './features/public/HomePage';
import { QuranDetailPage } from './features/quran/QuranDetailPage';
import { QuranListPage } from './features/quran/QuranListPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/quran" element={<QuranListPage />} />
          <Route path="/quran/:surahNumber" element={<QuranDetailPage />} />
          <Route
            path="/doa"
            element={
              <PlaceholderPage
                title="Doa & Al-Ma'tsurat"
                description="Kumpulan doa harian dan bacaan Al-Ma'tsurat pagi & petang."
              />
            }
          />
          <Route
            path="/kiblat"
            element={
              <PlaceholderPage
                title="Arah Kiblat"
                description="Penentu arah kiblat akurat berbasis kota."
              />
            }
          />
          <Route
            path="/courses"
            element={
              <PlaceholderPage
                title="Kelas Belajar"
                description="Katalog kelas gratis dan kelas rekaman terstruktur."
              />
            }
          />
          <Route
            path="/events"
            element={
              <PlaceholderPage
                title="Kegiatan & Event"
                description="Daftar kegiatan komunitas online dan offline."
              />
            }
          />
          <Route
            path="/articles"
            element={
              <PlaceholderPage
                title="Jurnal & Artikel"
                description="Kumpulan tulisan inspiratif dan refleksi komunitas."
              />
            }
          />
        </Route>

        {/* Protected Member Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MemberLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/light-journey" element={<LightJourneyPage />} />
            <Route
              path="/gotl"
              element={
                <PlaceholderPage
                  title="Guardian of The Light"
                  description="Catat rentang hafalan surah dan jadwal murojaah harian."
                />
              }
            />
            <Route
              path="/tadabbur"
              element={
                <PlaceholderPage
                  title="Ruang Tadabbur"
                  description="Catatan refleksi pribadi dan komunitas terhubung dengan ayat Al-Qur'an."
                />
              }
            />
            <Route
              path="/leaderboard"
              element={
                <PlaceholderPage
                  title="Klasemen Bulanan"
                  description="Papan peringkat opt-in untuk Light Journey, Artikel, dan Tadabbur."
                />
              }
            />
            <Route
              path="/my-articles"
              element={
                <PlaceholderPage
                  title="Artikel Saya"
                  description="Kelola draf, tinjauan, dan artikel komunitas yang terbit."
                />
              }
            />
            <Route
              path="/tickets"
              element={
                <PlaceholderPage
                  title="Tiket Event Saya"
                  description="Daftar tiket kegiatan milik sendiri atau yang didaftarkan."
                />
              }
            />
            <Route
              path="/profile"
              element={
                <PlaceholderPage
                  title="Profil & Pengaturan"
                  description="Kelola biodata, profil penulis publik, dan preferensi notifikasi."
                />
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
