import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';

const ACCENT_STYLES: Record<string, string> = {
  sky: 'bg-[#E0F2FE] text-[#0369A1]',
  sun: 'bg-[#FEF3C7] text-[#B45309]',
  garden: 'bg-[#DCFCE7] text-[#15803D]',
  coral: 'bg-[#FFEDD5] text-[#C2410C]',
};

export function TeamPage() {
  const { t } = useLanguage();
  const { catalog } = useSchool();

  const leaders = catalog.team.filter((m) => m.imageUrl);
  const faculty = catalog.team.filter((m) => !m.imageUrl);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#0369A1]">{t('Leadership & Our Team', 'नेतृत्व एवं हमारे शिक्षक')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
          {t('Warm hearts who guide every first step', 'हर कदम का मार्गदर्शन करने वाले स्नेहपूर्ण मार्गदर्शक')}
        </h1>
        <p className="text-[#475569]">
          {t(
            'Experienced leadership and qualified, patient teachers dedicated to PG to Class 10 excellence.',
            'PG से कक्षा 10 तक उत्कृष्ट शिक्षा के लिए अनुभवी नेतृत्व और प्रशिक्षित शिक्षक।',
          )}
        </p>
      </div>

      {leaders.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2942]">
              {t('Director & Principal', 'निदेशिका एवं प्रधानाचार्य')}
            </h2>
            <Link to="/about" className="text-sm font-semibold text-[#0369A1] hover:underline">
              {t('Read leadership messages →', 'पूरा संदेश पढ़ें →')}
            </Link>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {leaders.map((leader) => (
              <article key={leader.id} className="card-3d overflow-hidden grid grid-cols-1 sm:grid-cols-5 items-stretch">
                <div className={`sm:col-span-2 ${leader.accent === 'sun' ? 'bg-[#E0F2FE]/45' : 'bg-[#FEF3C7]/45'}`}>
                  <SafeImage
                    src={leader.imageUrl!}
                    alt={`${leader.name} — ${leader.roleEn}`}
                    className="w-full h-72 sm:h-full object-cover object-top"
                  />
                </div>
                <div className="sm:col-span-3 p-6 sm:p-7 flex flex-col justify-center space-y-3">
                  <p className="text-xs font-semibold text-[#EA580C]">
                    {t(leader.roleEn, leader.roleHi)}
                  </p>
                  <h3 className="font-display text-2xl sm:text-[1.7rem] font-extrabold text-[#0F2942]">
                    {leader.name}
                  </h3>
                  <p className="text-xs font-medium text-[#526074]">
                    {leader.qualification} · <span className="tabular-nums">{leader.experience}</span>
                  </p>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {t(leader.bioEn, leader.bioHi)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2942]">
          {t('Our Teaching Faculty', 'हमारे शिक्षकगण')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {faculty.map((member) => (
            <article key={member.id} className="card-3d overflow-hidden flex flex-col">
              <div className={`aspect-[4/3] flex flex-col items-center justify-center ${ACCENT_STYLES[member.accent] || ACCENT_STYLES.sky}`}>
                <div className="w-24 h-24 rounded-3xl bg-white/85 shadow-[0_8px_0_0_rgba(15,23,42,0.08)] flex items-center justify-center font-display text-4xl font-extrabold">
                  {member.initials}
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#0F2942]">{member.name}</h3>
                  <p className="text-sm font-semibold text-[#0369A1] mt-0.5">{t(member.roleEn, member.roleHi)}</p>
                  <p className="text-xs text-[#526074] mt-1">{member.qualification} · <span className="tabular-nums">{member.experience}</span></p>
                  <p className="text-sm text-[#475569] leading-relaxed mt-3">{t(member.bioEn, member.bioHi)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="card-3d-static p-8 bg-[#E0F2FE]/55 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0F2942]">
            {t('Would you like to meet our teachers in person?', 'क्या आप हमारे शिक्षकों से मिलना चाहते हैं?')}
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            {t('Schedule a relaxed morning campus visit Monday to Saturday.', 'सोमवार से शनिवार सुबह कैंपस विजिट के लिए समय बुक करें।')}
          </p>
        </div>
        <Link to="/contact" className="btn-3d-sky px-6 py-3 text-sm font-semibold whitespace-nowrap">
          {t('Book a School Visit', 'विजिट बुक करें')}
        </Link>
      </div>
    </div>
  );
}
