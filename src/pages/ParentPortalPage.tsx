import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Calendar,
  Download,
  Image as ImageIcon,
  LogOut,
  MessageSquare,
  Send,
  User,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';
import { downloadFeeReceiptPdf } from '../lib/pdf';
import type {
  AdmissionRecord,
  EventItem,
  GalleryPhoto,
  HomeworkItem,
  MessageItem,
  NoticeItem,
  PaymentRecord,
  StudentRecord,
} from '../types/school';

interface ParentDashboardData {
  parent: { name: string; mobile: string };
  children: StudentRecord[];
  admissions: AdmissionRecord[];
  payments: PaymentRecord[];
  notices: NoticeItem[];
  homework: HomeworkItem[];
  events: EventItem[];
  gallery: GalleryPhoto[];
  messages: MessageItem[];
  attendance: Array<{
    studentId: string;
    studentName: string;
    totalDays: number;
    presentDays: number;
    history: Array<{ date: string; status: string }>;
  }>;
}

type Tab = 'profile' | 'attendance' | 'fees' | 'homework' | 'notices' | 'gallery' | 'messages';

export function ParentPortalPage() {
  const { t } = useLanguage();
  const { parentSession, setParentSession } = useSchool();

  const [loginMode, setLoginMode] = useState<'otp' | 'password'>('otp');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState<Tab>('profile');
  const [data, setData] = useState<ParentDashboardData | null>(null);
  const [msgText, setMsgText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const loadDashboard = useCallback(async (token: string) => {
    const res = await fetch('/api/parent/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      setParentSession(null);
      setData(null);
      return;
    }
    if (res.ok) {
      setData((await res.json()) as ParentDashboardData);
    }
  }, [setParentSession]);

  useEffect(() => {
    if (parentSession?.token) {
      void loadDashboard(parentSession.token);
    }
  }, [parentSession, loadDashboard]);

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/parent/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not send OTP.');
        return;
      }
      setOtpSent(true);
      setPreviewOtp(json.previewOtp || null);
    } catch {
      setError('Network error.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/parent/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'OTP failed.');
        return;
      }
      setParentSession({
        token: json.token,
        role: 'Parent',
        name: json.user.name,
        mobile: json.user.mobile,
      });
    } catch {
      setError('Network error.');
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/parent/login-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Sign-in failed.');
        return;
      }
      setParentSession({
        token: json.token,
        role: 'Parent',
        name: json.user.name,
        mobile: json.user.mobile,
      });
    } catch {
      setError('Network error.');
    } finally {
      setBusy(false);
    }
  };

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!parentSession || !msgText.trim()) return;
    setSendingMsg(true);
    try {
      const res = await fetch('/api/parent/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${parentSession.token}`,
        },
        body: JSON.stringify({
          studentId: data?.children[0]?.id,
          text: msgText,
        }),
      });
      if (res.ok) {
        setMsgText('');
        await loadDashboard(parentSession.token);
      }
    } finally {
      setSendingMsg(false);
    }
  };

  // ---- Login Screen ----
  if (!parentSession) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="card-3d-static p-7 sm:p-9 space-y-6">
          <div className="flex items-center gap-3.5">
            <img
              src="/src/assets/images/school_logo_emblem_1797909136701.jpg"
              alt="Aurevian Crestwood Academy Logo"
              className="w-14 h-14 rounded-full object-cover shadow-sm border border-sky-100 shrink-0"
            />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#0369A1]">{t('Parent Portal', 'पेरेंट पोर्टल')}</p>
              <h1 className="font-display text-3xl font-extrabold text-[#0F2942]">
                {t('Parent Sign In', 'अभिभावक लॉगिन')}
              </h1>
            </div>
          </div>
          <p className="text-xs text-[#526074]">
            {t('View attendance, receipts, homework, notices, admission status, and class photos.', 'उपस्थिति, फीस रसीद, होमवर्क, नोटिस और कक्षा की फोटो देखें।')}
          </p>

          <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setLoginMode('otp');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg ${loginMode === 'otp' ? 'bg-white text-[#0369A1] shadow-sm' : 'text-[#526074]'}`}
            >
              {t('Mobile + OTP', 'मोबाइल + OTP')}
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('password');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg ${loginMode === 'password' ? 'bg-white text-[#0369A1] shadow-sm' : 'text-[#526074]'}`}
            >
              {t('Mobile + Password', 'मोबाइल + पासवर्ड')}
            </button>
          </div>

          {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}

          {loginMode === 'otp' ? (
            otpSent ? (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                {previewOtp && (
                  <div className="p-3 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs">
                    Preview Mode OTP: <strong className="font-mono tracking-widest">{previewOtp}</strong>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Enter 6-Digit OTP', '6 अंकों का OTP')}</label>
                  <input
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-center text-xl font-bold tracking-[0.4em] tabular-nums"
                  />
                </div>
                <button type="submit" disabled={busy} className="w-full btn-3d-sky py-3 text-sm font-bold">
                  {busy ? t('Verifying...', 'जाँच हो रही है...') : t('Verify & Open Portal', 'सत्यापित कर प्रवेश करें')}
                </button>
                <button type="button" onClick={() => setOtpSent(false)} className="w-full text-xs text-[#526074] hover:underline">
                  {t('Change mobile number', 'मोबाइल नंबर बदलें')}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Registered Mobile Number', 'पंजीकृत मोबाइल नंबर')}</label>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="e.g. 7992367489"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <button type="submit" disabled={busy} className="w-full btn-3d-sky py-3 text-sm font-bold">
                  {busy ? t('Sending OTP...', 'भेजा जा रहा है...') : t('Send Login OTP', 'लॉगिन OTP भेजें')}
                </button>
                <p className="text-[11px] text-[#526074] text-center">
                  {t('Registered parent mobile: 7992367489', 'पंजीकृत अभिभावक मोबाइल नंबर: 7992367489')}
                </p>
              </form>
            )
          ) : (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Registered Mobile Number', 'पंजीकृत मोबाइल नंबर')}</label>
                <input
                  required
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="e.g. 7992367489"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Password', 'पासवर्ड')}</label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button type="submit" disabled={busy} className="w-full btn-3d-sky py-3 text-sm font-bold">
                {busy ? t('Signing in...', 'लॉगिन हो रहा है...') : t('Sign In', 'लॉगिन करें')}
              </button>
              <div className="text-center">
                <Link to="/forgot-password?role=parent" className="text-xs font-semibold text-[#0369A1] hover:underline">
                  {t('Forgot Password? Set / Reset via OTP', 'पासवर्ड भूल गए? OTP से रीसेट करें')}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ---- Authenticated Dashboard ----
  const tabs: Array<{ id: Tab; label: string; icon: typeof User }> = [
    { id: 'profile', label: t('Profile', 'प्रोफ़ाइल'), icon: User },
    { id: 'attendance', label: t('Attendance', 'उपस्थिति'), icon: Calendar },
    { id: 'fees', label: t('Fees & Receipts', 'फीस रसीद'), icon: Download },
    { id: 'homework', label: t('Homework', 'होमवर्क'), icon: BookOpen },
    { id: 'notices', label: t('Notices & Events', 'नोटिस'), icon: Bell },
    { id: 'gallery', label: t('Class Photos', 'फोटो'), icon: ImageIcon },
    { id: 'messages', label: t('Messages', 'संदेश'), icon: MessageSquare },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0369A1]">{t('Parent Portal', 'पेरेंट पोर्टल')}</p>
          <h1 className="font-display text-3xl font-extrabold text-[#0F2942]">
            {t(`Namaste, ${parentSession.name}`, `नमस्ते, ${parentSession.name}`)}
          </h1>
          <p className="text-xs text-[#526074] tabular-nums">{parentSession.mobile}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setParentSession(null);
            setData(null);
          }}
          className="btn-3d-cream px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          {t('Sign Out', 'लॉग आउट')}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                tab === item.id ? 'bg-[#0284C7] text-white shadow-sm' : 'bg-white border border-slate-200 text-[#475569] hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {!data ? (
        <div className="card-3d-static p-10 text-center text-sm text-[#526074]">{t('Loading your child’s dashboard...', 'डैशबोर्ड लोड हो रहा है...')}</div>
      ) : (
        <>
          {tab === 'profile' && (
            <div className="space-y-6">
              {data.children.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {data.children.map((child) => (
                    <div key={child.id} className="card-3d-static p-7 space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center font-display text-2xl font-extrabold">
                          {child.name.slice(0, 1)}
                        </div>
                        <div>
                          <h2 className="font-display text-2xl font-bold text-[#0F2942]">{child.name}</h2>
                          <p className="text-xs text-[#526074] tabular-nums">{child.className} · Roll {child.rollNo} · {child.admissionNo}</p>
                        </div>
                      </div>
                      <dl className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-slate-100">
                        <div><dt className="text-[#526074]">DOB</dt><dd className="font-semibold text-[#0F2942] tabular-nums">{child.dob}</dd></div>
                        <div><dt className="text-[#526074]">Blood Group</dt><dd className="font-semibold text-[#0F2942]">{child.bloodGroup}</dd></div>
                        <div className="col-span-2"><dt className="text-[#526074]">Transport Route</dt><dd className="font-semibold text-[#0F2942]">{child.transportRoute}</dd></div>
                      </dl>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card-3d-static p-7 text-sm text-[#526074]">
                  {t('No enrolled student linked yet. Track your admission status below.', 'अभी कोई नामांकित छात्र लिंक नहीं है। नीचे आवेदन की स्थिति देखें।')}
                </div>
              )}

              {data.admissions.length > 0 && (
                <div className="card-3d-static p-7 space-y-3">
                  <h2 className="font-display text-xl font-bold text-[#0F2942]">{t('Admission Applications', 'एडमिशन आवेदन स्थिति')}</h2>
                  <div className="divide-y divide-slate-100">
                    {data.admissions.map((adm) => (
                      <div key={adm.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                        <div>
                          <p className="font-semibold text-[#0F2942]">{adm.childName} ({adm.classApplied})</p>
                          <p className="text-xs text-[#526074] tabular-nums">{adm.applicationNo}</p>
                        </div>
                        <span className="text-xs font-bold text-[#0369A1]">{adm.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'attendance' && (
            <div className="space-y-6">
              {data.attendance.length === 0 ? (
                <div className="card-3d-static p-8 text-sm text-[#526074]">{t('No attendance entries recorded yet.', 'अभी कोई उपस्थिति दर्ज नहीं है।')}</div>
              ) : (
                data.attendance.map((att) => (
                  <div key={att.studentId} className="card-3d-static p-7 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-display text-xl font-bold text-[#0F2942]">{att.studentName}</h2>
                      <p className="text-sm font-semibold text-[#15803D] tabular-nums">
                        {att.presentDays} / {att.totalDays} {t('Days Present', 'दिन उपस्थित')}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {att.history.map((day) => (
                        <div key={day.date} className={`p-3 rounded-xl text-center text-xs ${day.status === 'Present' ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FFEDD5] text-[#9A3412]'}`}>
                          <p className="font-semibold tabular-nums">{day.date}</p>
                          <p className="mt-0.5">{day.status}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'fees' && (
            <div className="space-y-6">
              {data.children.some((c) => c.feeDueAmount > 0) && (
                <div className="card-3d-static p-6 bg-[#FEF3C7]/65 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-sm">
                    <p className="font-bold text-[#92400E]">{t('Upcoming Fee Due', 'आगामी देय शुल्क')}</p>
                    <p className="tabular-nums text-[#1E293B]">
                      ₹{data.children.reduce((acc, c) => acc + c.feeDueAmount, 0).toLocaleString('en-IN')} · Due {data.children[0]?.feeDueDate}
                    </p>
                  </div>
                  <Link to="/fees" className="btn-3d-sky px-5 py-2.5 text-sm font-semibold">
                    {t('Pay Fees Online', 'ऑनलाइन फीस जमा करें')}
                  </Link>
                </div>
              )}

              <div className="card-3d-static p-6 sm:p-8 overflow-x-auto">
                <h2 className="font-display text-xl font-bold text-[#0F2942] mb-4">{t('Payment History & Receipts', 'भुगतान इतिहास एवं रसीदें')}</h2>
                {data.payments.length === 0 ? (
                  <p className="text-sm text-[#526074]">{t('No payment receipts found yet.', 'अभी कोई भुगतान रसीद नहीं है।')}</p>
                ) : (
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-[#526074]">
                        <th className="py-2.5 pr-4 font-semibold">Receipt</th>
                        <th className="py-2.5 pr-4 font-semibold">Description</th>
                        <th className="py-2.5 pr-4 font-semibold text-right">Amount</th>
                        <th className="py-2.5 text-right font-semibold">PDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 pr-4 font-semibold tabular-nums">{p.receiptNo}</td>
                          <td className="py-3 pr-4 text-[#475569]">{p.feeType}</td>
                          <td className="py-3 pr-4 text-right font-bold tabular-nums">₹{p.amount.toLocaleString('en-IN')}</td>
                          <td className="py-3 text-right">
                            <button type="button" onClick={() => downloadFeeReceiptPdf(p)} className="text-xs font-semibold text-[#0369A1] hover:underline">
                              Download
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {tab === 'homework' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.homework.length === 0 ? (
                <div className="card-3d-static p-8 text-sm text-[#526074]">{t('No homework posted right now.', 'अभी कोई होमवर्क नहीं दिया गया है।')}</div>
              ) : (
                data.homework.map((hw) => (
                  <div key={hw.id} className="card-3d-static p-6 space-y-2">
                    <p className="text-xs font-semibold text-[#0369A1]">{hw.className} · {hw.subject} · Due <span className="tabular-nums">{hw.dueDate}</span></p>
                    <h3 className="font-display text-xl font-bold text-[#0F2942]">{hw.title}</h3>
                    <p className="text-sm text-[#475569] leading-relaxed">{hw.instructions}</p>
                    <p className="text-xs text-[#526074] pt-2">{hw.postedBy}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'notices' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#0F2942]">{t('School Notices', 'सूचनाएँ एवं परिपत्र')}</h2>
                {data.notices.map((n) => (
                  <div key={n.id} className="card-3d-static p-6 space-y-1.5">
                    <p className="text-xs text-[#526074] tabular-nums">{n.date} · {n.audience}</p>
                    <h3 className="font-display text-lg font-bold text-[#0F2942]">{n.title}</h3>
                    <p className="text-sm text-[#475569] leading-relaxed">{n.body}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#0F2942]">{t('Events Calendar', 'कार्यक्रम कैलेंडर')}</h2>
                {data.events.map((ev) => (
                  <div key={ev.id} className="card-3d-static p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-lg font-bold text-[#0F2942]">{t(ev.titleEn, ev.titleHi)}</p>
                      <p className="text-xs text-[#526074]">{ev.venue} · {ev.time}</p>
                    </div>
                    <span className="text-xs font-bold text-[#EA580C] tabular-nums shrink-0">{ev.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'gallery' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.gallery.map((photo) => (
                <div key={photo.id} className="card-3d-static overflow-hidden">
                  <SafeImage src={photo.imageUrl} alt={t(photo.titleEn, photo.titleHi)} className="w-full h-52 object-cover" />
                  <div className="p-4">
                    <p className="text-xs text-[#526074]">{photo.album} · <span className="tabular-nums">{photo.date}</span></p>
                    <p className="font-display text-lg font-bold text-[#0F2942] mt-0.5">{t(photo.titleEn, photo.titleHi)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'messages' && (
            <div className="card-3d-static p-6 sm:p-8 space-y-5 max-w-3xl">
              <h2 className="font-display text-2xl font-bold text-[#0F2942]">{t('Message Teacher / School', 'शिक्षक / स्कूल को संदेश भेजें')}</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {data.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl text-sm max-w-[85%] ${
                      m.senderRole === 'Parent' ? 'bg-[#E0F2FE] text-[#0F2942] ml-auto' : 'bg-slate-100 text-[#1E293B]'
                    }`}
                  >
                    <p className="text-[11px] font-semibold opacity-75 mb-1">
                      {m.senderName} · {m.senderRole} · <span className="tabular-nums">{new Date(m.sentAt).toLocaleString('en-IN')}</span>
                    </p>
                    <p>{m.text}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={sendMessage} className="flex gap-2 pt-2 border-t border-slate-100">
                <input
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder={t('Write a message to your child’s teacher...', 'शिक्षक के लिए अपना संदेश लिखें...')}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
                <button type="submit" disabled={sendingMsg} className="btn-3d-sky px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5">
                  <Send className="w-4 h-4" />
                  {t('Send', 'भेजें')}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
}
