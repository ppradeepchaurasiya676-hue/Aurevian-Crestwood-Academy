import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';
import { SCHOOL_INFO } from '../lib/pdf';

export function ReviewsPage() {
  const { t } = useLanguage();
  const { catalog } = useSchool();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold text-[#0369A1]">{t('Testimonials & Reviews', 'अभिभावक समीक्षाएं')}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
            {t('What parents say about us', 'माता-पिता हमारे बारे में क्या कहते हैं')}
          </h1>
          <p className="text-[#475569]">
            {t(
              'Real voices from families who trust Aurevian Crestwood Academy every morning.',
              'उन परिवारों के अनुभव जो हर सुबह अपने बच्चों को हमारे भरोसे सौंपते हैं।',
            )}
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="card-3d-static p-8 bg-[#FEF3C7]/65 text-center space-y-2">
            <p className="font-display text-6xl font-extrabold text-[#0F2942] tabular-nums">{SCHOOL_INFO.rating}</p>
            <div className="flex items-center justify-center gap-1 text-[#F59E0B]">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-6 h-6 fill-current" />
              ))}
            </div>
            <p className="text-sm font-semibold text-[#334155]">
              {t(`Based on ${SCHOOL_INFO.reviewCount} Google reviews`, `${SCHOOL_INFO.reviewCount} गूगल समीक्षाओं पर आधारित`)}
            </p>
            <p className="text-xs text-[#526074]">{SCHOOL_INFO.nameEn}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {catalog.reviews.map((rev) => (
          <article key={rev.id} className="card-3d p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-0.5 text-[#F59E0B] mb-4">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-[15px] text-[#334155] leading-relaxed">“{t(rev.textEn, rev.textHi)}”</p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-[#526074]">
              <p className="font-semibold text-[#0F2942] text-sm">{rev.parentName}</p>
              <p className="mt-0.5">{rev.childClass} · {rev.date}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="text-center pt-4">
        <Link to="/admission" className="btn-3d-sun px-8 py-3.5 text-sm sm:text-base font-bold inline-block">
          {t('Apply for Admission', 'ऑनलाइन एडमिशन के लिए आवेदन करें')}
        </Link>
      </div>
    </div>
  );
}
