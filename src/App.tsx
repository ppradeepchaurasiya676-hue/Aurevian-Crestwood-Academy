import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LanguageProvider } from './contexts/LanguageContext';
import { SchoolProvider } from './contexts/SchoolContext';
import { AboutPage } from './pages/AboutPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { AdmissionPage } from './pages/AdmissionPage';
import { CampusLifePage } from './pages/CampusLifePage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { FeesPage } from './pages/FeesPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';
import { ParentPortalPage } from './pages/ParentPortalPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { TeamPage } from './pages/TeamPage';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFFCF5] p-6 text-center">
          <div className="card-3d-static p-8 max-w-md space-y-4">
            <h1 className="font-display text-2xl font-bold text-[#0F2942]">Something went wrong</h1>
            <p className="text-sm text-[#526074]">Please refresh the page or contact Aurevian Crestwood Academy (Phone: Unknown).</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-3d-sky px-6 py-2.5 text-sm font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <LanguageProvider>
        <SchoolProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/academics" element={<AcademicsPage />} />
                <Route path="/admission" element={<AdmissionPage />} />
                <Route path="/fees" element={<FeesPage />} />
                <Route path="/campus-life" element={<CampusLifePage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/team" element={<TeamPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/parent-portal" element={<ParentPortalPage />} />
                <Route path="/admin" element={<AdminPortalPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </SchoolProvider>
      </LanguageProvider>
    </AppErrorBoundary>
  );
}
