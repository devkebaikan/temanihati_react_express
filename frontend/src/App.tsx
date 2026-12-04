import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MobilePwaInstaller } from './components/pwa/MobilePwaInstaller';
import { AdminRoute } from './components/auth/AdminRoute';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminLayout } from './components/layout/AdminLayout';
import { MemberLayout } from './components/layout/MemberLayout';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminAmalanFormPage } from './features/admin/AdminAmalanFormPage';
import { AdminAmalansPage } from './features/admin/AdminAmalansPage';
import { AdminArticleFormPage } from './features/admin/AdminArticleFormPage';
import { AdminArticlesPage } from './features/admin/AdminArticlesPage';
import { AdminCourseFormPage } from './features/admin/AdminCourseFormPage';
import { AdminCourseParticipantsPage } from './features/admin/AdminCourseParticipantsPage';
import { AdminCoursesPage } from './features/admin/AdminCoursesPage';
import { AdminDashboardPage } from './features/admin/AdminDashboardPage';
import { AdminEventFormPage } from './features/admin/AdminEventFormPage';
import { AdminEventParticipantsPage } from './features/admin/AdminEventParticipantsPage';
import { AdminEventsPage } from './features/admin/AdminEventsPage';
import { AdminHomeModalPage } from './features/admin/AdminHomeModalPage';
import { AdminInvoicesPage } from './features/admin/AdminInvoicesPage';
import { AdminMoodFormPage } from './features/admin/AdminMoodFormPage';
import { AdminMoodsPage } from './features/admin/AdminMoodsPage';
import { AdminUsersPage } from './features/admin/AdminUsersPage';
import { ArticleDetailPage } from './features/articles/ArticleDetailPage';
import { ArticlesPage } from './features/articles/ArticlesPage';
import { MyArticlesPage } from './features/articles/MyArticlesPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { CourseDetailPage } from './features/courses/CourseDetailPage';
import { CourseRegisterPage } from './features/courses/CourseRegisterPage';
import { CoursesPage } from './features/courses/CoursesPage';
import { MyCoursesPage } from './features/courses/MyCoursesPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { DoaPage } from './features/doa/DoaPage';
import { EventDetailPage } from './features/events/EventDetailPage';
import { EventRegisterPage } from './features/events/EventRegisterPage';
import { EventsPage } from './features/events/EventsPage';
import { TicketsPage } from './features/events/TicketsPage';
import { InvoicePage } from './features/invoices/InvoicePage';
import { KiblatPage } from './features/kiblat/KiblatPage';
import { LightJourneyPage } from './features/light-journey/LightJourneyPage';
import { TemanLangkahPromoPage } from './features/light-journey/TemanLangkahPromoPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { HomePage } from './features/public/HomePage';
import { KomunitasPage } from './features/public/KomunitasPage';
import { TentangPage } from './features/public/TentangPage';
import { QuranDetailPage } from './features/quran/QuranDetailPage';
import { QuranListPage } from './features/quran/QuranListPage';
import { TadabburPage } from './features/tadabbur/TadabburPage';
import { useAuthStore } from './stores/authStore';

function TemanLangkahShell() {
  const user = useAuthStore((s) => s.user);
  return user ? <MemberLayout /> : <PublicLayout />;
}

function TemanLangkahEntry() {
  const user = useAuthStore((s) => s.user);
  return user ? <LightJourneyPage /> : <TemanLangkahPromoPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Standalone Auth Routes (without public header & footer) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/quran" element={<QuranListPage />} />
          <Route path="/quran/:surahNumber" element={<QuranDetailPage />} />
          <Route path="/doa" element={<DoaPage />} />
          <Route path="/kiblat" element={<KiblatPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:slug" element={<EventDetailPage />} />
          <Route path="/articles" element={<ArticlesPage />} />
          <Route path="/articles/:slug" element={<ArticleDetailPage />} />
          <Route path="/tentang" element={<TentangPage />} />
          <Route path="/komunitas" element={<KomunitasPage />} />
        </Route>

        {/* Hybrid Public/Member Teman Langkah Route */}
        <Route element={<TemanLangkahShell />}>
          <Route path="/teman-langkah" element={<TemanLangkahEntry />} />
        </Route>

        {/* Protected Member Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MemberLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/light-journey"
              element={<Navigate to="/teman-langkah" replace />}
            />
            <Route path="/tadabbur" element={<TadabburPage />} />
            <Route path="/my-courses" element={<MyCoursesPage />} />
            <Route path="/my-articles" element={<MyArticlesPage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/courses/:slug/register" element={<CourseRegisterPage />} />
            <Route path="/events/:slug/register" element={<EventRegisterPage />} />
            <Route path="/invoices/:id" element={<InvoicePage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Hidden Admin Panel Routes (/temanimin) */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/temanimin" element={<AdminDashboardPage />} />
            <Route path="/temanimin/invoices" element={<AdminInvoicesPage />} />
            <Route path="/temanimin/home-modal" element={<AdminHomeModalPage />} />

            <Route path="/temanimin/articles" element={<AdminArticlesPage />} />
            <Route path="/temanimin/articles/new" element={<AdminArticleFormPage />} />
            <Route path="/temanimin/articles/:id/edit" element={<AdminArticleFormPage />} />

            <Route path="/temanimin/courses" element={<AdminCoursesPage />} />
            <Route path="/temanimin/courses/new" element={<AdminCourseFormPage />} />
            <Route path="/temanimin/courses/:id/edit" element={<AdminCourseFormPage />} />
            <Route
              path="/temanimin/courses/:id/participants"
              element={<AdminCourseParticipantsPage />}
            />

            <Route path="/temanimin/events" element={<AdminEventsPage />} />
            <Route path="/temanimin/events/new" element={<AdminEventFormPage />} />
            <Route path="/temanimin/events/:id/edit" element={<AdminEventFormPage />} />
            <Route
              path="/temanimin/events/:id/participants"
              element={<AdminEventParticipantsPage />}
            />

            <Route path="/temanimin/users" element={<AdminUsersPage />} />

            <Route path="/temanimin/amalans" element={<AdminAmalansPage />} />
            <Route path="/temanimin/amalans/new" element={<AdminAmalanFormPage />} />

            <Route path="/temanimin/moods" element={<AdminMoodsPage />} />
            <Route path="/temanimin/moods/new" element={<AdminMoodFormPage />} />
            <Route path="/temanimin/moods/:id/edit" element={<AdminMoodFormPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <MobilePwaInstaller />
    </BrowserRouter>
  );
}
