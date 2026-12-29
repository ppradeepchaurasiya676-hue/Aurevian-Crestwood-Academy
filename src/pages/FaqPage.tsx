import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';

const CATEGORIES = [
  'All',
  'Admission',
  'Fees',
  'Timings',
  'Safety',
  'Transport',
  'Curriculum',
  'Food',
  'Parent Communication',
] as const;

export function FaqPage() {
  const { t } = useLanguage();
  const { catalog } = useSchool();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [openId, setOpenId] = useState<string | null>('faq-1');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.faqs.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.questionEn.toLowerCase().includes(q) ||
        item.answerEn.toLowerCase().includes(q) ||
        item.questionHi.toLowerCase().includes(q) ||
        item.answerHi.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [catalog.faqs, category, query]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-3 text-center max-w-2xl mx-auto">
        <p className="text-xs font-semibold text-[#0369A1]">{t('Frequently Asked Questions', 'अक्सर पूछे जाने वाले प्रश्न')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
          {t('Clear answers for parents', 'अभिभावकों के सभी सवालों के सरल जवाब')}
        </h1>
        <p className="text-[#475569] text-sm sm:text-base">
          {t(
            'Search across Admission, Fees, Timings, Safety, Transport, Curriculum, Food, and Parent Communication.',
            'प्रवेश, फीस, समय, सुरक्षा, बस, पढ़ाई, टिफ़िन और अभिभावक संवाद से जुड़े प्रश्न खोजें।',
          )}
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl mx-auto">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Search e.g. age, documents, CCTV, bus, fees...', 'खोजें जैसे आयु, दस्तावेज़, CCTV, बस, फीस...')}
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
        />
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'bg-white text-[#475569] border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="card-3d-static p-10 text-center text-[#526074] text-sm">
            {t('No matching questions found. Try another keyword or contact us directly.', 'कोई मिलता हुआ प्रश्न नहीं मिला। कृपया कोई अन्य शब्द खोजें या हमें कॉल करें।')}
          </div>
        ) : (
          filtered.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="card-3d-static overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-[#0369A1] mb-1">{item.category}</p>
                    <h2 className="font-display text-lg font-bold text-[#0F2942] leading-snug">
                      {t(item.questionEn, item.questionHi)}
                    </h2>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-[#475569] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-[#475569] leading-relaxed border-t border-slate-100">
                    {t(item.answerEn, item.answerHi)}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="card-3d-static p-7 bg-[#FEF3C7]/55 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm font-medium text-[#1E293B]">
          {t('Still have a question about admission or transport?', 'क्या आपका कोई और प्रश्न है?')}
        </p>
        <Link to="/contact" className="btn-3d-sky px-5 py-2.5 text-sm font-semibold whitespace-nowrap">
          {t('Contact School Office', 'स्कूल ऑफिस से संपर्क करें')}
        </Link>
      </div>
    </div>
  );
}
