import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { SCHOOL_INFO } from '../lib/pdf';

export function ContactPage() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<'Enquiry' | 'School Visit'>('Enquiry');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [childAge, setChildAge] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00 AM');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setDone(false);
    const digits = phone.replace(/\D/g, '');
    if (!name.trim() || digits.length !== 10 || !message.trim()) {
      setError(t('Please enter your name, a valid 10-digit mobile number, and message.', 'कृपया नाम, सही 10 अंकों का मोबाइल नंबर और संदेश लिखें।'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: digits,
          email,
          type: tab,
          childAge,
          preferredDate: tab === 'School Visit' ? preferredDate : '',
          preferredTime: tab === 'School Visit' ? preferredTime : '',
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit right now.');
        return;
      }
      setDone(true);
      setName('');
      setPhone('');
      setEmail('');
      setChildAge('');
      setPreferredDate('');
      setMessage('');
    } catch {
      setError('Network error. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#0369A1]">{t('Contact Us', 'संपर्क करें')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
          {t('Say hello or book a campus visit', 'संपर्क करें या स्कूल विजिट बुक करें')}
        </h1>
        <p className="text-[#475569]">
          {t(
            'We are happy to show you around our classrooms, play area, and answer admission questions warmly.',
            'हम आपको कक्षाएँ, खेल मैदान दिखाने और प्रवेश से जुड़े सभी सवालों के जवाब देने के लिए हमेशा तत्पर हैं।',
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Card */}
        <div className="lg:col-span-7 card-3d-static p-7 sm:p-9 space-y-6">
          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
            {(['Enquiry', 'School Visit'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setTab(mode);
                  setDone(false);
                  setError('');
                }}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  tab === mode ? 'bg-white text-[#0369A1] shadow-sm' : 'text-[#526074] hover:text-[#0F2942]'
                }`}
              >
                {mode === 'Enquiry' ? t('Send Enquiry', 'पूछताछ भेजें') : t('Book a School Visit', 'स्कूल विजिट बुक करें')}
              </button>
            ))}
          </div>

          {done && (
            <div className="p-4 rounded-2xl bg-[#DCFCE7] text-[#14532D] text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]" />
              <div>
                <p className="font-semibold">
                  {tab === 'School Visit'
                    ? t('Visit request received! Our office will call to confirm your slot.', 'विजिट अनुरोध प्राप्त हो गया है! समय पुष्टि के लिए हम कॉल करेंगे।')
                    : t('Thank you! Your enquiry has been sent to our school office.', 'धन्यवाद! आपकी पूछताछ स्कूल ऑफिस तक पहुँच गई है।')}
                </p>
                <p className="text-xs mt-1">{t('A notification has also been logged for WhatsApp & email follow-up.', 'व्हाट्सएप एवं ईमेल सूचना भी भेज दी गई है।')}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  {t('Parent Name *', 'अभिभावक का नाम *')}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  placeholder={t('Your full name', 'आपका पूरा नाम')}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  {t('Mobile Number *', 'मोबाइल नंबर *')}
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  placeholder="98XXXXXXXX"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  {t('Email (optional)', 'ईमेल (वैकल्पिक)')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  placeholder="parent@example.com"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  {t('Child’s Age (optional)', 'बच्चे की आयु (वैकल्पिक)')}
                </label>
                <input
                  type="text"
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  placeholder={t('e.g. 3.5 years', 'जैसे 3.5 वर्ष')}
                />
              </div>
            </div>

            {tab === 'School Visit' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                    {t('Preferred Visit Date', 'पसंदीदा तारीख')}
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                    {t('Preferred Time', 'पसंदीदा समय')}
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    <option value="9:00 AM">9:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="12:00 PM">12:00 PM</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                {t('Message / Question *', 'संदेश / प्रश्न *')}
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                placeholder={
                  tab === 'School Visit'
                    ? t('Tell us which class you would like to visit...', 'बताएं आप किस कक्षा को देखना चाहते हैं...')
                    : t('Ask about admission, fees, bus routes, or timings...', 'प्रवेश, फीस, बस या समय के बारे में पूछें...')
                }
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-3d-sky px-7 py-3 text-sm font-semibold disabled:opacity-60">
              {submitting
                ? t('Submitting...', 'भेजा जा रहा है...')
                : tab === 'School Visit'
                  ? t('Confirm Visit Request', 'विजिट अनुरोध भेजें')
                  : t('Send Enquiry', 'पूछताछ भेजें')}
            </button>
          </form>
        </div>

        {/* Contact Details + Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-3d-static p-7 space-y-5 bg-[#E0F2FE]/45">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#EA580C] mt-0.5 shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F2942]">{t('School Address', 'स्कूल का पता')}</h2>
                <p className="text-sm text-[#334155] mt-0.5">{SCHOOL_INFO.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#0284C7] mt-0.5 shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F2942]">{t('Phone & Email', 'फ़ोन एवं ईमेल')}</h2>
                <p className="text-base font-bold text-[#0369A1] tabular-nums">{SCHOOL_INFO.phoneDisplay}</p>
                <p className="text-sm text-[#334155] mt-0.5">{t('Email', 'ईमेल')}: {SCHOOL_INFO.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#16A34A] mt-0.5 shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F2942]">{t('School Hours', 'स्कूल का समय')}</h2>
                <p className="text-sm text-[#334155] mt-0.5">{t(SCHOOL_INFO.hoursEn, SCHOOL_INFO.hoursHi)}</p>
                <p className="text-xs text-[#526074] mt-0.5">{t('Visits welcome: 9:00 AM – 12:30 PM', 'विजिट समय: सुबह 9:00 – दोपहर 12:30')}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#16A34A]/65 text-white text-sm font-semibold cursor-default">
                <MessageCircle className="w-4 h-4" />
                WhatsApp: {SCHOOL_INFO.phoneDisplay}
              </span>
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-[#0F2942] text-sm font-semibold cursor-default">
                <Phone className="w-4 h-4" />
                {t('Phone', 'फ़ोन')}: {SCHOOL_INFO.phoneDisplay}
              </span>
            </div>

            <div className="pt-2 border-t border-sky-200/70">
              <a
                href={SCHOOL_INFO.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0077B6] hover:bg-[#005F94] active:bg-[#004E7A] text-white text-sm font-semibold shadow-[0_6px_18px_rgba(0,119,182,0.28)] hover:shadow-[0_10px_24px_rgba(0,95,148,0.38)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077B6]"
              >
                <span>{t('Visit Portfolio Website', 'पोर्टफोलियो वेबसाइट देखें')}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>

          <div className="card-3d-static overflow-hidden h-[280px]">
            <iframe
              title="Aurevian Crestwood Academy Unknown Location Map"
              src="https://maps.google.com/maps?q=0,0&t=&z=2&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
