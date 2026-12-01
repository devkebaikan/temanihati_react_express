import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminRoute } from './components/auth/AdminRoute';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminLayout } from './components/layout/AdminLayout';
import { MemberLayout } from './components/layout/MemberLayout';
import { PublicLayout } from './components/layout/PublicLayout';
import { PlaceholderPage } from './components/ui/PlaceholderPage';
import { AdminAmalansPage } from './features/admin/AdminAmalansPage';
import { AdminArticlesPage } from './features/admin/AdminArticlesPage';
import { AdminCoursesPage } from './features/admin/AdminCoursesPage';
import { AdminDashboardPage } from './features/admin/AdminDashboardPage';
import { AdminEventsPage } from './features/admin/AdminEventsPage';
import { AdminUsersPage } from './features/admin/AdminUsersPage';
import { ArticleDetailPage } from './features/articles/ArticleDetailPage';
import { ArticlesPage } from './features/articles/ArticlesPage';
import { MyArticlesPage } from './features/articles/MyArticlesPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { CourseDetailPage } from './features/courses/CourseDetailPage';
import { CoursesPage } from './features/courses/CoursesPage';
import { MyCoursesPage } from './features/courses/MyCoursesPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { DoaPage } from './features/doa/DoaPage';
import { EventDetailPage } from './features/events/EventDetailPage';
import { EventsPage } from './features/events/EventsPage';
import { TicketsPage } from './features/events/TicketsPage';
import { LightJourneyPage } from './features/light-journey/LightJourneyPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { HomePage } from './features/public/HomePage';
import { KomunitasPage } from './features/public/KomunitasPage';
import { TentangPage } from './features/public/TentangPage';
import { QuranDetailPage } from './features/quran/QuranDetailPage';
import { QuranListPage } from './features/quran/QuranListPage';
import { TadabburPage } from './features/tadabbur/TadabburPage';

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
          <Route path="/doa" element={<DoaPage />} />
          <Route
            path="/kiblat"
            element={
              <PlaceholderPage
                title="Arah Kiblat"
                description="Penentu arah kiblat akurat berbasis kota."
              />
            }
          />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:slug" element={<EventDetailPage />} />
          <Route path="/articles" element={<ArticlesPage />} />
          <Route path="/articles/:slug" element={<ArticleDetailPage />} />
          <Route path="/tentang" element={<TentangPage />} />
          <Route path="/komunitas" element={<KomunitasPage />} />
        </Route>

        {/* Protected Member Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MemberLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/light-journey" element={<LightJourneyPage />} />
            <Route path="/tadabbur" element={<TadabburPage />} />
            <Route path="/my-courses" element={<MyCoursesPage />} />
            <Route
              path="/leaderboard"
              element={
                <PlaceholderPage
                  title="Klasemen Bulanan"
                  description="Papan peringkat opt-in untuk Light Journey, Artikel, dan Tadabbur."
                />
              }
            />
            <Route path="/my-articles" element={<MyArticlesPage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Hidden Admin Panel Routes (/temanimin) */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/temanimin" element={<AdminDashboardPage />} />
            <Route path="/temanimin/articles" element={<AdminArticlesPage />} />
            <Route path="/temanimin/courses" element={<AdminCoursesPage />} />
            <Route path="/temanimin/events" element={<AdminEventsPage />} />
            <Route path="/temanimin/users" element={<AdminUsersPage />} />
            <Route path="/temanimin/amalans" element={<AdminAmalansPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
