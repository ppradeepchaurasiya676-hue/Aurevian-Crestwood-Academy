import { Link } from 'react-router-dom';
import { Award, BookOpen, Clock, Compass, Heart, Mail, Music, Shield, Sparkles } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../contexts/LanguageContext';

const DIRECTOR_IMG = '/src/assets/images/director_portrait_warm_1797908266691.jpg';
const PRINCIPAL_IMG = '/src/assets/images/principal_portrait_warm_1797909512155.jpg';
const CLASS_IMG = '/src/assets/images/about_playway_classroom_1797908265872.jpg';

export function AboutPage() {
  const { t } = useLanguage();

  const pillars = [
    {
      icon: Sparkles,
      titleEn: 'Play-Way Learning',
      titleHi: 'प्ले-वे पद्धति',
      descEn: 'Concepts are introduced through songs, puzzles, tactile wooden blocks, and real-life stories before pencils ever touch paper.',
      descHi: 'लिखने से पहले बच्चे गीतों, पहेलियों, ब्लॉक्स और कहानियों के ज़रिए हर विषय को स्वाभाविक रूप से समझते हैं।',
      tone: 'bg-[#FEF3C7] text-[#B45309]',
    },
    {
      icon: BookOpen,
      titleEn: 'Bilingual Confidence',
      titleHi: 'हिंदी व अंग्रेज़ी आत्मविश्वास',
      descEn: 'Warm spoken English practice alongside strong Hindi reading, writing, and respectful everyday values.',
      descHi: 'बोलचाल की अंग्रेज़ी के साथ हिंदी पठन-लेखन और अच्छे संस्कारों पर समान ध्यान।',
      tone: 'bg-[#E0F2FE] text-[#0369A1]',
    },
    {
      icon: Heart,
      titleEn: 'Emotional Safety',
      titleHi: 'भावनात्मक देखभाल',
      descEn: 'Every toddler settles at their own gentle pace with patient teachers who celebrate small everyday victories.',
      descHi: 'हर नन्हा बच्चा अपने समय पर घुलता-मिलता है, बिना किसी डर या दबाव के।',
      tone: 'bg-[#DCFCE7] text-[#15803D]',
    },
    {
      icon: Music,
      titleEn: 'Whole-Child Growth',
      titleHi: 'सर्वांगीण विकास',
      descEn: 'Daily balance of phonics, numbers, art & craft, music, dance, outdoor play, and calming children’s yoga.',
      descHi: 'पढ़ाई के साथ कला, संगीत, नृत्य, बाहरी खेल और योग का संतुलित संगम।',
      tone: 'bg-[#FFEDD5] text-[#C2410C]',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold text-[#0369A1]">
            {t('About Aurevian Crestwood Academy · Unknown Location', 'ऑरेवियन क्रेस्टवुड एकेडमी · अज्ञात स्थान')}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] leading-tight [text-wrap:balance]">
            {t('A school built like a second home', 'एक ऐसा स्कूल जो दूसरे घर जैसा लगे')}
          </h1>
          <p className="text-[#475569] leading-relaxed">
            {t(
              'Aurevian Crestwood Academy began with one simple belief: young children learn best when they feel safe, loved, and curious. Over the years, 103+ families have trusted us with their children’s very first school footsteps, rating us 4.9 stars on Google.',
              'ऑरेवियन क्रेस्टवुड एकेडमी एक सरल विश्वास पर बना है: छोटे बच्चे तभी सबसे अच्छा सीखते हैं जब वे सुरक्षित, खुश और उत्साहित महसूस करें। 103+ परिवारों के विश्वास से हमें 4.9 स्टार रेटिंग प्राप्त है।',
            )}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/admission" className="btn-3d-sun px-6 py-3 text-sm font-bold">
              {t('Apply for Admission', 'प्रवेश हेतु आवेदन करें')}
            </Link>
            <Link to="/team" className="btn-3d-cream px-5 py-3 text-sm font-semibold">
              {t('Meet Our Teachers', 'शिक्षकों से मिलें')}
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="card-3d-static p-2.5">
            <SafeImage
              src={CLASS_IMG}
              alt="Aurevian Crestwood Academy warm play-way classroom"
              className="w-full h-[320px] sm:h-[380px] object-cover rounded-[1.15rem]"
            />
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-7">
        <div className="card-3d-static p-8 bg-[#E0F2FE]/55">
          <Compass className="w-8 h-8 text-[#0369A1] mb-4" />
          <h2 className="font-display text-2xl font-bold text-[#0F2942] mb-3">
            {t('Our Vision', 'हमारा दृष्टिकोण (Vision)')}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
            {t(
              'To be a trusted school for every family, raising confident, kind, curious thinkers who love learning for life.',
              'हर परिवार का सबसे विश्वसनीय स्कूल बनना, जहाँ आत्मविश्वासी, दयालु और जिज्ञासु बच्चे तैयार हों।',
            )}
          </p>
        </div>
        <div className="card-3d-static p-8 bg-[#DCFCE7]/55">
          <Shield className="w-8 h-8 text-[#15803D] mb-4" />
          <h2 className="font-display text-2xl font-bold text-[#0F2942] mb-3">
            {t('Our Mission', 'हमारा उद्देश्य (Mission)')}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
            {t(
              'To combine joyful play-way pedagogy, clean CCTV-safe classrooms, transparent parent partnership, and caring values at an affordable local fee.',
              'खेल-आधारित शिक्षा, सुरक्षित स्वच्छ परिसर, पारदर्शी अभिभावक संवाद और अच्छे संस्कारों को सुलभ शुल्क में हर परिवार तक पहुँचाना।',
            )}
          </p>
        </div>
      </section>

      {/* Director & Principal Leadership */}
      <section className="space-y-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#EA580C]">
            {t('School Leadership · Director & Principal', 'स्कूल नेतृत्व · निदेशिका एवं प्रधानाचार्य')}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F2942] mt-1">
            {t('Guiding Aurevian Crestwood Academy with care & discipline', 'स्नेह और अनुशासन के साथ मार्गदर्शन')}
          </h2>
        </div>

        {/* Director Card */}
        <article className="card-3d-static overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 bg-[#FEF3C7]/45">
            <SafeImage
              src={DIRECTOR_IMG}
              alt="Mrs. Sunita Verma, Founder & Director of Aurevian Crestwood Academy"
              className="w-full h-full min-h-[340px] max-h-[520px] object-cover object-top"
            />
          </div>
          <div className="lg:col-span-7 p-8 sm:p-11 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold text-[#EA580C]">
              {t("Director's Message", 'निदेशिका का संदेश')}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2942]">
              {t('Every child blooms at their own joyful pace', 'हर बच्चा अपनी सुंदर रफ़्तार से खिलता है')}
            </h3>
            <p className="text-[#475569] leading-relaxed">
              {t(
                '“Dear Parents, handing your child into a school’s care is a deeply trusting moment. At Aurevian Crestwood Academy, from Playgroup to Class 10, we nurture curiosity, kindness, and confidence without fear. We listen, guide, build strong moral values, and partner closely with every family.”',
                '“प्रिय अभिभावकगण, अपने बच्चे को स्कूल की देखभाल में सौंपना एक गहरे विश्वास का पल होता है। ऑरेवियन क्रेस्टवुड एकेडमी में PG से कक्षा 10 तक हम बिना किसी डर के जिज्ञासा, अच्छे संस्कार और आत्मविश्वास का निर्माण करते हैं और हर परिवार के साथ जुड़े रहते हैं।”',
              )}
            </p>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-display text-xl font-bold text-[#0F2942]">Mrs. Sunita Verma</p>
                <p className="text-sm font-semibold text-[#0369A1]">
                  {t('Founder & Director', 'संस्थापक एवं निदेशिका')}
                </p>
              </div>
              <div className="space-y-1.5 text-xs text-[#475569]">
                <p className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                  <span>{t('M.Ed. (School Education) · 14+ Years Experience', 'M.Ed. · 14+ वर्ष का अनुभव')}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#0369A1] shrink-0" />
                  <span>{t('Parent Meeting: Mon – Sat, 10:00 AM – 12:30 PM', 'भेंट समय: सोम – शनि, सुबह 10:00 – 12:30')}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  <span>{t('Focus: Vision, Safety, Values & Parent Partnership', 'दायित्व: स्कूल विज़न, सुरक्षा और अभिभावक संवाद')}</span>
                </p>
              </div>
            </div>
          </div>
        </article>

        {/* Principal Card */}
        <article className="card-3d-static overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-11 flex flex-col justify-center space-y-5 order-2 lg:order-1">
            <p className="text-xs font-semibold text-[#0369A1]">
              {t("Principal's Message", 'प्रधानाचार्य का संदेश')}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2942]">
              {t('Strong fundamentals, clear discipline, and bright futures', 'मजबूत आधार, स्वच्छ अनुशासन और उज्ज्वल भविष्य')}
            </h3>
            <p className="text-[#475569] leading-relaxed">
              {t(
                '“My goal as Principal is to ensure that every classroom from Playgroup through Class 10 blends concept clarity with daily encouragement. Regular assessments, fluent English and Hindi expression, dedicated teachers, and honest progress updates help our students grow into responsible, high-achieving young citizens.”',
                '“प्रधानाचार्य के रूप में मेरा उद्देश्य है कि PG से कक्षा 10 तक हर कक्षा में विषयों की स्पष्ट समझ और निरंतर प्रोत्साहन मिले। नियमित मूल्यांकन, हिंदी व अंग्रेज़ी में सशक्त अभिव्यक्ति, समर्पित शिक्षक और पारदर्शी प्रगति रिपोर्ट हमारे विद्यार्थियों को जिम्मेदार व सफल नागरिक बनाती है।”',
              )}
            </p>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-display text-xl font-bold text-[#0F2942]">Mr. Rajesh Sharma</p>
                <p className="text-sm font-semibold text-[#0369A1]">
                  {t('Principal (PG – Class 10)', 'प्रधानाचार्य (PG – कक्षा 10)')}
                </p>
              </div>
              <div className="space-y-1.5 text-xs text-[#475569]">
                <p className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                  <span>{t('M.Sc., B.Ed. · 16+ Years Academic Leadership', 'M.Sc., B.Ed. · 16+ वर्ष का शैक्षणिक अनुभव')}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#0369A1] shrink-0" />
                  <span>{t('Office Hours: Mon – Sat, 9:00 AM – 1:00 PM', 'कार्यालय समय: सोम – शनि, सुबह 9:00 – 1:00')}</span>
                </p>
                <p className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  <span>{t('Focus: Academics, Exams, Discipline & Mentoring', 'दायित्व: पढ़ाई, परीक्षा, अनुशासन और मार्गदर्शन')}</span>
                </p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 bg-[#E0F2FE]/45 order-1 lg:order-2">
            <SafeImage
              src={PRINCIPAL_IMG}
              alt="Mr. Rajesh Sharma, Principal of Aurevian Crestwood Academy"
              className="w-full h-full min-h-[340px] max-h-[520px] object-cover object-top"
            />
          </div>
        </article>
      </section>

      {/* Teaching Methodology */}
      <section>
        <div className="max-w-2xl mb-9">
          <h2 className="font-display text-3xl font-extrabold text-[#0F2942]">
            {t('Our Play-Way Teaching Methodology', 'हमारी प्ले-वे शिक्षण पद्धति')}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.titleEn} className="card-3d p-6">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${item.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0F2942] mb-2">
                  {t(item.titleEn, item.titleHi)}
                </h3>
                <p className="text-sm text-[#526074] leading-relaxed">
                  {t(item.descEn, item.descHi)}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
