import { Link } from 'react-router-dom';
import {
  BookOpen,
  Bus,
  Cake,
  Camera,
  Droplets,
  HeartPulse,
  Music,
  Palette,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../contexts/LanguageContext';

const CLASS_IMG = '/src/assets/images/about_playway_classroom_1797908265872.jpg';
const PLAY_IMG = '/src/assets/images/campus_play_area_1797908266167.jpg';
const ART_IMG = '/src/assets/images/campus_activity_art_1797908266147.jpg';
const BUS_IMG = '/src/assets/images/campus_school_bus_1797908266218.jpg';

export function CampusLifePage() {
  const { t } = useLanguage();

  const features = [
    {
      icon: BookOpen,
      titleEn: 'Bright Classrooms & Library',
      titleHi: 'उजली कक्षाएँ एवं पुस्तकालय',
      descEn: 'Airy natural-light rooms with low wooden shelves, illustrated Hindi & English storybooks, and soft woven reading rugs.',
      descHi: 'प्राकृतिक रोशनी से भरी कक्षाएँ, बच्चों की ऊँचाई की किताबों की अलमारियाँ और कहानियों का सुंदर संग्रह।',
      tone: 'bg-[#E0F2FE] text-[#0369A1]',
    },
    {
      icon: Palette,
      titleEn: 'Art, Craft & Activity Room',
      titleHi: 'कला, शिल्प एवं गतिविधि कक्ष',
      descEn: 'Thick non-toxic crayons, watercolors, clay molding, origami, and festival craft projects that spark imagination.',
      descHi: 'सुरक्षित रंग, क्ले, ओरिगामी और त्योहार से जुड़े शिल्प कार्य जो रचनात्मकता बढ़ाते हैं।',
      tone: 'bg-[#FEF3C7] text-[#B45309]',
    },
    {
      icon: Music,
      titleEn: 'Music, Dance & Kids Yoga',
      titleHi: 'संगीत, नृत्य एवं बाल योग',
      descEn: 'Joyful action rhymes, rhythmic dance periods, and gentle breathing & yoga poses that build balance and focus.',
      descHi: 'संगीत, नृत्य और बच्चों के सरल योग से शारीरिक संतुलन व एकाग्रता का विकास।',
      tone: 'bg-[#FFEDD5] text-[#C2410C]',
    },
    {
      icon: Camera,
      titleEn: 'Safe CCTV Campus',
      titleHi: 'CCTV सुरक्षित परिसर',
      descEn: 'Full camera monitoring across classrooms, hallways, and outdoor play zones with controlled pickup verification.',
      descHi: 'कक्षाओं, गलियारों और खेल मैदान में पूर्ण CCTV निगरानी और सुरक्षित गेट व्यवस्था।',
      tone: 'bg-[#DCFCE7] text-[#15803D]',
    },
    {
      icon: Droplets,
      titleEn: 'Hygiene & Clean RO Water',
      titleHi: 'स्वच्छता एवं RO पेयजल',
      descEn: 'Daily sanitization of desks and child-height washrooms, clean RO water, and guided handwash habits before snacks.',
      descHi: 'रोज़ाना स्वच्छता, बच्चों के अनुकूल वॉशरूम और साफ RO पीने का पानी।',
      tone: 'bg-[#E0F2FE] text-[#0369A1]',
    },
    {
      icon: Bus,
      titleEn: 'Safe School Transport',
      titleHi: 'सुरक्षित बस एवं वैन सेवा',
      descEn: 'Safe school transport covering nearby routes (exact route location: Unknown Location) with trained attendants.',
      descHi: 'प्रशिक्षित सहायक सहित सुरक्षित स्कूल बस सुविधा (रूट स्थान: अज्ञात स्थान)।',
      tone: 'bg-[#FEF3C7] text-[#B45309]',
    },
  ];

  const celebrations = [
    {
      icon: Trophy,
      titleEn: 'Annual Day & Sports Day',
      titleHi: 'वार्षिक उत्सव एवं खेल दिवस',
      descEn: 'Fun races, fancy dress, dance performances, and encouraging certificates where every single child shines on stage.',
      descHi: 'मज़ेदार दौड़, नृत्य और मंच कार्यक्रम जहाँ हर बच्चा आत्मविश्वास के साथ भाग लेता है।',
    },
    {
      icon: Sparkles,
      titleEn: 'Festivals (Holi, Diwali, Independence Day)',
      titleHi: 'त्योहार (होली, दिवाली, स्वतंत्रता दिवस)',
      descEn: 'Eco-friendly flower Holi, diya painting for Diwali, flag hoisting on 15th August & 26th January, and Janmashtami joy.',
      descHi: 'फूलों की होली, दिवाली दीया पेंटिंग, स्वतंत्रता दिवस और गणतंत्र दिवस का सांस्कृतिक उत्सव।',
    },
    {
      icon: Cake,
      titleEn: 'Birthday Celebrations',
      titleHi: 'जन्मदिन उत्सव',
      descEn: 'Warm classroom singing, wishing cards, and shared happy moments that make every child feel special.',
      descHi: 'कक्षा में सभी दोस्तों के साथ जन्मदिन के गीत, शुभकामना कार्ड और खुशियाँ।',
    },
    {
      icon: HeartPulse,
      titleEn: 'Health & First-Aid Care',
      titleHi: 'स्वास्थ्य एवं प्राथमिक उपचार',
      descEn: 'First-aid kit on campus, seasonal health tips for parents, and immediate phone contact in any minor need.',
      descHi: 'परिसर में फर्स्ट-एड व्यवस्था और किसी भी आवश्यकता पर तुरंत माता-पिता से संपर्क।',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#0369A1]">{t('Campus Life', 'कैंपस जीवन')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
          {t('Designed for curious hands & safe play', 'सुरक्षित खेल और जिज्ञासु मन के लिए बना कैंपस')}
        </h1>
        <p className="text-[#475569]">
          {t(
            'Explore our classrooms, outdoor garden play area, art & music corner, hygiene standards, safe transport, and joyful school celebrations.',
            'हमारी कक्षाएँ, बाहरी खेल मैदान, कला व संगीत कक्ष, स्वच्छता, सुरक्षित बस और रंगारंग उत्सवों को जानें।',
          )}
        </p>
      </div>

      {/* Visual Showcase Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-7">
        <div className="card-3d-static overflow-hidden">
          <SafeImage src={CLASS_IMG} alt="Classrooms and reading library" className="w-full h-64 object-cover" />
          <div className="p-6">
            <h2 className="font-display text-xl font-bold text-[#0F2942]">{t('Classrooms & Reading Corner', 'कक्षाएँ एवं लाइब्रेरी कोना')}</h2>
            <p className="text-sm text-[#526074] mt-1">{t('Sunlit Montessori spaces filled with wooden puzzles and storybooks.', 'रोशन और शांत कक्षाएँ जहाँ किताबें और खिलौने साथ-साथ हैं।')}</p>
          </div>
        </div>
        <div className="card-3d-static overflow-hidden">
          <SafeImage src={PLAY_IMG} alt="Safe outdoor garden play area" className="w-full h-64 object-cover" />
          <div className="p-6">
            <h2 className="font-display text-xl font-bold text-[#0F2942]">{t('Outdoor Garden Play Area', 'बाहरी खेल मैदान')}</h2>
            <p className="text-sm text-[#526074] mt-1">{t('Soft green turf, wooden slide, and shade trees for safe outdoor fun.', 'हरियाली से घिरा सुरक्षित झूला व खेल क्षेत्र।')}</p>
          </div>
        </div>
        <div className="card-3d-static overflow-hidden">
          <SafeImage src={ART_IMG} alt="Art, craft, crayons and music learning table" className="w-full h-64 object-cover" />
          <div className="p-6">
            <h2 className="font-display text-xl font-bold text-[#0F2942]">{t('Art, Craft & Music Corner', 'कला, शिल्प एवं संगीत')}</h2>
            <p className="text-sm text-[#526074] mt-1">{t('Hands-on painting, xylophone music, origami, and storytelling every week.', 'हर सप्ताह चित्रकला, संगीत और कहानी सत्र।')}</p>
          </div>
        </div>
        <div className="card-3d-static overflow-hidden">
          <SafeImage src={BUS_IMG} alt="Safe yellow school bus" className="w-full h-64 object-cover" />
          <div className="p-6">
            <h2 className="font-display text-xl font-bold text-[#0F2942]">{t('Safe School Transport', 'सुरक्षित बस सेवा')}</h2>
            <p className="text-sm text-[#526074] mt-1">{t('Doorstep-friendly pickup and drop-off with trained caring attendants.', 'प्रशिक्षित सहायक के साथ समयबद्ध पिकअप व ड्रॉप सुविधा।')}</p>
          </div>
        </div>
      </section>

      {/* Facilities Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.titleEn} className="card-3d p-6">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${f.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0F2942] mb-2">{t(f.titleEn, f.titleHi)}</h3>
              <p className="text-sm text-[#526074] leading-relaxed">{t(f.descEn, f.descHi)}</p>
            </div>
          );
        })}
      </section>

      {/* Celebrations */}
      <section className="bg-[#FEF3C7]/45 rounded-3xl p-8 sm:p-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-[#0F2942]">
              {t('Festivals & Happy Celebrations', 'त्योहार एवं खुशियों के पल')}
            </h2>
            <p className="text-sm text-[#526074] mt-1">{t('Every season brings a reason to smile together.', 'हर मौसम में कुछ नया सीखने और खुशियाँ बाँटने का अवसर।')}</p>
          </div>
          <Link to="/gallery" className="btn-3d-sky px-5 py-2.5 text-sm font-semibold whitespace-nowrap">
            {t('Open Photo Gallery', 'फोटो गैलरी देखें')}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {celebrations.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.titleEn} className="bg-white rounded-2xl p-6 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#FFEDD5] text-[#EA580C] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0F2942]">{t(c.titleEn, c.titleHi)}</h3>
                  <p className="text-sm text-[#526074] mt-1 leading-relaxed">{t(c.descEn, c.descHi)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
