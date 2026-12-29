import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, FileCheck2, Upload } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';
import { downloadProspectusPdf } from '../lib/pdf';
import { SCHOOL_CLASSES, type SchoolClass } from '../types/school';

export function AdmissionPage() {
  const { t } = useLanguage();
  const { catalog } = useSchool();
  const [params] = useSearchParams();
  const reqClass = params.get('class') || '';
  const initialClass = ((SCHOOL_CLASSES as readonly string[]).includes(reqClass) ? reqClass : 'Nursery') as SchoolClass;

  const [childName, setChildName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Boy' | 'Girl' | 'Other'>('Boy');
  const [classApplied, setClassApplied] = useState<SchoolClass>(initialClass);
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [previousSchool, setPreviousSchool] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoError, setPhotoError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ applicationNo: string; status: string } | null>(null);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError(t('Please upload a JPG or PNG image file.', 'कृपया JPG या PNG इमेज चुनें।'));
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setPhotoError(t('Image must be smaller than 3 MB.', 'फोटो 3 MB से छोटी होनी चाहिए।'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize cleanly on canvas so uploads stay lightweight and fast
        const max = 280;
        const scale = Math.min(max / img.width, max / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPhotoPreview(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanPhone = phone.replace(/\D/g, '');
    if (!childName.trim() || !dob || !fatherName.trim() || cleanPhone.length !== 10 || !address.trim()) {
      setError(t('Please fill all required fields with a valid 10-digit mobile number.', 'कृपया सभी आवश्यक जानकारी और सही 10 अंकों का मोबाइल नंबर भरें।'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName,
          dob,
          gender,
          classApplied,
          fatherName,
          motherName,
          phone: cleanPhone,
          email,
          address,
          previousSchool,
          photoPreview,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit application.');
        return;
      }
      setResult({ applicationNo: data.applicationNo, status: data.status });
    } catch {
      setError('Network error. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { num: '01', en: 'Apply Online', hi: 'ऑनलाइन आवेदन', descEn: 'Submit the simple form below and receive your Application Number.', descHi: 'नीचे दिया गया फॉर्म भरें और एप्लीकेशन नंबर प्राप्त करें।' },
    { num: '02', en: 'Campus Visit', hi: 'स्कूल विजिट', descEn: 'Bring your child to meet our teachers and explore classrooms.', descHi: 'बच्चे के साथ आकर कक्षाएँ और शिक्षकों से मिलें।' },
    { num: '03', en: 'Document Check', hi: 'दस्तावेज़ सत्यापन', descEn: 'Verify birth certificate, photos, and parent ID at the office.', descHi: 'ऑफिस में जन्म प्रमाण पत्र, फोटो व आईडी जांचें।' },
    { num: '04', en: 'Confirm Seat', hi: 'सीट कन्फर्म करें', descEn: 'Receive Director approval and pay admission fee online.', descHi: 'मंजूरी के बाद ऑनलाइन एडमिशन फीस जमा करें।' },
  ];

  const documents = [
    t('Child’s Birth Certificate (copy)', 'बच्चे का जन्म प्रमाण पत्र (कॉपी)'),
    t('Child’s Aadhaar Card (if available)', 'बच्चे का आधार कार्ड (यदि उपलब्ध हो)'),
    t('4 recent passport-size photographs of child', 'बच्चे की 4 हालिया पासपोर्ट साइज फोटो'),
    t('Parents’ Aadhaar Card & address proof', 'माता-पिता का आधार कार्ड व पता प्रमाण'),
    t('Immunization / vaccination record copy', 'टीकाकरण कार्ड की कॉपी'),
    t('Transfer Certificate (TC) & last report card (Classes 1–10)', 'TC व पिछले स्कूल की अंकतालिका (कक्षा 1–10 हेतु)'),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold text-[#0369A1]">{t('Admissions Open · 2026–27 (PG – Class 10)', 'प्रवेश प्रारंभ · 2026–27 (PG – कक्षा 10)')}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
            {t('Simple, warm admission process', 'सरल और पारदर्शी प्रवेश प्रक्रिया')}
          </h1>
          <p className="text-[#475569]">
            {t('Enroll for Playgroup (PG) to Class 10 and track your application status inside the Parent Portal.', 'प्लेग्रुप (PG) से कक्षा 10 तक आवेदन करें और पेरेंट पोर्टल में स्थिति देखें।')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadProspectusPdf(catalog.fees)}
          className="btn-3d-cream px-5 py-3 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap self-start"
        >
          <Download className="w-4 h-4 text-[#0284C7]" />
          {t('Download PDF Prospectus', 'प्रॉस्पेक्टस PDF डाउनलोड करें')}
        </button>
      </div>

      {/* 4 Steps */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((s) => (
          <div key={s.num} className="card-3d-static p-6">
            <p className="font-display text-2xl font-extrabold text-[#F59E0B] tabular-nums mb-2">{s.num}.</p>
            <h2 className="font-display text-lg font-bold text-[#0F2942] mb-1.5">{t(s.en, s.hi)}</h2>
            <p className="text-xs sm:text-sm text-[#526074] leading-relaxed">{t(s.descEn, s.descHi)}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Online Admission Form */}
        <div className="lg:col-span-8 card-3d-static p-7 sm:p-9">
          {result ? (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#16A34A] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="font-display text-3xl font-extrabold text-[#0F2942]">
                {t('Application Submitted!', 'आवेदन सफलतापूर्वक जमा हो गया!')}
              </h2>
              <div className="inline-block px-6 py-4 rounded-2xl bg-[#E0F2FE] text-[#0369A1]">
                <p className="text-xs font-medium">{t('Application Number', 'एप्लीकेशन नंबर')}</p>
                <p className="font-display text-3xl font-extrabold tabular-nums mt-0.5">{result.applicationNo}</p>
              </div>
              <p className="text-sm text-[#475569] max-w-md mx-auto">
                {t(
                  `Current Status: ${result.status}. You can track approval anytime in the Parent Portal using mobile number ${phone}.`,
                  `वर्तमान स्थिति: ${result.status}। आप अपने मोबाइल नंबर ${phone} से पेरेंट पोर्टल में स्थिति देख सकते हैं।`,
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link to="/parent-portal" className="btn-3d-sky px-6 py-3 text-sm font-semibold">
                  {t('Track in Parent Portal', 'पेरेंट पोर्टल में देखें')}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setChildName('');
                    setDob('');
                    setPhotoPreview('');
                  }}
                  className="btn-3d-cream px-5 py-3 text-sm font-semibold"
                >
                  {t('Submit Another Application', 'नया आवेदन भरें')}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0F2942]">
                  {t('Online Admission Form', 'ऑनलाइन एडमिशन फॉर्म')}
                </h2>
                <p className="text-xs text-[#526074] mt-1">{t('All fields marked * are required.', '* वाले सभी बॉक्स भरना आवश्यक है।')}</p>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Child’s Full Name *', 'बच्चे का पूरा नाम *')}</label>
                  <input
                    required
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    placeholder={t('e.g. Aarav Kumar', 'जैसे आरव कुमार')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Date of Birth *', 'जन्म तिथि *')}</label>
                  <input
                    required
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Gender *', 'लिंग *')}</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Boy' | 'Girl' | 'Other')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    <option value="Boy">{t('Boy', 'बालक')}</option>
                    <option value="Girl">{t('Girl', 'बालिका')}</option>
                    <option value="Other">{t('Other', 'अन्य')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Class Applied For *', 'कक्षा चुनें *')}</label>
                  <select
                    value={classApplied}
                    onChange={(e) => setClassApplied(e.target.value as SchoolClass)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    {SCHOOL_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Father’s Name *', 'पिता का नाम *')}</label>
                  <input
                    required
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Mother’s Name', 'माता का नाम')}</label>
                  <input
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Mobile Number (for OTP & Updates) *', 'मोबाइल नंबर (OTP व अपडेट हेतु) *')}</label>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    placeholder="98XXXXXXXX"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Email Address', 'ईमेल पता')}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    placeholder="parent@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Residential Address *', 'पूरा पता *')}</label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  placeholder={t('Full address (Unknown Location)', 'पूरा पता (अज्ञात स्थान)')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Previous School (if any)', 'पिछला स्कूल (यदि कोई हो)')}</label>
                  <input
                    value={previousSchool}
                    onChange={(e) => setPreviousSchool(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Child’s Photo (optional)', 'बच्चे की फोटो (वैकल्पिक)')}</label>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#0284C7] text-xs font-semibold text-[#0369A1] hover:bg-[#E0F2FE]/50 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {t('Choose Photo', 'फोटो चुनें')}
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                    </label>
                    {photoPreview && (
                      <img src={photoPreview} alt="Child preview" className="w-11 h-11 rounded-xl object-cover border border-slate-200" />
                    )}
                  </div>
                  {photoError && <p className="text-xs text-red-600 mt-1">{photoError}</p>}
                </div>
              </div>

              <div className="pt-3">
                <button type="submit" disabled={submitting} className="btn-3d-sun px-8 py-3.5 text-sm sm:text-base font-bold disabled:opacity-60">
                  {submitting ? t('Submitting Application...', 'आवेदन भेजा जा रहा है...') : t('Submit Admission Application', 'आवेदन जमा करें')}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Side Column: Eligibility & Documents */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card-3d-static p-6 bg-[#E0F2FE]/45">
            <h2 className="font-display text-xl font-bold text-[#0F2942] mb-4">
              {t('Age Eligibility', 'आयु पात्रता')}
            </h2>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-sky-200/70">
                <tr><td className="py-2.5 font-semibold">PG – UKG</td><td className="py-2.5 text-right tabular-nums">2 – 6 {t('yrs', 'वर्ष')}</td></tr>
                <tr><td className="py-2.5 font-semibold">Class 1 – 5</td><td className="py-2.5 text-right tabular-nums">6 – 11 {t('yrs', 'वर्ष')}</td></tr>
                <tr><td className="py-2.5 font-semibold">Class 6 – 8</td><td className="py-2.5 text-right tabular-nums">11 – 14 {t('yrs', 'वर्ष')}</td></tr>
                <tr><td className="py-2.5 font-semibold">Class 9 – 10</td><td className="py-2.5 text-right tabular-nums">14 – 16 {t('yrs', 'वर्ष')}</td></tr>
              </tbody>
            </table>
          </div>

          <div className="card-3d-static p-6">
            <h2 className="font-display text-xl font-bold text-[#0F2942] mb-4 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#16A34A]" />
              {t('Documents Required', 'आवश्यक दस्तावेज़')}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#475569]">
              {documents.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5">
                  <span className="text-[#16A34A] font-bold">•</span>
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
