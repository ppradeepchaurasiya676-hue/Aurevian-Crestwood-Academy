import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface WingDetail {
  id: 'PG–UKG' | 'Class 1–5' | 'Class 6–8' | 'Class 9–10';
  hi: string;
  applyClass: string;
  classesIncluded: string;
  ageEn: string;
  ageHi: string;
  timings: string;
  tone: string;
  summaryEn: string;
  summaryHi: string;
  learnsEn: string[];
  learnsHi: string[];
  routine: Array<{ time: string; en: string; hi: string }>;
}

const WINGS: WingDetail[] = [
  {
    id: 'PG–UKG',
    hi: 'PG – UKG (प्री-प्राइमरी)',
    applyClass: 'Nursery',
    classesIncluded: 'Playgroup, Nursery, LKG, UKG',
    ageEn: '2 – 6 Years',
    ageHi: '2 – 6 वर्ष',
    timings: '8:00 AM – 1:30 PM',
    tone: 'bg-[#E0F2FE] text-[#0369A1]',
    summaryEn: 'Joyful play-way foundation covering Playgroup, Nursery, LKG, and UKG with phonics, numbers, rhymes, art, music, and yoga.',
    summaryHi: 'प्लेग्रुप, नर्सरी, एलकेजी और यूकेजी के लिए खेल-आधारित शिक्षा — फोनिक्स, गिनती, कविताएँ, कला, संगीत और योग।',
    learnsEn: [
      'English phonics, A–Z reading & spoken greetings',
      'Hindi Swar, Vyanjan & simple Matra reading',
      'Numbers 1–100, shapes, colors & early math games',
      'Art & craft, clay modeling, action rhymes & yoga',
      'Sharing, handwashing, manners & stage confidence',
    ],
    learnsHi: [
      'अंग्रेज़ी फोनिक्स, A–Z पठन एवं बोलचाल',
      'हिंदी स्वर, व्यंजन व सरल मात्राएँ',
      '1–100 गिनती, आकृतियाँ व खेल-गणित',
      'चित्रकला, क्ले, कविताएँ एवं बाल योग',
      'अच्छी आदतें, शिष्टाचार और मंच आत्मविश्वास',
    ],
    routine: [
      { time: '8:00 AM', en: 'Morning welcome, prayer & yoga', hi: 'स्वागत, प्रार्थना एवं योग' },
      { time: '8:40 AM', en: 'English phonics & story circle', hi: 'अंग्रेज़ी फोनिक्स व कहानी' },
      { time: '9:30 AM', en: 'Hands-on numbers & wooden blocks', hi: 'संख्या एवं ब्लॉक्स गतिविधि' },
      { time: '10:15 AM', en: 'Handwash & healthy tiffin break', hi: 'हाथ धोना व टिफ़िन अवकाश' },
      { time: '10:50 AM', en: 'Hindi reading & conversation', hi: 'हिंदी पठन व संवाद' },
      { time: '12:00 PM', en: 'Art, music, garden play & goodbye', hi: 'कला, संगीत एवं खेल' },
    ],
  },
  {
    id: 'Class 1–5',
    hi: 'कक्षा 1 – 5 (प्राइमरी)',
    applyClass: 'Class 1',
    classesIncluded: 'Class 1, Class 2, Class 3, Class 4, Class 5',
    ageEn: '6 – 11 Years',
    ageHi: '6 – 11 वर्ष',
    timings: '8:00 AM – 2:00 PM',
    tone: 'bg-[#FEF3C7] text-[#B45309]',
    summaryEn: 'Strong core literacy and numeracy across English, Hindi, Mathematics, EVS, Computer basics, and creative clubs.',
    summaryHi: 'अंग्रेज़ी, हिंदी, गणित, पर्यावरण अध्ययन, कंप्यूटर और रचनात्मक गतिविधियों की मजबूत नींव।',
    learnsEn: [
      'English grammar, comprehension & confident speaking',
      'Hindi Sahitya, Vyakaran & neat cursive/print writing',
      'Arithmetic, geometry, word problems & mental math',
      'EVS / Science discovery projects & computer fundamentals',
      'Sports, music, drawing, quizzes & moral education',
    ],
    learnsHi: [
      'अंग्रेज़ी व्याकरण, पठन एवं संवाद अभ्यास',
      'हिंदी साहित्य, व्याकरण व सुंदर लेखन',
      'गणित, ज्यामिति व मानसिक गणित अभ्यास',
      'विज्ञान प्रोजेक्ट एवं कंप्यूटर की बुनियादी शिक्षा',
      'खेल, संगीत, चित्रकला व नैतिक शिक्षा',
    ],
    routine: [
      { time: '8:00 AM', en: 'Assembly, prayer & daily thought', hi: 'प्रार्थना सभा व सुविचार' },
      { time: '8:30 AM', en: 'English & Hindi core periods', hi: 'अंग्रेज़ी एवं हिंदी कक्षाएँ' },
      { time: '10:00 AM', en: 'Mathematics & problem solving', hi: 'गणित एवं अभ्यास' },
      { time: '10:45 AM', en: 'Tiffin & playground break', hi: 'टिफ़िन व खेल अवकाश' },
      { time: '11:20 AM', en: 'EVS / Science & Computer lab', hi: 'विज्ञान एवं कंप्यूटर' },
      { time: '12:50 PM', en: 'Art, sports, library & diary note', hi: 'कला, खेल व डायरी लेखन' },
    ],
  },
  {
    id: 'Class 6–8',
    hi: 'कक्षा 6 – 8 (मिडिल)',
    applyClass: 'Class 6',
    classesIncluded: 'Class 6, Class 7, Class 8',
    ageEn: '11 – 14 Years',
    ageHi: '11 – 14 वर्ष',
    timings: '7:45 AM – 2:15 PM',
    tone: 'bg-[#DCFCE7] text-[#15803D]',
    summaryEn: 'Concept-driven Middle School preparing learners in Science, Mathematics, Social Studies, English, Hindi, Sanskrit & Computer Science.',
    summaryHi: 'विज्ञान, गणित, सामाजिक विज्ञान, अंग्रेज़ी, हिंदी, संस्कृत और कंप्यूटर में गहरी अवधारणात्मक पढ़ाई।',
    learnsEn: [
      'Physics, Chemistry & Biology lab concepts',
      'Algebra, geometry & analytical problem solving',
      'History, Geography, Civics & current affairs',
      'Trilingual strength: English, Hindi & Sanskrit',
      'Computer coding basics, debates & science exhibitions',
    ],
    learnsHi: [
      'भौतिकी, रसायन व जीव विज्ञान की समझ',
      'बीजगणित, ज्यामिति व तार्किक गणित',
      'इतिहास, भूगोल एवं नागरिक शास्त्र',
      'अंग्रेज़ी, हिंदी एवं संस्कृत में दक्षता',
      'कंप्यूटर, वाद-विवाद व विज्ञान प्रदर्शनी',
    ],
    routine: [
      { time: '7:45 AM', en: 'Assembly, news & fitness drill', hi: 'सभा, समाचार व व्यायाम' },
      { time: '8:15 AM', en: 'Mathematics & Science periods', hi: 'गणित एवं विज्ञान' },
      { time: '10:30 AM', en: 'Recess & refreshment break', hi: 'मध्याह्न अवकाश' },
      { time: '11:00 AM', en: 'English, Hindi & Sanskrit', hi: 'अंग्रेज़ी, हिंदी व संस्कृत' },
      { time: '12:30 PM', en: 'Social Science & Computer', hi: 'सामाजिक विज्ञान व कंप्यूटर' },
      { time: '1:35 PM', en: 'Sports, library & doubt clearing', hi: 'खेल, पुस्तकालय व शंका समाधान' },
    ],
  },
  {
    id: 'Class 9–10',
    hi: 'कक्षा 9 – 10 (सेकेंडरी)',
    applyClass: 'Class 9',
    classesIncluded: 'Class 9, Class 10',
    ageEn: '14 – 16 Years',
    ageHi: '14 – 16 वर्ष',
    timings: '7:45 AM – 2:30 PM',
    tone: 'bg-[#FFEDD5] text-[#C2410C]',
    summaryEn: 'Focused Secondary & Board preparation with regular unit tests, practical guidance, doubt clinics, and parent progress updates.',
    summaryHi: 'नियमित टेस्ट, प्रैक्टिकल, शंका समाधान और अभिभावक रिपोर्ट के साथ कक्षा 9–10 एवं बोर्ड परीक्षा की सशक्त तैयारी।',
    learnsEn: [
      'Board-aligned syllabus across Math, Science, SST & Languages',
      'Fortnightly unit tests & detailed progress feedback',
      'One-on-one doubt clearing & sample paper practice',
      'Practical lab readiness & IT / Computer applications',
      'Study planning, time management & career guidance',
    ],
    learnsHi: [
      'गणित, विज्ञान, सामाजिक विज्ञान व भाषाओं का बोर्ड पाठ्यक्रम',
      'पाक्षिक टेस्ट एवं विस्तृत प्रगति समीक्षा',
      'व्यक्तिगत शंका समाधान व मॉडल पेपर अभ्यास',
      'प्रैक्टिकल तैयारी एवं कंप्यूटर शिक्षा',
      'समय प्रबंधन व करियर मार्गदर्शन',
    ],
    routine: [
      { time: '7:45 AM', en: 'Morning assembly & planner check', hi: 'सभा एवं समय-सारणी जाँच' },
      { time: '8:15 AM', en: 'Mathematics & Science core lectures', hi: 'गणित व विज्ञान कक्षाएँ' },
      { time: '10:35 AM', en: 'Short lunch & refresh break', hi: 'लंच अवकाश' },
      { time: '11:05 AM', en: 'Social Science & Language classes', hi: 'सामाजिक विज्ञान व भाषा' },
      { time: '12:50 PM', en: 'IT / Lab practical & revision', hi: 'प्रैक्टिकल व रिवीज़न' },
      { time: '1:50 PM', en: 'Daily test review & doubt clinic', hi: 'टेस्ट समीक्षा व शंका समाधान' },
    ],
  },
];

