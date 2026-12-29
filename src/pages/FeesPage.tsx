import { useState, type FormEvent } from 'react';
import { BellRing, CheckCircle2, CreditCard, Download, Landmark, ShieldCheck, Smartphone, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';
import { downloadFeeReceiptPdf } from '../lib/pdf';
import type { PaymentRecord, SchoolClass } from '../types/school';

interface PendingOrder {
  orderId: string;
  amount: number;
  feeType: string;
  mode: 'Live' | 'Test';
}

export function FeesPage() {
  const { t } = useLanguage();
  const { catalog } = useSchool();

  const [studentName, setStudentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [className, setClassName] = useState<SchoolClass>('LKG');
  const [includeTransport, setIncludeTransport] = useState(false);
  const [includeActivity, setIncludeActivity] = useState(false);
  const [includeAdmission, setIncludeAdmission] = useState(false);

  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<PendingOrder | null>(null);
  const [method, setMethod] = useState<'UPI' | 'Card' | 'Net Banking'>('UPI');
  const [verifying, setVerifying] = useState(false);
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);
  const [history, setHistory] = useState<PaymentRecord[]>([]);

  const selectedTier = catalog.fees.find((f) => f.className === className);
  const previewTotal =
    (selectedTier?.tuitionMonthly || 0) +
    (includeTransport ? selectedTier?.transportMonthly || 0 : 0) +
    (includeActivity ? selectedTier?.activityAnnual || 0 : 0) +
    (includeAdmission ? selectedTier?.admissionFee || 0 : 0);

  const startPayment = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setReceipt(null);
    const digits = parentPhone.replace(/\D/g, '');
    if (!studentName.trim() || digits.length !== 10) {
      setError(t('Enter the student name and valid 10-digit parent mobile.', 'बच्चे का नाम और सही 10 अंकों का मोबाइल नंबर लिखें।'));
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          parentPhone: digits,
          className,
          includeTransport,
          includeActivity,
          includeAdmission,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to start payment.');
        return;
      }
      setPendingOrder(data);
    } catch {
      setError('Network error while creating payment order.');
    } finally {
      setCreating(false);
    }
  };

  const confirmPayment = async () => {
    if (!pendingOrder) return;
    setVerifying(true);
    setError('');
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: pendingOrder.orderId,
          method,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Payment verification failed.');
        return;
      }
      const paid = data.payment as PaymentRecord;
      setReceipt(paid);
      setHistory((prev) => [paid, ...prev]);
      setPendingOrder(null);
    } catch {
      setError('Could not verify payment.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#0369A1]">{t('Fee Structure & Online Payment', 'फीस तालिका एवं ऑनलाइन भुगतान')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
          {t('Transparent fees, instant PDF receipts', 'पारदर्शी फीस और तुरंत PDF रसीद')}
        </h1>
        <p className="text-[#475569]">
          {t('Pay securely via UPI, Cards, or Net Banking. Changes made in the Admin Panel update this table automatically.', 'UPI, कार्ड या नेट बैंकिंग द्वारा सुरक्षित भुगतान करें। एडमिन पैनल में किए गए बदलाव यहाँ तुरंत दिखते हैं।')}
        </p>
      </div>

      {/* Fee-Due Reminder */}
      <div className="card-3d-static p-5 bg-[#FEF3C7]/65 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm text-[#1E293B]">
          <BellRing className="w-5 h-5 text-[#B45309] shrink-0" />
          <span>
            <strong>{t('Fee Reminder:', 'फीस रिमाइंडर:')}</strong>{' '}
            {t('Monthly tuition & transport fees are due on the 10th of every month.', 'मासिक ट्यूशन व बस शुल्क हर महीने की 10 तारीख तक देय है।')}
          </span>
        </div>
        <span className="text-xs font-semibold text-[#B45309] tabular-nums">
          {catalog.razorpayConfigured ? t('Live Razorpay Gateway', 'लाइव पेमेंट गेटवे') : t('Safe Demo Checkout Mode', 'सुरक्षित डेमो भुगतान मोड')}
        </span>
      </div>

      {/* Class-Wise Fee Table */}
      <section className="card-3d-static p-6 sm:p-8 overflow-x-auto">
        <h2 className="font-display text-2xl font-bold text-[#0F2942] mb-5">
          {t('Class-Wise Fee Structure (INR)', 'कक्षावार फीस तालिका (₹)')}
        </h2>
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-[#526074]">
              <th className="py-3 pr-4 font-semibold">{t('Class', 'कक्षा')}</th>
              <th className="py-3 pr-4 font-semibold">{t('Age Group', 'आयु वर्ग')}</th>
              <th className="py-3 pr-4 font-semibold text-right">{t('Admission Fee', 'प्रवेश शुल्क')}</th>
              <th className="py-3 pr-4 font-semibold text-right">{t('Tuition / Month', 'मासिक ट्यूशन')}</th>
              <th className="py-3 pr-4 font-semibold text-right">{t('Activity / Year', 'वार्षिक गतिविधि')}</th>
              <th className="py-3 font-semibold text-right">{t('Transport / Month', 'मासिक बस शुल्क')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {catalog.fees.map((f) => (
              <tr key={f.id}>
                <td className="py-4 pr-4 font-display text-lg font-bold text-[#0F2942]">{f.className}</td>
                <td className="py-4 pr-4 text-[#526074] tabular-nums">{t(f.ageRangeEn, f.ageRangeHi)}</td>
                <td className="py-4 pr-4 text-right font-medium tabular-nums">₹{f.admissionFee.toLocaleString('en-IN')}</td>
                <td className="py-4 pr-4 text-right font-semibold text-[#0369A1] tabular-nums">₹{f.tuitionMonthly.toLocaleString('en-IN')}</td>
                <td className="py-4 pr-4 text-right font-medium tabular-nums">₹{f.activityAnnual.toLocaleString('en-IN')}</td>
                <td className="py-4 text-right font-medium tabular-nums">₹{f.transportMonthly.toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Online Fee Payment Form + Receipt */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={startPayment} className="lg:col-span-7 card-3d-static p-7 sm:p-9 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#0F2942]">{t('Pay Fees Online', 'ऑनलाइन फीस जमा करें')}</h2>
          {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Student Name *', 'बच्चे का नाम *')}</label>
              <input
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Aarav Kumar"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Registered Parent Mobile *', 'पंजीकृत मोबाइल नंबर *')}</label>
              <input
                required
                type="tel"
                maxLength={10}
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="7992367489"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">{t('Class', 'कक्षा')}</label>
            <select
              value={className}
              onChange={(e) => setClassName(e.target.value as SchoolClass)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            >
              {catalog.fees.map((f) => (
                <option key={f.id} value={f.className}>{f.className} (Tuition ₹{f.tuitionMonthly}/mo)</option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm">
              <span className="font-medium text-[#0F2942]">{t('Monthly Tuition Fee (Included)', 'मासिक ट्यूशन फीस (शामिल)')}</span>
              <span className="font-bold tabular-nums">₹{(selectedTier?.tuitionMonthly || 0).toLocaleString('en-IN')}</span>
            </label>
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50 text-sm">
              <span className="flex items-center gap-2.5">
                <input type="checkbox" checked={includeTransport} onChange={(e) => setIncludeTransport(e.target.checked)} className="rounded accent-[#0284C7]" />
                {t('Include Monthly Bus / Transport Fee', 'मासिक बस / ट्रांसपोर्ट फीस जोड़ें')}
              </span>
              <span className="font-semibold tabular-nums">₹{(selectedTier?.transportMonthly || 0).toLocaleString('en-IN')}</span>
            </label>
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50 text-sm">
              <span className="flex items-center gap-2.5">
                <input type="checkbox" checked={includeActivity} onChange={(e) => setIncludeActivity(e.target.checked)} className="rounded accent-[#0284C7]" />
                {t('Include Annual Activity Fee', 'वार्षिक गतिविधि शुल्क जोड़ें')}
              </span>
              <span className="font-semibold tabular-nums">₹{(selectedTier?.activityAnnual || 0).toLocaleString('en-IN')}</span>
            </label>
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50 text-sm">
              <span className="flex items-center gap-2.5">
                <input type="checkbox" checked={includeAdmission} onChange={(e) => setIncludeAdmission(e.target.checked)} className="rounded accent-[#0284C7]" />
                {t('Include One-Time Admission Fee', 'एकबारगी प्रवेश शुल्क जोड़ें')}
              </span>
              <span className="font-semibold tabular-nums">₹{(selectedTier?.admissionFee || 0).toLocaleString('en-IN')}</span>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#526074]">{t('Total Payable (verified by server)', 'कुल देय राशि')}</p>
              <p className="font-display text-3xl font-extrabold text-[#0F2942] tabular-nums">₹{previewTotal.toLocaleString('en-IN')}</p>
            </div>
            <button type="submit" disabled={creating} className="btn-3d-sky px-7 py-3.5 text-sm font-bold disabled:opacity-60">
              {creating ? t('Creating Order...', 'ऑर्डर बन रहा है...') : t('Proceed to Pay', 'भुगतान के लिए आगे बढ़ें')}
            </button>
          </div>
        </form>

        {/* Latest Receipt & Session History */}
        <div className="lg:col-span-5 space-y-6">
          {receipt ? (
            <div className="card-3d-static p-7 bg-[#DCFCE7]/50 space-y-4">
              <div className="flex items-center gap-2.5 text-[#15803D]">
                <CheckCircle2 className="w-6 h-6" />
                <h3 className="font-display text-xl font-bold">{t('Payment Successful!', 'भुगतान सफल रहा!')}</h3>
              </div>
              <div className="text-sm text-[#1E293B] space-y-1.5">
                <p><strong>{t('Receipt No:', 'रसीद संख्या:')}</strong> <span className="tabular-nums">{receipt.receiptNo}</span></p>
                <p><strong>{t('Student:', 'छात्र:')}</strong> {receipt.studentName} ({receipt.className})</p>
                <p><strong>{t('Amount:', 'राशि:')}</strong> <span className="tabular-nums font-bold">₹{receipt.amount.toLocaleString('en-IN')}</span></p>
                <p><strong>{t('Method:', 'माध्यम:')}</strong> {receipt.method}</p>
              </div>
              <button
                type="button"
                onClick={() => downloadFeeReceiptPdf(receipt)}
                className="btn-3d-sky px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                {t('Download PDF Receipt', 'PDF रसीद डाउनलोड करें')}
              </button>
            </div>
          ) : (
            <div className="card-3d-static p-7 bg-[#E0F2FE]/40 space-y-3 text-sm text-[#334155]">
              <ShieldCheck className="w-7 h-7 text-[#0369A1]" />
              <h3 className="font-display text-xl font-bold text-[#0F2942]">{t('Instant Verified Receipts', 'तुरंत प्रमाणित PDF रसीद')}</h3>
              <p>
                {t(
                  'Every fee payment is verified on the server before generating a numbered PDF receipt. All past receipts remain accessible in the Parent Portal.',
                  'हर भुगतान की जांच के तुरंत बाद क्रमांकित PDF रसीद बनती है, जिसे आप पेरेंट पोर्टल में कभी भी देख सकते हैं।',
                )}
              </p>
            </div>
          )}

          {history.length > 0 && (
            <div className="card-3d-static p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#0F2942]">{t('Recent Receipts', 'हालिया रसीदें')}</h3>
              <div className="divide-y divide-slate-100">
                {history.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-semibold text-[#0F2942] tabular-nums">{item.receiptNo}</p>
                      <p className="text-xs text-[#526074]">{item.studentName} · ₹{item.amount}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadFeeReceiptPdf(item)}
                      className="text-xs font-semibold text-[#0369A1] hover:underline"
                    >
                      PDF
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Razorpay-Style Checkout Modal */}
      {pendingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-[#0F2942] text-white p-6 flex items-center justify-between">
              <div>
                <p className="text-xs text-sky-200">Aurevian Crestwood Academy</p>
                <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">₹{pendingOrder.amount.toLocaleString('en-IN')}.00</p>
              </div>
              <button type="button" onClick={() => setPendingOrder(null)} aria-label="Cancel payment" className="text-sky-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <p className="text-xs text-[#526074]">{pendingOrder.feeType} · Order <span className="font-mono">{pendingOrder.orderId}</span></p>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#334155]">{t('Choose Payment Method', 'भुगतान माध्यम चुनें')}</p>
                {[
                  { id: 'UPI' as const, label: 'UPI (PhonePe / GPay / Paytm)', icon: Smartphone },
                  { id: 'Card' as const, label: 'Debit / Credit Card', icon: CreditCard },
                  { id: 'Net Banking' as const, label: 'Net Banking', icon: Landmark },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMethod(opt.id)}
                      className={`w-full p-3.5 rounded-xl border text-left text-sm flex items-center gap-3 transition-colors ${
                        method === opt.id ? 'border-[#0284C7] bg-[#E0F2FE]/55 text-[#0369A1] font-semibold' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {pendingOrder.mode === 'Test' && (
                <p className="text-[11px] text-[#B45309] bg-[#FEF3C7] rounded-xl p-3">
                  Demo checkout active because live Razorpay keys are not set in server secrets yet. No real money will be charged.
                </p>
              )}

              <button
                type="button"
                disabled={verifying}
                onClick={confirmPayment}
                className="w-full btn-3d-sun py-3.5 text-sm font-bold disabled:opacity-60"
              >
                {verifying ? t('Verifying Payment...', 'भुगतान सत्यापित हो रहा है...') : t(`Confirm & Pay ₹${pendingOrder.amount.toLocaleString('en-IN')}`, `₹${pendingOrder.amount.toLocaleString('en-IN')} भुगतान करें`)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
