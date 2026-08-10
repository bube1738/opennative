import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { Layout } from '@/components/Layout';
import { RequireAuth, RequireAdmin } from '@/components/RouteGuards';

import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { CompaniesPage } from '@/pages/CompaniesPage';
import { InnovationPage } from '@/pages/InnovationPage';
import { ContactPage } from '@/pages/ContactPage';
import { PrivacyPage, TermsPage } from '@/pages/LegalPages';
import { AuthPage } from '@/pages/auth/AuthPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { BlogListPage } from '@/pages/blog/BlogListPage';
import { BlogPostPage } from '@/pages/blog/BlogPostPage';
import { BlogEditorPage } from '@/pages/blog/BlogEditorPage';
import { AdminPage } from '@/pages/admin/AdminPage';
import { NotFound } from '@/components/Layout';

function ScrollToTopOnNav() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  return (
    <>
      <ScrollToTopOnNav />
      <Routes>
        {/* Auth (no layout chrome) */}
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* Standard pages with layout */}
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route path="/about" element={<Layout><AboutPage /></Layout>} />
        <Route path="/companies" element={<Layout><CompaniesPage /></Layout>} />
        <Route path="/innovation" element={<Layout><InnovationPage /></Layout>} />
        <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
        <Route path="/privacy" element={<Layout><PrivacyPage /></Layout>} />
        <Route path="/terms" element={<Layout><TermsPage /></Layout>} />

        {/* Blog */}
        <Route path="/blog" element={<Layout><BlogListPage /></Layout>} />
        <Route path="/blog/new" element={<RequireAuth><Layout><BlogEditorPage /></Layout></RequireAuth>} />
        <Route path="/blog/edit/:id" element={<RequireAuth><Layout><BlogEditorPage /></Layout></RequireAuth>} />
        <Route path="/blog/:slug" element={<Layout><BlogPostPage /></Layout>} />

        {/* User */}
        <Route path="/profile" element={<RequireAuth><Layout><ProfilePage /></Layout></RequireAuth>} />
        <Route path="/dashboard" element={<RequireAuth><Layout><DashboardPage /></Layout></RequireAuth>} />

        {/* Admin */}
        <Route path="/admin" element={<RequireAdmin><Layout><AdminPage /></Layout></RequireAdmin>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
