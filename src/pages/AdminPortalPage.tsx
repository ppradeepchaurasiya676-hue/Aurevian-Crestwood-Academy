import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  Printer,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';
import {
  SCHOOL_CLASSES,
  type AdmissionRecord,
  type AuditLogItem,
  type EnquiryItem,
  type FaqItem,
  type FeeStructureItem,
  type GalleryPhoto,
  type HomeworkItem,
  type MessageItem,
  type NoticeItem,
  type PaymentRecord,
  type SchoolClass,
  type StaffRole,
  type StudentRecord,
} from '../types/school';

interface AdminDashboardData {
  user: {
    id: string;
    name: string;
    role: StaffRole;
    primaryMobile: string;
    backupMobile: string;
    email: string;
  };
  admissions: AdmissionRecord[];
  students: StudentRecord[];
  fees: FeeStructureItem[];
  payments: PaymentRecord[];
  notices: NoticeItem[];
  homework: HomeworkItem[];
  gallery: GalleryPhoto[];
  faqs: FaqItem[];
  messages: MessageItem[];
  enquiries: EnquiryItem[];
  auditLogs: AuditLogItem[];
  notificationsLog: Array<{ id: string; channel: string; recipient: string; message: string; sentAt: string }>;
  staffList: Array<{ id: string; name: string; role: StaffRole; primaryMobile: string; backupMobile: string; hasPassword: boolean }>;
}

type AdminTab = 'overview' | 'admissions' | 'students' | 'attendance' | 'fees' | 'notices' | 'gallery' | 'faqs' | 'messages' | 'enquiries' | 'security';

