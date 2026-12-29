import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';

type Step = 1 | 2 | 3 | 4;

export function ForgotPasswordPage() {
  const { t } = useLanguage();
  const { setAdminSession, setParentSession } = useSchool();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const initialRole = params.get('role') === 'parent' ? 'parent' : 'admin';
  const [accountType, setAccountType] = useState<'admin' | 'parent'>(initialRole);
  const [step, setStep] = useState<Step>(1);

  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [smsConfigured, setSmsConfigured] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [genericMsg, setGenericMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Timers: 45s resend cooldown & 5-minute OTP expiry
  const [resendSeconds, setResendSeconds] = useState(0);
  const [expirySeconds, setExpirySeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const id = window.setInterval(() => setResendSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [resendSeconds]);

  useEffect(() => {
    if (step !== 2 || expirySeconds <= 0) return;
    const id = window.setInterval(() => setExpirySeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [step, expirySeconds]);

  // Password rule checks & strength meter
  const rules = {
    length: newPassword.length >= 8,
    letter: /[A-Za-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[^A-Za-z0-9]/.test(newPassword),
  };
  const passedCount = Object.values(rules).filter(Boolean).length;
  const strengthLabel =
    passedCount <= 1 ? t('Weak', 'कमज़ोर') : passedCount === 2 ? t('Fair', 'सामान्य') : passedCount === 3 ? t('Good', 'अच्छा') : t('Strong', 'मज़बूत');
  const strengthColor =
    passedCount <= 1 ? 'bg-red-500' : passedCount === 2 ? 'bg-amber-500' : passedCount === 3 ? 'bg-[#0284C7]' : 'bg-[#16A34A]';

  const requestOtp = async (e?: FormEvent) => {
    e?.preventDefault();
    setError('');
    const digits = mobile.replace(/\D/g, '');
    if (digits.length !== 10) {
      setError(t('Please enter a valid 10-digit registered mobile number.', 'कृपया 10 अंकों का पंजीकृत मोबाइल नंबर लिखें।'));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: digits, accountType }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send OTP.');
        return;
      }
      setGenericMsg(data.message || 'If this number is registered, an OTP has been sent.');
      setSmsConfigured(Boolean(data.smsConfigured));
      setPreviewOtp(data.previewOtp || null);
      setResendSeconds(data.cooldownSeconds || 45);
      setExpirySeconds(300); // 5 minutes
      setStep(2);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[0-9]{6}$/.test(otp.trim())) {
      setError(t('Enter the 6-digit OTP sent to your mobile.', 'अपने मोबाइल पर आया 6 अंकों का OTP दर्ज करें।'));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: mobile.replace(/\D/g, ''), accountType, otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'OTP verification failed.');
        return;
      }
      setResetToken(data.resetToken);
      setStep(3);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const saveNewPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (passedCount < 4) {
      setError(t('Please meet all password strength rules.', 'कृपया पासवर्ड के सभी नियम पूरे करें।'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('New Password and Confirm Password do not match.', 'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetToken, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Password reset failed.');
        return;
      }
      // Clear local in-memory sessions so user logs in fresh
      if (accountType === 'admin') setAdminSession(null);
      else setParentSession(null);
      setStep(4);
      window.setTimeout(() => {
        navigate(accountType === 'admin' ? '/admin' : '/parent-portal');
      }, 4500);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 sm:py-16">
      <Link
        to={accountType === 'admin' ? '/admin' : '/parent-portal'}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0369A1] hover:underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        {accountType === 'admin' ? t('Back to Director / Staff Login', 'एडमिन लॉगिन पर वापस जाएँ') : t('Back to Parent Login', 'पेरेंट लॉगिन पर वापस जाएँ')}
      </Link>

      <div className="card-3d-static p-7 sm:p-9 space-y-6">
        <div className="flex items-center gap-3.5">
          {step === 4 ? (
            <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          ) : (
            <img
              src="/src/assets/images/school_logo_emblem_1797909136701.jpg"
              alt="Aurevian Crestwood Academy Logo"
              className="w-14 h-14 rounded-full object-cover shadow-sm border border-sky-100 shrink-0"
            />
          )}
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#0F2942]">
              {step === 3
                ? t('Create New Password', 'नया पासवर्ड बनाएँ')
                : step === 4
                  ? t('Password Changed!', 'पासवर्ड बदल गया!')
                  : t('Forgot Password', 'पासवर्ड भूल गए')}
            </h1>
            <p className="text-xs text-[#526074] tabular-nums inline-flex items-center gap-1 mt-0.5">
              {step !== 4 && <KeyRound className="w-3 h-3" />}
              {t(`Step ${step} of 4 · Secure OTP Recovery`, `चरण ${step} / 4 · सुरक्षित OTP रिकवरी`)}
            </p>
          </div>
        </div>

        {/* Account Type Switch (only on Step 1) */}
        {step === 1 && (
          <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setAccountType('admin')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                accountType === 'admin' ? 'bg-white text-[#0369A1] shadow-sm' : 'text-[#526074]'
              }`}
            >
              {t('Director / Staff Account', 'निदेशक / स्टाफ खाता')}
            </button>
            <button
              type="button"
              onClick={() => setAccountType('parent')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                accountType === 'parent' ? 'bg-white text-[#0369A1] shadow-sm' : 'text-[#526074]'
              }`}
            >
              {t('Parent Portal Account', 'पेरेंट पोर्टल खाता')}
            </button>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
        )}

        {/* STEP 1: Registered Mobile Number */}
        {step === 1 && (
          <form onSubmit={requestOtp} className="space-y-4">
            <p className="text-sm text-[#475569]">
              {accountType === 'admin'
                ? t(
                    'Enter your registered primary or backup admin mobile number. We will send a one-time 6-digit OTP.',
                    'अपना पंजीकृत प्राथमिक या बैकअप मोबाइल नंबर दर्ज करें। आपको 6 अंकों का एक-बारगी OTP भेजा जाएगा।',
                  )
                : t(
                    'Enter the mobile number registered with your child’s school profile.',
                    'अपने बच्चे के स्कूल खाते से जुड़ा मोबाइल नंबर दर्ज करें।',
                  )}
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                {t('Registered Mobile Number', 'पंजीकृत मोबाइल नंबर')}
              </label>
              <input
                type="tel"
                required
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
            <button type="submit" disabled={busy} className="w-full btn-3d-sky py-3.5 text-sm font-bold disabled:opacity-60">
              {busy ? t('Sending OTP...', 'OTP भेजा जा रहा है...') : t('Send 6-Digit OTP', '6 अंकों का OTP भेजें')}
            </button>
            <p className="text-[11px] text-[#526074] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
              {t('Rate-limited to protect accounts from guessing.', 'सुरक्षा के लिए प्रति घंटे OTP सीमा लागू है।')}
            </p>
          </form>
        )}

        {/* STEP 2: Verify 6-Digit OTP */}
        {step === 2 && (
          <form onSubmit={verifyOtp} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#E0F2FE]/60 text-[#0F2942] text-xs leading-relaxed">
              {genericMsg}
            </div>

            {!smsConfigured && previewOtp && (
              <div className="p-3.5 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs space-y-1">
                <p className="font-semibold">Preview Mode (Twilio/MSG91 keys not configured yet):</p>
                <p>Use verification code: <strong className="font-mono text-sm tracking-widest">{previewOtp}</strong></p>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#334155]">{t('Enter 6-Digit OTP', '6 अंकों का OTP दर्ज करें')}</label>
                <span className="text-xs text-[#526074] tabular-nums">
                  {t('Expires in', 'समय शेष')}: {formatTimer(expirySeconds)}
                </span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-center text-2xl font-bold tracking-[0.5em] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <button type="submit" disabled={busy || expirySeconds === 0} className="w-full btn-3d-sky py-3.5 text-sm font-bold disabled:opacity-60">
              {busy ? t('Verifying...', 'जाँच हो रही है...') : t('Verify OTP', 'OTP सत्यापित करें')}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button type="button" onClick={() => setStep(1)} className="text-[#526074] hover:underline">
                {t('Change number', 'नंबर बदलें')}
              </button>
              <button
                type="button"
                disabled={resendSeconds > 0 || busy}
                onClick={() => requestOtp()}
                className="font-semibold text-[#0369A1] hover:underline disabled:text-slate-400 disabled:no-underline tabular-nums"
              >
                {resendSeconds > 0
                  ? t(`Resend OTP in ${resendSeconds}s`, `${resendSeconds}s में पुनः भेजें`)
                  : t('Resend OTP', 'OTP पुनः भेजें')}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Create New Password + Strength Meter */}
        {step === 3 && (
          <form onSubmit={saveNewPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('New Password', 'नया पासवर्ड')}</label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {newPassword && (
                <div className="mt-2 space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className={`h-full transition-all duration-200 ${strengthColor}`} style={{ width: `${passedCount * 25}%` }} />
                  </div>
                  <p className="text-[11px] font-semibold text-[#475569]">{t('Strength:', 'मज़बूती:')} {strengthLabel}</p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Confirm Password', 'पासवर्ड की पुष्टि करें')}</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <ul className="text-xs space-y-1 text-[#526074] bg-slate-50 rounded-xl p-3.5">
              <li className={rules.length ? 'text-[#15803D] font-semibold' : ''}>• {t('At least 8 characters', 'कम से कम 8 अक्षर')}</li>
              <li className={rules.letter ? 'text-[#15803D] font-semibold' : ''}>• {t('At least one letter (A–Z / a–z)', 'कम से कम एक अक्षर (A–Z)')}</li>
              <li className={rules.number ? 'text-[#15803D] font-semibold' : ''}>• {t('At least one number (0–9)', 'कम से कम एक अंक (0–9)')}</li>
              <li className={rules.special ? 'text-[#15803D] font-semibold' : ''}>• {t('At least one special character (!@#$...)', 'कम से कम एक विशेष चिन्ह (!@#$...)')}</li>
            </ul>

            <button type="submit" disabled={busy || passedCount < 4} className="w-full btn-3d-sun py-3.5 text-sm font-bold disabled:opacity-60">
              {busy ? t('Saving...', 'सहेजा जा रहा है...') : t('Save New Password', 'नया पासवर्ड सहेजें')}
            </button>
          </form>
        )}

        {/* STEP 4: Success + Auto Redirect */}
        {step === 4 && (
          <div className="space-y-4 text-sm text-[#334155]">
            <div className="p-4 rounded-2xl bg-[#DCFCE7] text-[#14532D] font-semibold">
              {t('Password changed successfully', 'पासवर्ड सफलतापूर्वक बदल गया')}
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              {t(
                "All previous sessions have been signed out for security. A confirmation alert has been sent: \"Your password was changed. If this wasn't you, contact support.\"",
                'सुरक्षा के लिए सभी पुराने लॉगिन सत्र बंद कर दिए गए हैं। पुष्टि सूचना भेजी गई है: "आपका पासवर्ड बदल दिया गया है।"',
              )}
            </p>
            <p className="text-xs text-[#526074]">{t('Redirecting to the login page...', 'लॉगिन पेज पर भेजा जा रहा है...')}</p>
            <Link to={accountType === 'admin' ? '/admin' : '/parent-portal'} className="block text-center btn-3d-sky py-3 text-sm font-bold">
              {t('Sign In Now', 'अभी लॉगिन करें')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
