import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  HeartHandshake,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';
import { SCHOOL_INFO } from '../lib/pdf';

const HERO_IMG = '/src/assets/images/hero_animated_academy_1798517409423.jpg';
const CLASS_IMG = '/src/assets/images/about_playway_classroom_1797908265872.jpg';
const DIRECTOR_IMG = '/src/assets/images/director_portrait_warm_1797908266691.jpg';
const PRINCIPAL_IMG = '/src/assets/images/principal_portrait_warm_1797909512155.jpg';

export function HomePage() {
  const { lang, toggleLang, t } = useLanguage();
  const { catalog } = useSchool();
  const featuredReviews = catalog.reviews.slice(0, 3);

  const highlights = [
    {
      icon: ShieldCheck,
      titleEn: 'Safe CCTV Campus',
      titleHi: 'सुरक्षित CCTV कैंपस',
      descEn: 'Monitored single entry gate, rounded child-safe furniture, trained attendants, and clean RO drinking water.',
      descHi: 'संपूर्ण परिसर CCTV की निगरानी में, सुरक्षित मुख्य गेट, प्रशिक्षित सहायक और स्वच्छ RO पेयजल।',
      tone: 'bg-[#E0F2FE] text-[#0369A1]',
    },
    {
      icon: HeartHandshake,
      titleEn: 'Trained, Caring Teachers',
      titleHi: 'प्रशिक्षित एवं स्नेहपूर्ण शिक्षक',
      descEn: 'NTT & Montessori educators who know every child by name and nurture confidence with gentle patience.',
      descHi: 'NTT और मोंटेसरी प्रशिक्षित शिक्षक जो हर बच्चे को प्यार और धैर्य के साथ सिखाते हैं।',
      tone: 'bg-[#DCFCE7] text-[#15803D]',
    },
    {
      icon: BookOpen,
      titleEn: 'Activity-Based Learning',
      titleHi: 'खेल-आधारित शिक्षा',
      descEn: 'Phonics, stories, wooden counting blocks, music, art, and yoga so little learners enjoy every single day.',
      descHi: 'फोनिक्स, कहानियाँ, ब्लॉक्स, संगीत, कला और योग के माध्यम से आनंदमय पढ़ाई।',
      tone: 'bg-[#FEF3C7] text-[#B45309]',
    },
  ];

  const programs = [
    { name: 'PG – UKG', hi: 'पीजी – यूकेजी', ageEn: '2 – 6 yrs', ageHi: '2 – 6 वर्ष', time: '8:00 AM – 1:30 PM', bg: 'bg-[#E0F2FE]' },
    { name: 'Class 1 – 5', hi: 'कक्षा 1 – 5', ageEn: '6 – 11 yrs', ageHi: '6 – 11 वर्ष', time: '8:00 AM – 2:00 PM', bg: 'bg-[#FEF3C7]' },
    { name: 'Class 6 – 8', hi: 'कक्षा 6 – 8', ageEn: '11 – 14 yrs', ageHi: '11 – 14 वर्ष', time: '7:45 AM – 2:15 PM', bg: 'bg-[#DCFCE7]' },
    { name: 'Class 9 – 10', hi: 'कक्षा 9 – 10', ageEn: '14 – 16 yrs', ageHi: '14 – 16 वर्ष', time: '7:45 AM – 2:30 PM', bg: 'bg-[#FFEDD5]' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#E0F2FE]/55 via-[#FFFCF5] to-[#FFFCF5] pt-8 pb-16 sm:pt-12 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#475569]">
                <span>{t('Unknown Location', 'अज्ञात स्थान')}</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={toggleLang}
                  className="font-semibold text-[#0369A1] underline decoration-[#F59E0B] decoration-2 underline-offset-4 hover:text-[#0284C7]"
                >
                  {lang === 'en' ? 'हिन्दी में पढ़ें' : 'Read in English'}
                </button>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.08] tracking-tight text-[#0F2942] [text-wrap:balance]">
                {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
              </h1>

              <p className="font-display text-xl sm:text-2xl font-semibold text-[#EA580C]">
                {t(SCHOOL_INFO.taglineEn, SCHOOL_INFO.taglineHi)}
              </p>

              <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl">
                {t(
                  'A warm, trusted English-medium school offering PG to Class 10—strong foundations in English, Hindi, Science & Math with caring guidance and a safe CCTV campus.',
                  'एक स्नेहपूर्ण अंग्रेज़ी माध्यम स्कूल (PG से कक्षा 10 तक) — जहाँ मजबूत पढ़ाई, संस्कार और सुरक्षित CCTV कैंपस मिलता है।',
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/admission" className="btn-3d-sun px-6 py-3.5 text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap">
                  {t('Apply for Admission', 'ऑनलाइन एडमिशन')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/parent-portal" className="btn-3d-sky px-5 py-3.5 text-sm sm:text-base font-semibold whitespace-nowrap">
                  {t('Parent Login', 'पेरेंट लॉगिन')}
                </Link>
                <Link to="/fees" className="btn-3d-cream px-5 py-3.5 text-sm sm:text-base font-semibold whitespace-nowrap">
                  {t('Pay Fees', 'फीस जमा करें')}
                </Link>
              </div>

              <div className="flex items-center gap-3 pt-2 text-sm text-[#334155]">
                <div className="flex items-center text-[#F59E0B]" aria-label="4.9 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="font-bold tabular-nums">{SCHOOL_INFO.rating}/5</span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <Link to="/reviews" className="hover:underline text-[#475569]">
                  {t(`${SCHOOL_INFO.reviewCount} Google parent reviews`, `${SCHOOL_INFO.reviewCount} अभिभावक समीक्षाएं`)}
                </Link>
              </div>
            </div>

            {/* Right: Soft 3D Diorama with Gentle Floating Wooden Alphabet Blocks */}
            <div className="lg:col-span-6 relative">
              <div className="card-3d-static p-2.5 sm:p-3 bg-white overflow-hidden">
                <SafeImage
                  src={HERO_IMG}
                  alt="Aurevian Crestwood Academy 3D animated campus illustration with students, school bus, balloons, blocks, and crayons"
                  className="w-full h-auto aspect-[16/10] object-cover object-center rounded-[1.15rem]"
                />
              </div>

              {/* Crafted tactile 3D wooden alphabet blocks */}
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute -top-5 -left-4 w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#B45309] font-display text-2xl font-extrabold items-center justify-center shadow-[0_6px_0_0_#F59E0B,0_14px_24px_-8px_rgba(245,158,11,0.45)] animate-float-soft"
              >
                A
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute -bottom-4 left-6 w-11 h-11 rounded-2xl bg-[#DCFCE7] text-[#15803D] font-display text-xl font-extrabold items-center justify-center shadow-[0_5px_0_0_#16A34A,0_12px_20px_-8px_rgba(22,163,74,0.4)] animate-float-soft-alt"
              >
                B
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute -bottom-5 right-6 w-12 h-12 rounded-2xl bg-[#FFEDD5] text-[#C2410C] font-display text-2xl font-extrabold items-center justify-center shadow-[0_6px_0_0_#EA580C,0_14px_22px_-8px_rgba(234,88,12,0.4)] animate-float-soft"
              >
                क
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F2942] [text-wrap:balance]">
            {t('A gentle, joyful start to school life', 'बच्चे के स्कूली सफर की सुरक्षित और खुशहाल शुरुआत')}
          </h2>
          <p className="mt-2 text-[#526074]">
            {t('Everything parents look for in their child’s school.', 'अपने बच्चे के स्कूल में माता-पिता जो भरोसा चाहते हैं।')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.titleEn} className="card-3d p-7">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${item.tone}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F2942] mb-2">
                  {t(item.titleEn, item.titleHi)}
                </h3>
                <p className="text-sm leading-relaxed text-[#526074]">
                  {t(item.descEn, item.descHi)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Programs Preview */}
      <section className="bg-[#E0F2FE]/45 py-16 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F2942] [text-wrap:balance]">
                {t('Complete schooling from PG to Class 10', 'PG से कक्षा 10 तक संपूर्ण शिक्षा')}
              </h2>
              <p className="text-[#475569] leading-relaxed">
                {t(
                  'Small batch sizes help our teachers notice every smile, question, and milestone—preparing children smoothly for primary school.',
                  'छोटी कक्षाओं में हर बच्चे पर व्यक्तिगत ध्यान दिया जाता है जिससे वे आत्मविश्वास के साथ आगे बढ़ते हैं।',
                )}
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                {programs.map((p) => (
                  <Link
                    key={p.name}
                    to="/academics"
                    className={`${p.bg} rounded-2xl p-4 shadow-[0_4px_0_0_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-transform`}
                  >
                    <p className="font-display text-xl font-bold text-[#0F2942]">{t(p.name, p.hi)}</p>
                    <p className="text-xs font-medium text-[#334155] mt-0.5 tabular-nums">{t(p.ageEn, p.ageHi)}</p>
                    <p className="text-[11px] text-[#526074] mt-1 tabular-nums">{p.time}</p>
                  </Link>
                ))}
              </div>
              <div className="pt-2">
                <Link to="/academics" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0369A1] hover:text-[#0284C7]">
                  {t('Explore full daily routine & timings', 'पूरा दैनिक क्रम और समय देखें')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="card-3d-static p-2.5 h-full">
                <SafeImage
                  src={CLASS_IMG}
                  alt="Bright sunlit kindergarten classroom at Aurevian Crestwood Academy"
                  className="w-full h-full min-h-[280px] object-cover rounded-[1.15rem]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* School Leadership: Director & Principal */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#EA580C] mb-1.5">
              {t('Leadership', 'स्कूल नेतृत्व')}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F2942] [text-wrap:balance]">
              {t('Meet Our Director & Principal', 'हमारी निदेशिका एवं प्रधानाचार्य से मिलें')}
            </h2>
          </div>
          <Link to="/about" className="text-sm font-semibold text-[#0369A1] hover:underline whitespace-nowrap">
            {t('Read full messages →', 'पूरा संदेश पढ़ें →')}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          <article className="card-3d overflow-hidden grid grid-cols-1 sm:grid-cols-5 items-stretch">
            <div className="sm:col-span-2 bg-[#FEF3C7]/45">
              <SafeImage
                src={DIRECTOR_IMG}
                alt="Mrs. Sunita Verma, Founder & Director"
                className="w-full h-64 sm:h-full object-cover object-top"
              />
            </div>
            <div className="sm:col-span-3 p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#EA580C]">
                  {t('Founder & Director', 'संस्थापक एवं निदेशिका')}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0F2942]">Mrs. Sunita Verma</h3>
                <p className="text-xs text-[#526074]">
                  {t('M.Ed. (School Education) · 14+ Years Experience', 'M.Ed. · 14+ वर्ष का अनुभव')}
                </p>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {t(
                    '“We built Aurevian Crestwood Academy as a safe, joyful second home where every child from PG to Class 10 grows with values and confidence.”',
                    '“हमने ऑरेवियन क्रेस्टवुड एकेडमी को एक सुरक्षित और खुशहाल दूसरे घर के रूप में बनाया है जहाँ हर बच्चा संस्कार और आत्मविश्वास के साथ आगे बढ़े।”',
                  )}
                </p>
              </div>
              <Link to="/about" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#0284C7]">
                {t('View Director details', 'निदेशिका का विवरण देखें')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </article>

          <article className="card-3d overflow-hidden grid grid-cols-1 sm:grid-cols-5 items-stretch">
            <div className="sm:col-span-2 bg-[#E0F2FE]/45">
              <SafeImage
                src={PRINCIPAL_IMG}
                alt="Mr. Rajesh Sharma, Principal"
                className="w-full h-64 sm:h-full object-cover object-top"
              />
            </div>
            <div className="sm:col-span-3 p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#0369A1]">
                  {t('Principal (PG – Class 10)', 'प्रधानाचार्य (PG – कक्षा 10)')}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0F2942]">Mr. Rajesh Sharma</h3>
                <p className="text-xs text-[#526074]">
                  {t('M.Sc., B.Ed. · 16+ Years Academic Leadership', 'M.Sc., B.Ed. · 16+ वर्ष का शैक्षणिक अनुभव')}
                </p>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {t(
                    '“Strong concept clarity, caring discipline, and honest parent updates guide our students from Playgroup all the way to Class 10.”',
                    '“विषयों की मजबूत समझ, स्नेहपूर्ण अनुशासन और नियमित अभिभावक संवाद के साथ हम PG से कक्षा 10 तक बच्चों का मार्गदर्शन करते हैं।”',
                  )}
                </p>
              </div>
              <Link to="/about" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#0284C7]">
                {t('View Principal details', 'प्रधानाचार्य का विवरण देखें')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Parent Reviews (4.9★ + 3 featured reviews) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#B45309] mb-2">
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              <span className="tabular-nums">{SCHOOL_INFO.rating}★ · {SCHOOL_INFO.reviewCount} {t('Google Reviews', 'गूगल समीक्षाएं')}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F2942] [text-wrap:balance]">
              {t('Trusted by happy families', 'परिवारों का अटूट विश्वास')}
            </h2>
          </div>
          <Link to="/reviews" className="text-sm font-semibold text-[#0369A1] hover:underline whitespace-nowrap">
            {t('Read all reviews →', 'सभी समीक्षाएं पढ़ें →')}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {featuredReviews.map((rev) => (
            <article key={rev.id} className="card-3d p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-0.5 text-[#F59E0B] mb-4" aria-label={`${rev.rating} stars`}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
                  “{t(rev.textEn, rev.textHi)}”
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-[#526074]">
                <p className="font-semibold text-[#0F2942] text-sm">{rev.parentName}</p>
                <p className="mt-0.5">{rev.childClass} · {rev.date}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Contact Strip with Phone & Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="card-3d-static overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-8 sm:p-10 bg-[#FEF3C7]/60 flex flex-col justify-center space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2942]">
              {t('Come visit our school campus', 'हमारे स्कूल कैंपस में पधारें')}
            </h2>
            <p className="text-sm text-[#334155] flex items-start gap-2.5">
              <MapPin className="w-4 h-4 mt-1 shrink-0 text-[#EA580C]" />
              <span>{SCHOOL_INFO.address}</span>
            </p>
            <p className="text-base font-bold text-[#0F2942] flex items-center gap-2.5 tabular-nums">
              <Phone className="w-4 h-4 shrink-0 text-[#0284C7]" />
              <span>{SCHOOL_INFO.phoneDisplay}</span>
            </p>
            <p className="text-xs text-[#334155]">
              {t('Email', 'ईमेल')}: {SCHOOL_INFO.email}
            </p>
            <p className="text-xs text-[#526074]">{t(SCHOOL_INFO.hoursEn, SCHOOL_INFO.hoursHi)}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/contact" className="btn-3d-sky px-5 py-2.5 text-sm font-semibold">
                {t('Book a School Visit', 'विजिट बुक करें')}
              </Link>
              <Link to="/faq" className="btn-3d-cream px-5 py-2.5 text-sm font-semibold">
                {t('View FAQs', 'सामान्य प्रश्न')}
              </Link>
            </div>
            <div className="pt-1">
              <a
                href={SCHOOL_INFO.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0077B6] hover:bg-[#005F94] active:bg-[#004E7A] text-white text-sm font-semibold shadow-[0_6px_18px_rgba(0,119,182,0.28)] hover:shadow-[0_10px_24px_rgba(0,95,148,0.38)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077B6]"
              >
                <span>{t('View Portfolio', 'पोर्टफोलियो देखें')}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[260px]">
            <iframe
              title="Aurevian Crestwood Academy Unknown Location Map"
              src="https://maps.google.com/maps?q=0,0&t=&z=2&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full min-h-[260px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