export function AdminPortalPage() {
  const { t } = useLanguage();
  const { adminSession, setAdminSession, refreshCatalog } = useSchool();

  const [setupStatus, setSetupStatus] = useState<{ needsDirectorSetup: boolean; envOverrideActive: boolean } | null>(null);
  const [mobile, setMobile] = useState('');
  const [backupMobile, setBackupMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [flash, setFlash] = useState('');

  // Form states for admin mutations
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attClass, setAttClass] = useState<SchoolClass>('LKG');
  const [attMap, setAttMap] = useState<Record<string, 'Present' | 'Absent' | 'Leave'>>({});

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticeAudience, setNoticeAudience] = useState<'All' | SchoolClass>('All');

  const [hwClass, setHwClass] = useState<SchoolClass>('LKG');
  const [hwSubject, setHwSubject] = useState('');
  const [hwTitle, setHwTitle] = useState('');
  const [hwInstructions, setHwInstructions] = useState('');

  const [galTitle, setGalTitle] = useState('');
  const [galAlbum, setGalAlbum] = useState<GalleryPhoto['album']>('Annual Day');
  const [galUrl, setGalUrl] = useState('/src/assets/images/campus_play_area_1797908266167.jpg');

  const [faqCategory, setFaqCategory] = useState<FaqItem['category']>('Admission');
  const [faqQEn, setFaqQEn] = useState('');
  const [faqAEn, setFaqAEn] = useState('');

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Director security mobile update
  const [secPrimary, setSecPrimary] = useState('');
  const [secBackup, setSecBackup] = useState('');
  const [secCurrentPass, setSecCurrentPass] = useState('');

  // Add staff account
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'Teacher' | 'Accountant'>('Teacher');
  const [newStaffMobile, setNewStaffMobile] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');

  const showToast = (msg: string) => {
    setFlash(msg);
    window.setTimeout(() => setFlash(''), 4000);
  };

  useEffect(() => {
    fetch('/api/auth/setup-status')
      .then((r) => r.json())
      .then((json) => setSetupStatus(json))
      .catch(() => setSetupStatus({ needsDirectorSetup: false, envOverrideActive: false }));
  }, []);

  const loadDashboard = useCallback(async (token: string) => {
    const res = await fetch('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      setAdminSession(null);
      setData(null);
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as AdminDashboardData;
      setData(json);
      setSecPrimary(json.user.primaryMobile || '');
      setSecBackup(json.user.backupMobile || '');
    }
  }, [setAdminSession]);

  useEffect(() => {
    if (adminSession?.token) {
      void loadDashboard(adminSession.token);
    }
  }, [adminSession, loadDashboard]);

  const handleClaimDirector = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/claim-director', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ primaryMobile: mobile, backupMobile, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Setup failed.');
        return;
      }
      setAdminSession({
        token: json.token,
        role: json.user.role,
        name: json.user.name,
        mobile: json.user.primaryMobile,
        backupMobile: json.user.backupMobile,
        email: json.user.email,
      });
      setSetupStatus({ needsDirectorSetup: false, envOverrideActive: false });
      showToast('Director account & recovery mobile numbers configured securely.');
    } catch {
      setAuthError('Network error.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Sign-in failed.');
        return;
      }
      setAdminSession({
        token: json.token,
        role: json.user.role,
        name: json.user.name,
        mobile: json.user.primaryMobile,
        backupMobile: json.user.backupMobile,
        email: json.user.email,
      });
    } catch {
      setAuthError('Network error.');
    } finally {
      setAuthBusy(false);
    }
  };

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminSession?.token || ''}`,
  });

  // ---- Login / First-Run Director Claim ----
  if (!adminSession) {
    const isClaim = Boolean(setupStatus?.needsDirectorSetup);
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
              <p className="text-xs font-semibold text-[#EA580C]">{t('School Administration', 'विद्यालय प्रशासन')}</p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2942]">
                {isClaim ? t('First-Time Director Setup', 'निदेशक खाता सेटअप') : t('Director / Staff Login', 'निदेशक / स्टाफ लॉगिन')}
              </h1>
            </div>
          </div>
          <p className="text-xs text-[#526074]">
            {isClaim
              ? t(
                  'Set the Director password and primary + backup mobile numbers for OTP recovery. This one-time setup locks automatically once saved.',
                  'सुरक्षित लॉगिन और OTP रिकवरी के लिए प्राथमिक + बैकअप मोबाइल नंबर और पासवर्ड सेट करें।',
                )
              : t('Secure role-based login for Director, Teachers, and Accountant.', 'निदेशक, शिक्षक और लेखाकार के लिए सुरक्षित लॉगिन।')}
          </p>

          {authError && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{authError}</div>}

          <form onSubmit={isClaim ? handleClaimDirector : handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                {isClaim ? t('Primary Director Mobile *', 'प्राथमिक निदेशक मोबाइल *') : t('Registered Mobile Number', 'पंजीकृत मोबाइल नंबर')}
              </label>
              <input
                required
                type="tel"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="7992367489"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>

            {isClaim && (
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  {t('Backup Recovery Mobile (recommended)', 'बैकअप मोबाइल नंबर (अनुशंसित)')}
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={backupMobile}
                  onChange={(e) => setBackupMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="Alternate 10-digit mobile"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                {isClaim ? t('Create Strong Password *', 'मज़बूत पासवर्ड बनाएँ *') : t('Password', 'पासवर्ड')}
              </label>
              <div className="relative">
                <input
                  required
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-slate-200 text-sm"
                  placeholder={isClaim ? 'Min 8 chars, letter, number, symbol' : '••••••••'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={authBusy} className="w-full btn-3d-sky py-3.5 text-sm font-bold disabled:opacity-60">
              {authBusy ? 'Please wait...' : isClaim ? t('Claim Director Account', 'निदेशक खाता सुरक्षित करें') : t('Sign In to Admin Panel', 'एडमिन पैनल में लॉगिन करें')}
            </button>

            {!isClaim && (
              <div className="text-center pt-1">
                <Link to="/forgot-password?role=admin" className="text-xs font-semibold text-[#0369A1] hover:underline">
                  {t('Forgot Password?', 'पासवर्ड भूल गए?')}
                </Link>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }

  // ---- Role-aware Navigation ----
  const role = adminSession.role;
  const availableTabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    ...(role === 'Director' ? [{ id: 'admissions' as AdminTab, label: 'Admissions' }] : []),
    { id: 'students', label: 'Students' },
    ...(role === 'Director' || role === 'Teacher' ? [{ id: 'attendance' as AdminTab, label: 'Attendance' }] : []),
    ...(role === 'Director' || role === 'Accountant' ? [{ id: 'fees' as AdminTab, label: 'Fees & Reports' }] : []),
    ...(role === 'Director' || role === 'Teacher' ? [{ id: 'notices' as AdminTab, label: 'Notices & Homework' }] : []),
    ...(role === 'Director' || role === 'Teacher' ? [{ id: 'gallery' as AdminTab, label: 'Gallery' }] : []),
    ...(role === 'Director' ? [{ id: 'faqs' as AdminTab, label: 'FAQs' }] : []),
    ...(role === 'Director' || role === 'Teacher' ? [{ id: 'messages' as AdminTab, label: 'Parent Messages' }] : []),
    ...(role === 'Director' || role === 'Accountant' ? [{ id: 'enquiries' as AdminTab, label: 'Enquiries' }] : []),
    ...(role === 'Director' ? [{ id: 'security' as AdminTab, label: 'Security & Staff' }] : []),
  ];

  const totalCollected = (data?.payments || []).reduce((sum, p) => sum + p.amount, 0);
  const totalPending = (data?.students || []).reduce((sum, s) => sum + s.feeDueAmount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-semibold text-[#EA580C]">Aurevian Crestwood Academy Admin · {adminSession.role}</p>
          <h1 className="font-display text-3xl font-extrabold text-[#0F2942]">{adminSession.name}</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setAdminSession(null);
            setData(null);
          }}
          className="btn-3d-cream px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {flash && (
        <div className="p-3.5 rounded-xl bg-[#DCFCE7] text-[#14532D] text-sm font-medium flex items-center gap-2 no-print">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {flash}
        </div>
      )}

      <div className="flex flex-wrap gap-2 no-print">
        {availableTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              tab === item.id ? 'bg-[#0F2942] text-white' : 'bg-white border border-slate-200 text-[#475569] hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {!data ? (
        <div className="card-3d-static p-10 text-center text-sm text-[#526074]">Loading school records...</div>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="card-3d-static p-6">
                  <p className="text-xs text-[#526074]">Enrolled Students</p>
                  <p className="font-display text-3xl font-extrabold text-[#0F2942] tabular-nums mt-1">{data.students.length}</p>
                </div>
                <div className="card-3d-static p-6">
                  <p className="text-xs text-[#526074]">Pending Applications</p>
                  <p className="font-display text-3xl font-extrabold text-[#EA580C] tabular-nums mt-1">
                    {data.admissions.filter((a) => a.status !== 'Approved').length}
                  </p>
                </div>
                <div className="card-3d-static p-6">
                  <p className="text-xs text-[#526074]">Fees Collected</p>
                  <p className="font-display text-3xl font-extrabold text-[#16A34A] tabular-nums mt-1">₹{totalCollected.toLocaleString('en-IN')}</p>
                </div>
                <div className="card-3d-static p-6">
                  <p className="text-xs text-[#526074]">Fees Pending</p>
                  <p className="font-display text-3xl font-extrabold text-[#B45309] tabular-nums mt-1">₹{totalPending.toLocaleString('en-IN')}</p>
                </div>
              </div>

              {role === 'Director' && data.notificationsLog.length > 0 && (
                <div className="card-3d-static p-6 space-y-3">
                  <h2 className="font-display text-xl font-bold text-[#0F2942]">Recent Alerts & Notifications</h2>
                  <div className="divide-y divide-slate-100 text-xs">
                    {data.notificationsLog.slice(0, 6).map((n) => (
                      <div key={n.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                        <span className="text-[#334155]"><strong>{n.channel}:</strong> {n.message}</span>
                        <span className="text-[#526074] tabular-nums">{new Date(n.sentAt).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'admissions' && (
            <div className="card-3d-static p-6 sm:p-8 overflow-x-auto space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#0F2942]">Admission Applications</h2>
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[#526074]">
                    <th className="py-2.5 pr-4">App No</th>
                    <th className="py-2.5 pr-4">Child</th>
                    <th className="py-2.5 pr-4">Class</th>
                    <th className="py-2.5 pr-4">Parent / Mobile</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.admissions.map((adm) => (
                    <tr key={adm.id}>
                      <td className="py-3 pr-4 font-semibold tabular-nums">{adm.applicationNo}</td>
                      <td className="py-3 pr-4">{adm.childName}</td>
                      <td className="py-3 pr-4">{adm.classApplied}</td>
                      <td className="py-3 pr-4 text-xs">{adm.fatherName}<br /><span className="tabular-nums text-[#526074]">{adm.phone}</span></td>
                      <td className="py-3 pr-4 font-semibold text-[#0369A1]">{adm.status}</td>
                      <td className="py-3 space-x-2 whitespace-nowrap">
                        {adm.status !== 'Approved' && (
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch(`/api/admin/admissions/${adm.id}`, {
                                method: 'PATCH',
                                headers: authHeaders(),
                                body: JSON.stringify({ status: 'Approved', remarks: 'Approved by Director' }),
                              });
                              if (res.ok) {
                                await loadDashboard(adminSession.token);
                                showToast(`${adm.childName} approved & enrolled!`);
                              }
                            }}
                            className="px-3 py-1 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch(`/api/admin/admissions/${adm.id}`, {
                              method: 'PATCH',
                              headers: authHeaders(),
                              body: JSON.stringify({ status: 'Waitlisted', remarks: 'Waitlisted' }),
                            });
                            if (res.ok) {
                              await loadDashboard(adminSession.token);
                              showToast(`Updated ${adm.applicationNo} to Waitlisted.`);
                            }
                          }}
                          className="px-3 py-1 rounded-lg border border-slate-200 text-xs"
                        >
                          Waitlist
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'students' && (
            <div className="card-3d-static p-6 sm:p-8 overflow-x-auto">
              <h2 className="font-display text-2xl font-bold text-[#0F2942] mb-4">Enrolled Students</h2>
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[#526074]">
                    <th className="py-2.5 pr-4">Roll No</th>
                    <th className="py-2.5 pr-4">Name</th>
                    <th className="py-2.5 pr-4">Class</th>
                    <th className="py-2.5 pr-4">Parent Phone</th>
                    <th className="py-2.5 text-right">Fee Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.students.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 pr-4 font-semibold tabular-nums">{s.rollNo}</td>
                      <td className="py-3 pr-4">{s.name}</td>
                      <td className="py-3 pr-4">{s.className}</td>
                      <td className="py-3 pr-4 tabular-nums">{s.parentName} ({s.parentPhone})</td>
                      <td className={`py-3 text-right font-bold tabular-nums ${s.feeDueAmount > 0 ? 'text-[#EA580C]' : 'text-[#16A34A]'}`}>
                        ₹{s.feeDueAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'attendance' && (
            <div className="card-3d-static p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                <select value={attClass} onChange={(e) => setAttClass(e.target.value as SchoolClass)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                  {SCHOOL_CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="divide-y divide-slate-100">
                {data.students.filter((s) => s.className === attClass).map((s) => (
                  <div key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-semibold text-sm">{s.name} ({s.rollNo})</span>
                    <div className="flex gap-2">
                      {(['Present', 'Absent', 'Leave'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setAttMap((prev) => ({ ...prev, [s.id]: st }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            (attMap[s.id] || 'Present') === st ? 'bg-[#0284C7] text-white' : 'bg-slate-100 text-[#475569]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={async () => {
                  const classStudents = data.students.filter((s) => s.className === attClass);
                  const records: Record<string, 'Present' | 'Absent' | 'Leave'> = {};
                  classStudents.forEach((s) => { records[s.id] = attMap[s.id] || 'Present'; });
                  const res = await fetch('/api/admin/attendance', {
                    method: 'POST',
                    headers: authHeaders(),
                    body: JSON.stringify({ date: attDate, className: attClass, records }),
                  });
                  if (res.ok) showToast(`Attendance saved for ${attClass} on ${attDate}.`);
                }}
                className="btn-3d-sky px-6 py-2.5 text-sm font-semibold"
              >
                Save Attendance
              </button>
            </div>
          )}

          {tab === 'fees' && (
            <div className="space-y-6">
              <div className="card-3d-static p-6 sm:p-8 space-y-4 overflow-x-auto">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold text-[#0F2942]">Edit Class Fee Structure</h2>
                  <button type="button" onClick={() => window.print()} className="btn-3d-cream px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 no-print">
                    <Printer className="w-4 h-4" /> Print Report
                  </button>
                </div>
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-[#526074]">
                      <th className="py-2 pr-3">Class</th>
                      <th className="py-2 pr-3">Admission</th>
                      <th className="py-2 pr-3">Tuition / mo</th>
                      <th className="py-2 pr-3">Activity / yr</th>
                      <th className="py-2 pr-3">Transport / mo</th>
                      <th className="py-2">Save</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.fees.map((f) => (
                      <FeeEditRow
                        key={f.id}
                        item={f}
                        onSave={async (updated) => {
                          const res = await fetch(`/api/admin/fees/${f.id}`, {
                            method: 'PUT',
                            headers: authHeaders(),
                            body: JSON.stringify(updated),
                          });
                          if (res.ok) {
                            await loadDashboard(adminSession.token);
                            await refreshCatalog();
                            showToast(`${f.className} fees updated live!`);
                          }
                        }}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="card-3d-static p-6 sm:p-8 overflow-x-auto">
                <h2 className="font-display text-xl font-bold text-[#0F2942] mb-4">Payments Ledger</h2>
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-[#526074]">
                      <th className="py-2 pr-4">Receipt</th>
                      <th className="py-2 pr-4">Student</th>
                      <th className="py-2 pr-4">Method</th>
                      <th className="py-2 pr-4 text-right">Amount</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.payments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-4 tabular-nums font-medium">{p.receiptNo}</td>
                        <td className="py-2.5 pr-4">{p.studentName} ({p.className})</td>
                        <td className="py-2.5 pr-4">{p.method}</td>
                        <td className="py-2.5 pr-4 text-right font-bold tabular-nums">₹{p.amount.toLocaleString('en-IN')}</td>
                        <td className="py-2.5 text-[#15803D] font-semibold">{p.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'notices' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/admin/notices', {
                    method: 'POST',
                    headers: authHeaders(),
                    body: JSON.stringify({ title: noticeTitle, body: noticeBody, audience: noticeAudience }),
                  });
                  if (res.ok) {
                    setNoticeTitle('');
                    setNoticeBody('');
                    await loadDashboard(adminSession.token);
                    await refreshCatalog();
                    showToast('Notice published to Parent Portal!');
                  }
                }}
                className="card-3d-static p-6 space-y-4"
              >
                <h2 className="font-display text-xl font-bold text-[#0F2942]">Post Notice / Circular</h2>
                <input required value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} placeholder="Notice title" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                <select value={noticeAudience} onChange={(e) => setNoticeAudience(e.target.value as 'All' | SchoolClass)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                  {(['All', ...SCHOOL_CLASSES] as const).map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <textarea required rows={3} value={noticeBody} onChange={(e) => setNoticeBody(e.target.value)} placeholder="Message details..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                <button type="submit" className="btn-3d-sky px-5 py-2.5 text-sm font-semibold">Publish Notice</button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/admin/homework', {
                    method: 'POST',
                    headers: authHeaders(),
                    body: JSON.stringify({ className: hwClass, subject: hwSubject, title: hwTitle, instructions: hwInstructions }),
                  });
                  if (res.ok) {
                    setHwSubject('');
                    setHwTitle('');
                    setHwInstructions('');
                    await loadDashboard(adminSession.token);
                    showToast('Homework posted for class!');
                  }
                }}
                className="card-3d-static p-6 space-y-4"
              >
                <h2 className="font-display text-xl font-bold text-[#0F2942]">Assign Homework</h2>
                <div className="grid grid-cols-2 gap-3">
                  <select value={hwClass} onChange={(e) => setHwClass(e.target.value as SchoolClass)} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                    {SCHOOL_CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input required value={hwSubject} onChange={(e) => setHwSubject(e.target.value)} placeholder="Subject" className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                </div>
                <input required value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} placeholder="Task title" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                <textarea rows={2} value={hwInstructions} onChange={(e) => setHwInstructions(e.target.value)} placeholder="Short instructions" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                <button type="submit" className="btn-3d-sun px-5 py-2.5 text-sm font-bold">Post Homework</button>
              </form>
            </div>
          )}

          {tab === 'gallery' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/admin/gallery', {
                  method: 'POST',
                  headers: authHeaders(),
                  body: JSON.stringify({ titleEn: galTitle, album: galAlbum, imageUrl: galUrl }),
                });
                if (res.ok) {
                  setGalTitle('');
                  await loadDashboard(adminSession.token);
                  await refreshCatalog();
                  showToast('Photo added to public Gallery!');
                }
              }}
              className="card-3d-static p-6 sm:p-8 space-y-4 max-w-xl"
            >
              <h2 className="font-display text-2xl font-bold text-[#0F2942]">Add Gallery Photo</h2>
              <input required value={galTitle} onChange={(e) => setGalTitle(e.target.value)} placeholder="Photo caption" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <select value={galAlbum} onChange={(e) => setGalAlbum(e.target.value as GalleryPhoto['album'])} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                {(['Annual Day', 'Sports Day', 'Holi & Diwali', 'Independence Day', 'Birthday Celebrations', 'Classrooms & Play', 'Art & Craft'] as const).map((al) => (
                  <option key={al} value={al}>{al}</option>
                ))}
              </select>
              <input required value={galUrl} onChange={(e) => setGalUrl(e.target.value)} placeholder="https://... or /src/assets/images/..." className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <button type="submit" className="btn-3d-sky px-6 py-2.5 text-sm font-semibold">Add Photo</button>
            </form>
          )}

          {tab === 'faqs' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/admin/faqs', {
                  method: 'POST',
                  headers: authHeaders(),
                  body: JSON.stringify({ category: faqCategory, questionEn: faqQEn, answerEn: faqAEn }),
                });
                if (res.ok) {
                  setFaqQEn('');
                  setFaqAEn('');
                  await loadDashboard(adminSession.token);
                  await refreshCatalog();
                  showToast('FAQ added & published live!');
                }
              }}
              className="card-3d-static p-6 sm:p-8 space-y-4 max-w-2xl"
            >
              <h2 className="font-display text-2xl font-bold text-[#0F2942]">Add FAQ Entry ({data.faqs.length} live)</h2>
              <select value={faqCategory} onChange={(e) => setFaqCategory(e.target.value as FaqItem['category'])} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                {(['Admission', 'Fees', 'Timings', 'Safety', 'Transport', 'Curriculum', 'Food', 'Parent Communication'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input required value={faqQEn} onChange={(e) => setFaqQEn(e.target.value)} placeholder="Question" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <textarea required rows={3} value={faqAEn} onChange={(e) => setFaqAEn(e.target.value)} placeholder="Clear answer for parents..." className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <button type="submit" className="btn-3d-sky px-6 py-2.5 text-sm font-semibold">Publish FAQ</button>
            </form>
          )}

          {tab === 'messages' && (
            <div className="space-y-4 max-w-3xl">
              {data.messages.filter((m) => m.senderRole === 'Parent').map((m) => (
                <div key={m.id} className="card-3d-static p-6 space-y-3">
                  <div className="flex justify-between text-xs text-[#526074]">
                    <span className="font-semibold text-[#0F2942]">{m.senderName} ({m.studentName}) · <span className="tabular-nums">{m.parentPhone}</span></span>
                    <span className="tabular-nums">{new Date(m.sentAt).toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-sm text-[#334155]">{m.text}</p>
                  <div className="flex gap-2">
                    <input
                      value={replyDrafts[m.id] || ''}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))}
                      placeholder="Write a warm reply..."
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const text = replyDrafts[m.id];
                        if (!text?.trim()) return;
                        const res = await fetch('/api/admin/messages/reply', {
                          method: 'POST',
                          headers: authHeaders(),
                          body: JSON.stringify({ studentId: m.studentId, studentName: m.studentName, parentPhone: m.parentPhone, text }),
                        });
                        if (res.ok) {
                          setReplyDrafts((prev) => ({ ...prev, [m.id]: '' }));
                          await loadDashboard(adminSession.token);
                          showToast('Reply sent to Parent Portal!');
                        }
                      }}
                      className="btn-3d-sky px-4 py-2 text-xs font-semibold"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'enquiries' && (
            <div className="card-3d-static p-6 sm:p-8 overflow-x-auto">
              <h2 className="font-display text-2xl font-bold text-[#0F2942] mb-4">Enquiries & Visit Bookings</h2>
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[#526074]">
                    <th className="py-2 pr-4">Parent</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2 pr-4">Message</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.enquiries.map((e) => (
                    <tr key={e.id}>
                      <td className="py-3 pr-4"><strong>{e.name}</strong><br /><span className="text-xs tabular-nums text-[#526074]">{e.phone}</span></td>
                      <td className="py-3 pr-4 text-xs">{e.type}{e.preferredDate ? ` · ${e.preferredDate}` : ''}</td>
                      <td className="py-3 pr-4 text-xs text-[#475569]">{e.message}</td>
                      <td className="py-3 pr-4 font-semibold text-[#0369A1]">{e.status}</td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch(`/api/admin/enquiries/${e.id}`, {
                              method: 'PATCH',
                              headers: authHeaders(),
                              body: JSON.stringify({ status: 'Contacted' }),
                            });
                            if (res.ok) {
                              await loadDashboard(adminSession.token);
                              showToast('Marked as Contacted.');
                            }
                          }}
                          className="px-3 py-1 rounded-lg border border-slate-200 text-xs font-medium"
                        >
                          Mark Contacted
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'security' && role === 'Director' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Update Primary + Backup Mobile (requires current password!) */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/admin/security/update-mobiles', {
                      method: 'POST',
                      headers: authHeaders(),
                      body: JSON.stringify({ primaryMobile: secPrimary, backupMobile: secBackup, currentPassword: secCurrentPass }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      showToast(json.error || 'Could not update mobile numbers.');
                      return;
                    }
                    setSecCurrentPass('');
                    await loadDashboard(adminSession.token);
                    showToast('Primary & Backup recovery mobile numbers updated.');
                  }}
                  className="card-3d-static p-7 space-y-4"
                >
                  <div className="flex items-center gap-2 text-[#0369A1]">
                    <ShieldCheck className="w-5 h-5" />
                    <h2 className="font-display text-xl font-bold text-[#0F2942]">Director Recovery Mobiles</h2>
                  </div>
                  <p className="text-xs text-[#526074]">Register both a primary and backup mobile number so account recovery always works even if one SIM is lost. Requires your current password.</p>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Primary Mobile</label>
                    <input required maxLength={10} value={secPrimary} onChange={(e) => setSecPrimary(e.target.value.replace(/\D/g, '').slice(0, 10))} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Backup Mobile (optional)</label>
                    <input maxLength={10} value={secBackup} onChange={(e) => setSecBackup(e.target.value.replace(/\D/g, '').slice(0, 10))} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Verify Current Password *</label>
                    <input required type="password" value={secCurrentPass} onChange={(e) => setSecCurrentPass(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                  </div>
                  <button type="submit" className="btn-3d-sky px-5 py-2.5 text-sm font-semibold">Update Recovery Numbers</button>
                </form>

                {/* Add Staff (Teacher / Accountant) */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/admin/staff', {
                      method: 'POST',
                      headers: authHeaders(),
                      body: JSON.stringify({ name: newStaffName, role: newStaffRole, primaryMobile: newStaffMobile, password: newStaffPassword }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      showToast(json.error || 'Could not add staff account.');
                      return;
                    }
                    setNewStaffName('');
                    setNewStaffMobile('');
                    setNewStaffPassword('');
                    await loadDashboard(adminSession.token);
                    showToast(`${newStaffRole} account created with bcrypt password.`);
                  }}
                  className="card-3d-static p-7 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold text-[#0F2942]">Add Staff Account (RBAC)</h2>
                  <input required value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} placeholder="Staff full name" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                  <div className="grid grid-cols-2 gap-3">
                    <select value={newStaffRole} onChange={(e) => setNewStaffRole(e.target.value as 'Teacher' | 'Accountant')} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                      <option value="Teacher">Teacher</option>
                      <option value="Accountant">Accountant</option>
                    </select>
                    <input required maxLength={10} value={newStaffMobile} onChange={(e) => setNewStaffMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile" className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums" />
                  </div>
                  <input required type="password" value={newStaffPassword} onChange={(e) => setNewStaffPassword(e.target.value)} placeholder="Strong password (8+ chars, symbol)" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                  <button type="submit" className="btn-3d-sun px-5 py-2.5 text-sm font-bold">Create Staff Login</button>
                </form>
              </div>

              {/* Password Reset Audit Log */}
              <div className="card-3d-static p-6 sm:p-8 overflow-x-auto">
                <h2 className="font-display text-xl font-bold text-[#0F2942] mb-4">Security & Password Reset Audit Log</h2>
                {data.auditLogs.length === 0 ? (
                  <p className="text-sm text-[#526074]">No security events logged yet.</p>
                ) : (
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[#526074]">
                        <th className="py-2 pr-4">Date & Time</th>
                        <th className="py-2 pr-4">Action</th>
                        <th className="py-2 pr-4">Role / Mobile</th>
                        <th className="py-2 pr-4">Device</th>
                        <th className="py-2">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.auditLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="py-2.5 pr-4 tabular-nums">{new Date(log.timestamp).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 pr-4 font-semibold text-[#0F2942]">{log.action}</td>
                          <td className="py-2.5 pr-4 tabular-nums">{log.role} ({log.maskedMobile})</td>
                          <td className="py-2.5 pr-4">{log.device}</td>
                          <td className="py-2.5 text-[#526074]">{log.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FeeEditRow({
  item,
  onSave,
}: {
  item: FeeStructureItem;
  onSave: (v: Pick<FeeStructureItem, 'admissionFee' | 'tuitionMonthly' | 'activityAnnual' | 'transportMonthly'>) => Promise<void>;
}) {
  const [adm, setAdm] = useState(item.admissionFee);
  const [tui, setTui] = useState(item.tuitionMonthly);
  const [act, setAct] = useState(item.activityAnnual);
  const [trn, setTrn] = useState(item.transportMonthly);

  return (
    <tr>
      <td className="py-2.5 pr-3 font-bold text-[#0F2942]">{item.className}</td>
      <td className="py-2.5 pr-3"><input type="number" min={0} value={adm} onChange={(e) => setAdm(Number(e.target.value))} className="w-24 px-2 py-1 border border-slate-200 rounded-lg tabular-nums" /></td>
      <td className="py-2.5 pr-3"><input type="number" min={0} value={tui} onChange={(e) => setTui(Number(e.target.value))} className="w-24 px-2 py-1 border border-slate-200 rounded-lg tabular-nums" /></td>
      <td className="py-2.5 pr-3"><input type="number" min={0} value={act} onChange={(e) => setAct(Number(e.target.value))} className="w-24 px-2 py-1 border border-slate-200 rounded-lg tabular-nums" /></td>
      <td className="py-2.5 pr-3"><input type="number" min={0} value={trn} onChange={(e) => setTrn(Number(e.target.value))} className="w-24 px-2 py-1 border border-slate-200 rounded-lg tabular-nums" /></td>
      <td className="py-2.5">
        <button type="button" onClick={() => onSave({ admissionFee: adm, tuitionMonthly: tui, activityAnnual: act, transportMonthly: trn })} className="px-3 py-1 rounded-lg bg-[#0284C7] text-white text-xs font-semibold">
          Save
        </button>
      </td>
    </tr>
  );
}
