import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { SCHOOL_INFO } from '../lib/pdf';

const SCHOOL_LOGO = '/src/assets/images/school_logo_emblem_1797909136701.jpg';

const PRIMARY_NAV = [
  { to: '/about', en: 'About', hi: 'परिचय' },
  { to: '/academics', en: 'Programs', hi: 'कक्षाएँ' },
  { to: '/admission', en: 'Admissions', hi: 'प्रवेश' },
  { to: '/campus-life', en: 'Campus Life', hi: 'कैंपस' },
  { to: '/contact', en: 'Contact', hi: 'संपर्क' },
];

const ALL_PAGES = [
  { to: '/', en: 'Home', hi: 'होम' },
  { to: '/about', en: 'About Us', hi: 'हमारे बारे में' },
  { to: '/academics', en: 'Academics / Programs', hi: 'शैक्षणिक कार्यक्रम' },
  { to: '/admission', en: 'Admission & Form', hi: 'प्रवेश एवं फॉर्म' },
  { to: '/fees', en: 'Fee Structure & Pay', hi: 'फीस एवं ऑनलाइन भुगतान' },
  { to: '/campus-life', en: 'Campus Life', hi: 'कैंपस जीवन' },
  { to: '/gallery', en: 'Events & Gallery', hi: 'कार्यक्रम एवं गैलरी' },
  { to: '/team', en: 'Our Team', hi: 'हमारे शिक्षक' },
  { to: '/reviews', en: 'Parent Reviews', hi: 'अभिभावक समीक्षाएं' },
  { to: '/faq', en: 'FAQ', hi: 'सामान्य प्रश्न' },
  { to: '/contact', en: 'Contact & Visit', hi: 'संपर्क एवं विजिट' },
  { to: '/parent-portal', en: 'Parent Portal', hi: 'पेरेंट पोर्टल' },
  { to: '/admin', en: 'Director / Staff Login', hi: 'निदेशक / स्टाफ लॉगिन' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { lang, toggleLang, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFCF5] text-[#1E293B]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FFFCF5]/95 backdrop-blur-md border-b border-slate-200/80 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-base sm:text-xl lg:text-2xl font-extrabold tracking-tight text-[#0369A1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0284C7] rounded"
          >
            <img
              src={SCHOOL_LOGO}
              alt="Aurevian Crestwood Academy Logo"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover shadow-sm border border-sky-100 shrink-0"
            />
            <span>{lang === 'hi' ? 'ऑरेवियन क्रेस्टवुड एकेडमी' : 'Aurevian Crestwood Academy'}</span>
          </Link>

          {/* Zone 2: 5 Concise Single-line Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#475569]" aria-label="Primary">
            {PRIMARY_NAV.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                    active
                      ? 'text-[#0369A1] border-[#F59E0B] font-semibold'
                      : 'border-transparent hover:text-[#0369A1] hover:border-[#BAE6FD]'
                  }`}
                >
                  {t(item.en, item.hi)}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/parent-portal"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold btn-3d-sky whitespace-nowrap shrink-0"
            >
              {t('Parent Portal', 'पेरेंट पोर्टल')}
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t('Open menu', 'मेनू खोलें')}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-200 text-[#1E293B] hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Full Directory Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)} />
          <div className="fixed top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-[#FFFCF5] shadow-2xl p-6 flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <img
                  src={SCHOOL_LOGO}
                  alt="Aurevian Crestwood Academy Logo"
                  className="w-9 h-9 rounded-full object-cover shadow-sm border border-sky-100 shrink-0"
                />
                <span className="font-display text-lg font-extrabold text-[#0369A1] leading-tight">
                  {t('Aurevian Crestwood Academy', 'ऑरेवियन क्रेस्टवुड एकेडमी')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-5">
              <button
                type="button"
                onClick={toggleLang}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FEF3C7] text-[#1E293B] font-semibold text-sm flex items-center justify-between"
              >
                <span>{t('Language / भाषा', 'भाषा / Language')}</span>
                <span>{lang === 'en' ? 'हिन्दी में देखें' : 'View in English'}</span>
              </button>
            </div>

            <nav className="flex flex-col gap-1" aria-label="All Pages">
              {ALL_PAGES.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active ? 'bg-[#E0F2FE] text-[#0369A1] font-semibold' : 'text-[#334155] hover:bg-white'
                    }`}
                  >
                    {t(item.en, item.hi)}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pt-6 border-t border-slate-200 text-xs text-[#526074] space-y-2">
              <p className="font-semibold text-[#1E293B]">{SCHOOL_INFO.phoneDisplay}</p>
              <p>{SCHOOL_INFO.address}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Warm Uncluttered Footer */}
      <footer className="bg-[#0F2942] text-slate-100 mt-20 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <img
                src={SCHOOL_LOGO}
                alt="Aurevian Crestwood Academy Logo"
                className="w-12 h-12 rounded-full object-cover bg-white p-0.5 shadow-md shrink-0"
              />
              <p className="font-display text-xl font-extrabold text-white leading-tight">
                {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
              </p>
            </div>
            <p className="text-sm text-sky-100/85 mb-4">{t(SCHOOL_INFO.taglineEn, SCHOOL_INFO.taglineHi)}</p>
            <p className="text-xs text-sky-100/80 leading-relaxed">
              {SCHOOL_INFO.address}
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={toggleLang}
                className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
              >
                {lang === 'en' ? 'भाषा बदलें: हिन्दी' : 'Switch Language: English'}
              </button>
            </div>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-[#FDE68A] mb-4">{t('Explore', 'देखें')}</h3>
            <ul className="space-y-2.5 text-sm text-sky-100/90">
              <li><Link to="/about" className="hover:text-white transition-colors">{t('About Us', 'हमारे बारे में')}</Link></li>
              <li><Link to="/academics" className="hover:text-white transition-colors">{t('Programs (PG – Class 10)', 'कक्षाएँ (PG – कक्षा 10)')}</Link></li>
              <li><Link to="/campus-life" className="hover:text-white transition-colors">{t('Campus Life', 'कैंपस जीवन')}</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition-colors">{t('Events & Gallery', 'कार्यक्रम एवं गैलरी')}</Link></li>
              <li><Link to="/team" className="hover:text-white transition-colors">{t('Our Team', 'हमारे शिक्षक')}</Link></li>
              <li><Link to="/reviews" className="hover:text-white transition-colors">{t('Parent Reviews', 'अभिभावक समीक्षाएं')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-[#FDE68A] mb-4">{t('Parents & Staff', 'अभिभावक एवं स्टाफ')}</h3>
            <ul className="space-y-2.5 text-sm text-sky-100/90">
              <li><Link to="/admission" className="hover:text-white transition-colors">{t('Apply for Admission', 'ऑनलाइन एडमिशन')}</Link></li>
              <li><Link to="/fees" className="hover:text-white transition-colors">{t('Fee Structure & Pay Fees', 'फीस तालिका एवं भुगतान')}</Link></li>
              <li><Link to="/parent-portal" className="hover:text-white transition-colors">{t('Parent Portal Login', 'पेरेंट पोर्टल लॉगिन')}</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">{t('Director / Staff Login', 'निदेशक / स्टाफ लॉगिन')}</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">{t('FAQ (22 Answers)', 'सामान्य प्रश्न (FAQ)')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-[#FDE68A] mb-4">{t('Contact', 'संपर्क करें')}</h3>
            <div className="space-y-3 text-sm text-sky-100/90">
              <p className="font-semibold text-white text-base tabular-nums">{SCHOOL_INFO.phoneDisplay}</p>
              <p>{t(SCHOOL_INFO.hoursEn, SCHOOL_INFO.hoursHi)}</p>
              <p className="text-xs text-sky-200">{SCHOOL_INFO.email}</p>
              <div className="flex items-center gap-3 pt-2">
                <span className="px-3.5 py-2 rounded-lg bg-[#16A34A]/60 text-white/90 text-xs font-semibold cursor-default">
                  WhatsApp: {SCHOOL_INFO.phoneDisplay}
                </span>
                <span className="px-3.5 py-2 rounded-lg bg-white/10 text-white/90 text-xs font-semibold cursor-default">
                  {t('Phone', 'फ़ोन')}: {SCHOOL_INFO.phoneDisplay}
                </span>
              </div>
              <div className="pt-2">
                <a
                  href={SCHOOL_INFO.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0077B6] hover:bg-[#005F94] active:bg-[#004E7A] text-white text-sm font-semibold shadow-[0_6px_18px_rgba(0,119,182,0.35)] hover:shadow-[0_10px_24px_rgba(0,95,148,0.45)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
                >
                  <span>{t('View Portfolio', 'पोर्टफोलियो देखें')}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sky-100/75">
            <p>© {new Date().getFullYear()} {SCHOOL_INFO.nameEn}. {t('All rights reserved.', 'सर्वाधिकार सुरक्षित।')}</p>
            <div className="flex items-center gap-5">
              <Link to="/privacy" className="hover:text-white transition-colors">{t('Privacy Policy', 'गोपनीयता नीति')}</Link>
              <Link to="/terms" className="hover:text-white transition-colors">{t('Terms of Use', 'नियम एवं शर्तें')}</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp & Call buttons (routes to Contact while phone is Unknown) */}
      <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-2.5 no-print">
        <Link
          to="/contact"
          aria-label="WhatsApp (Unknown)"
          className="w-12 h-12 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-[0_6px_18px_rgba(22,163,74,0.45)] flex items-center justify-center transition-transform hover:scale-105"
        >
          <MessageCircle className="w-5 h-5" />
        </Link>
        <Link
          to="/contact"
          aria-label="Call Aurevian Crestwood Academy (Unknown)"
          className="w-12 h-12 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-[0_6px_18px_rgba(2,132,199,0.45)] flex items-center justify-center transition-transform hover:scale-105"
        >
          <Phone className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