export function AcademicsPage() {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState<WingDetail['id']>('PG–UKG');
  const active = WINGS.find((w) => w.id === selectedId) || WINGS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#0369A1]">
          {t('Academics & Programs · PG to Class 10', 'शैक्षणिक कार्यक्रम · PG से कक्षा 10')}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
          {t('Complete learning journey from PG to Class 10', 'PG से कक्षा 10 तक संपूर्ण शिक्षा')}
        </h1>
        <p className="text-[#475569]">
          {t(
            'Select a wing below to view classes covered, age group, curriculum focus, daily routine, and timings.',
            'कक्षाएँ, आयु वर्ग, पाठ्यक्रम, दैनिक क्रम और स्कूल समय देखने के लिए नीचे कोई भी वर्ग चुनें।',
          )}
        </p>
      </div>

      {/* Interactive Wing Selector */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white rounded-2xl shadow-sm border border-slate-200/80 w-fit">
        {WINGS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => setSelectedId(w.id)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              selectedId === w.id ? 'bg-[#0284C7] text-white shadow-sm' : 'text-[#475569] hover:text-[#0F2942] hover:bg-slate-50'
            }`}
          >
            {t(w.id, w.hi)}
          </button>
        ))}
      </div>

      {/* Active Wing Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 card-3d-static p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold text-[#0F2942]">
                {t(active.id, active.hi)}
              </h2>
              <p className="text-xs font-medium text-[#0369A1] mt-0.5">{active.classesIncluded}</p>
              <p className="text-sm text-[#526074] mt-1 tabular-nums">
                {t(`Age: ${active.ageEn}`, `आयु: ${active.ageHi}`)}
              </p>
            </div>
            <div className={`px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 tabular-nums ${active.tone}`}>
              <Clock className="w-4 h-4" />
              {active.timings}
            </div>
          </div>

          <p className="text-[#334155] leading-relaxed">{t(active.summaryEn, active.summaryHi)}</p>

          <div>
            <h3 className="font-display text-xl font-bold text-[#0F2942] mb-4">
              {t('Key Learning Highlights', 'मुख्य शिक्षण बिंदु')}
            </h3>
            <ul className="space-y-3">
              {t(active.learnsEn.join('|||'), active.learnsHi.join('|||'))
                .split('|||')
                .map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-[#334155]">
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
            <Link to={`/admission?class=${encodeURIComponent(active.applyClass)}`} className="btn-3d-sun px-6 py-3 text-sm font-bold">
              {t(`Apply for ${active.id}`, `${active.id} में आवेदन करें`)}
            </Link>
            <Link to="/fees" className="btn-3d-cream px-5 py-3 text-sm font-semibold">
              {t('Check Fee Structure', 'फीस देखें')}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 card-3d-static p-7 space-y-5 bg-[#FFFCF5]">
          <h3 className="font-display text-2xl font-bold text-[#0F2942]">
            {t('Daily Routine', 'दैनिक समय-सारणी')}
          </h3>
          <div className="divide-y divide-slate-200/70">
            {active.routine.map((slot) => (
              <div key={slot.time} className="py-3.5 flex items-baseline gap-4">
                <span className="text-xs font-bold text-[#0369A1] w-20 shrink-0 tabular-nums">{slot.time}</span>
                <span className="text-sm text-[#334155]">{t(slot.en, slot.hi)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Overview Table */}
      <section className="card-3d-static p-6 sm:p-8 overflow-x-auto">
        <h2 className="font-display text-2xl font-bold text-[#0F2942] mb-5">
          {t('All Wings at a Glance (PG – Class 10)', 'सभी वर्ग एक नज़र में (PG – कक्षा 10)')}
        </h2>
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-[#526074]">
              <th className="py-3 pr-4 font-semibold">{t('Wing', 'वर्ग')}</th>
              <th className="py-3 pr-4 font-semibold">{t('Classes', 'कक्षाएँ')}</th>
              <th className="py-3 pr-4 font-semibold">{t('Age Group', 'आयु वर्ग')}</th>
              <th className="py-3 pr-4 font-semibold">{t('Timings (Mon–Sat)', 'समय (सोम–शनि)')}</th>
              <th className="py-3 font-semibold">{t('Focus', 'मुख्य फोकस')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {WINGS.map((w) => (
              <tr key={w.id}>
                <td className="py-4 pr-4 font-display text-lg font-bold text-[#0F2942] whitespace-nowrap">{w.id}</td>
                <td className="py-4 pr-4 text-xs text-[#334155]">{w.classesIncluded}</td>
                <td className="py-4 pr-4 text-[#334155] tabular-nums whitespace-nowrap">{t(w.ageEn, w.ageHi)}</td>
                <td className="py-4 pr-4 text-[#334155] tabular-nums whitespace-nowrap">{w.timings}</td>
                <td className="py-4 text-[#526074]">{t(w.summaryEn, w.summaryHi)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
