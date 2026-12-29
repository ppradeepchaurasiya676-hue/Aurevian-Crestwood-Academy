import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  SCHOOL_CLASSES,
  type AdmissionRecord,
  type AttendanceRecord,
  type AuditLogItem,
  type AuthAccountType,
  type EnquiryItem,
  type EventItem,
  type FaqItem,
  type FeeStructureItem,
  type GalleryPhoto,
  type HomeworkItem,
  type MessageItem,
  type NoticeItem,
  type PaymentRecord,
  type ReviewItem,
  type SchoolClass,
  type StaffRole,
  type StudentRecord,
  type TeamMember,
} from './src/types/school';
import {
  INITIAL_ADMISSIONS,
  INITIAL_ATTENDANCE,
  INITIAL_AUDIT_LOGS,
  INITIAL_ENQUIRIES,
  INITIAL_EVENTS,
  INITIAL_FAQS,
  INITIAL_FEES,
  INITIAL_GALLERY,
  INITIAL_HOMEWORK,
  INITIAL_MESSAGES,
  INITIAL_NOTICES,
  INITIAL_PAYMENTS,
  INITIAL_REVIEWS,
  INITIAL_STUDENTS,
  INITIAL_TEAM,
} from './server/seedData';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StaffAccount {
  id: string;
  name: string;
  role: StaffRole;
  primaryMobile: string;
  backupMobile: string;
  email: string;
  passwordHash: string | null;
  sessionVersion: number;
  failedAttempts: number;
  lockedUntil: number;
}

interface ParentAccount {
  id: string;
  name: string;
  mobile: string;
  passwordHash: string | null;
  sessionVersion: number;
  failedAttempts: number;
  lockedUntil: number;
}

interface OtpEntry {
  otpHash: string;
  expiresAt: number;
  used: boolean;
  attempts: number;
  accountType: AuthAccountType;
  accountId: string;
  maskedMobile: string;
}

interface ResetTokenEntry {
  accountType: AuthAccountType;
  accountId: string;
  mobileUsed: string;
  expiresAt: number;
  used: boolean;
}

// ---- Server State (in-memory store with zero plaintext secrets) ----
const fees: FeeStructureItem[] = structuredClone(INITIAL_FEES);
const faqs: FaqItem[] = structuredClone(INITIAL_FAQS);
const notices: NoticeItem[] = structuredClone(INITIAL_NOTICES);
const homework: HomeworkItem[] = structuredClone(INITIAL_HOMEWORK);
const gallery: GalleryPhoto[] = structuredClone(INITIAL_GALLERY);
const events: EventItem[] = structuredClone(INITIAL_EVENTS);
const team: TeamMember[] = structuredClone(INITIAL_TEAM);
const reviews: ReviewItem[] = structuredClone(INITIAL_REVIEWS);
const students: StudentRecord[] = structuredClone(INITIAL_STUDENTS);
const admissions: AdmissionRecord[] = structuredClone(INITIAL_ADMISSIONS);
const attendance: AttendanceRecord[] = structuredClone(INITIAL_ATTENDANCE);
const payments: PaymentRecord[] = structuredClone(INITIAL_PAYMENTS);
const messages: MessageItem[] = structuredClone(INITIAL_MESSAGES);
const enquiries: EnquiryItem[] = structuredClone(INITIAL_ENQUIRIES);
const auditLogs: AuditLogItem[] = structuredClone(INITIAL_AUDIT_LOGS);

// Notification delivery log (server-side; replaces silent drop when SMTP/Twilio unset)
const notificationsLog: Array<{ id: string; channel: string; recipient: string; message: string; sentAt: string }> = [];

// Pending Razorpay-style orders mapped to server-verified amounts
const paymentOrders = new Map<string, { amount: number; studentId: string; studentName: string; className: SchoolClass; parentPhone: string; feeType: string; createdAt: number }>();

const staffAccounts: StaffAccount[] = [
  {
    id: 'staff-director',
    name: 'Mrs. Sunita Verma',
    role: 'Director',
    primaryMobile: sanitizeMobile(process.env.DIRECTOR_MOBILE || '7992367489'),
    backupMobile: sanitizeMobile(process.env.DIRECTOR_BACKUP_MOBILE || ''),
    email: process.env.SCHOOL_NOTIFICATION_EMAIL || 'Unknown',
    passwordHash: null, // Set via ADMIN_PASSCODE env override or one-time first-run claim form
    sessionVersion: 1,
    failedAttempts: 0,
    lockedUntil: 0,
  },
];

const parentAccounts: ParentAccount[] = [
  {
    id: 'parent-7992367489',
    name: 'Pradeep Kumar',
    mobile: '7992367489',
    passwordHash: null, // Parents can sign in via OTP or set password via Forgot/Register flow
    sessionVersion: 1,
    failedAttempts: 0,
    lockedUntil: 0,
  },
  {
    id: 'parent-9835012345',
    name: 'Ramesh Verma',
    mobile: '9835012345',
    passwordHash: null,
    sessionVersion: 1,
    failedAttempts: 0,
    lockedUntil: 0,
  },
];

// OTP stores keyed by `${accountType}:${mobile}`
const otpStore = new Map<string, OtpEntry>();
const otpRateLimit = new Map<string, number[]>(); // timestamps in last hour
const otpCooldown = new Map<string, number>(); // last sent timestamp
const resetTokenStore = new Map<string, ResetTokenEntry>();

// ---- Utility Helpers ----
function sanitizeMobile(val: unknown): string {
  return String(val ?? '').replace(/\D/g, '').slice(-10);
}

function isValidMobile(val: string): boolean {
  return /^[6-9][0-9]{9}$/.test(val);
}

function maskMobile(mobile: string): string {
  if (mobile.length < 4) return '******';
  return `******${mobile.slice(-4)}`;
}

function getDeviceLabel(req: Request): string {
  const ua = String(req.headers['user-agent'] || 'Unknown device');
  if (/android/i.test(ua)) return 'Android Browser';
  if (/iphone|ipad/i.test(ua)) return 'iOS Safari/Browser';
  if (/windows/i.test(ua)) return 'Windows Desktop';
  if (/mac os/i.test(ua)) return 'Mac Desktop';
  if (/linux/i.test(ua)) return 'Linux Desktop';
  return ua.slice(0, 48);
}

function isStrongPassword(password: string): boolean {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

function hasSmsProvider(): boolean {
  return Boolean(
    (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER) ||
      (process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID),
  );
}

function hasRazorpayKeys(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function recordNotification(channel: string, recipient: string, message: string): void {
  notificationsLog.unshift({
    id: `ntf-${crypto.randomUUID().slice(0, 8)}`,
    channel,
    recipient,
    message,
    sentAt: new Date().toISOString(),
  });
  if (notificationsLog.length > 50) notificationsLog.pop();
}

function recordAudit(entry: Omit<AuditLogItem, 'id' | 'timestamp'>): void {
  auditLogs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  if (auditLogs.length > 200) auditLogs.pop();
}

function issueSessionToken(payload: {
  sub: string;
  accountType: AuthAccountType;
  role: StaffRole | 'Parent';
  name: string;
  mobile: string;
  sv: number;
}): string {
  const full = {
    ...payload,
    exp: Date.now() + 8 * 60 * 60 * 1000, // 8h session
  };
  const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

interface VerifiedSession {
  sub: string;
  accountType: AuthAccountType;
  role: StaffRole | 'Parent';
  name: string;
  mobile: string;
  sv: number;
  exp: number;
}

function verifySessionToken(token: string | undefined): VerifiedSession | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as VerifiedSession;
    if (Date.now() > parsed.exp) return null;
    if (parsed.accountType === 'admin') {
      const staff = staffAccounts.find((s) => s.id === parsed.sub);
      if (!staff || staff.sessionVersion !== parsed.sv) return null;
    } else {
      const parent = parentAccounts.find((p) => p.id === parsed.sub);
      if (!parent || parent.sessionVersion !== parsed.sv) return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function requireAuth(allowed?: Array<StaffRole | 'Parent'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : undefined;
    const session = verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: 'Session expired or unauthorized. Please sign in again.' });
      return;
    }
    if (allowed && !allowed.includes(session.role)) {
      res.status(403).json({ error: 'You do not have permission for this action.' });
      return;
    }
    (req as Request & { session?: VerifiedSession }).session = session;
    next();
  };
}

function findStaffByMobile(mobile: string): StaffAccount | undefined {
  return staffAccounts.find((s) => s.primaryMobile === mobile || (s.backupMobile && s.backupMobile === mobile));
}

function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

function hashOtp(otp: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(otp).digest('hex');
}

// Safe string limiter
function cleanStr(val: unknown, max = 300): string {
  return String(val ?? '').trim().slice(0, max);
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

// Security headers (no X-Frame-Options so AI Studio preview iframe works cleanly)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ---- PUBLIC CATALOG ROUTES (no PII) ----
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'aurevian-crestwood-academy' });
});

app.get('/api/public/catalog', (_req, res) => {
  res.json({
    fees,
    faqs,
    notices,
    gallery,
    events,
    team,
    reviews,
    smsConfigured: hasSmsProvider(),
    razorpayConfigured: hasRazorpayKeys(),
  });
});

// Public admission submission
app.post('/api/admissions', (req, res) => {
  const childName = cleanStr(req.body.childName, 100);
  const dob = cleanStr(req.body.dob, 20);
  const gender = ['Boy', 'Girl', 'Other'].includes(req.body.gender) ? req.body.gender : 'Boy';
  const classApplied = (SCHOOL_CLASSES as readonly string[]).includes(req.body.classApplied)
    ? (req.body.classApplied as SchoolClass)
    : 'Nursery';
  const fatherName = cleanStr(req.body.fatherName, 100);
  const motherName = cleanStr(req.body.motherName, 100);
  const phone = sanitizeMobile(req.body.phone);
  const email = cleanStr(req.body.email, 120);
  const address = cleanStr(req.body.address, 300);
  const previousSchool = cleanStr(req.body.previousSchool, 120);
  const rawPhoto = String(req.body.photoPreview || '');
  // Only permit safe image data URLs under 350KB
  const photoPreview = rawPhoto.startsWith('data:image/') && rawPhoto.length < 350_000 ? rawPhoto : '';

  if (!childName || !dob || !fatherName || !isValidMobile(phone) || !address) {
    res.status(400).json({ error: 'Please fill all required fields with a valid 10-digit mobile number.' });
    return;
  }

  const seq = 1001 + admissions.length;
  const applicationNo = `KGES-2026-${seq}`;
  const record: AdmissionRecord = {
    id: `adm-${crypto.randomUUID().slice(0, 8)}`,
    applicationNo,
    childName,
    dob,
    gender,
    classApplied,
    fatherName,
    motherName,
    phone,
    email,
    address,
    previousSchool,
    photoPreview,
    status: 'Submitted',
    submittedAt: new Date().toISOString(),
    remarks: '',
  };
  admissions.unshift(record);

  // Auto-provision parent account so they can track status via mobile + OTP in Parent Portal
  if (!parentAccounts.some((p) => p.mobile === phone)) {
    parentAccounts.push({
      id: `parent-${phone}`,
      name: fatherName || motherName || 'Parent',
      mobile: phone,
      passwordHash: null,
      sessionVersion: 1,
      failedAttempts: 0,
      lockedUntil: 0,
    });
  }

  recordNotification(
    'WhatsApp & Email',
    process.env.SCHOOL_NOTIFICATION_EMAIL || 'Unknown',
    `New Admission ${applicationNo}: ${childName} (${classApplied}) by ${fatherName} (${phone}).`,
  );

  res.status(201).json({
    applicationNo,
    status: record.status,
    submittedAt: record.submittedAt,
  });
});

// Public enquiry / visit booking submission
app.post('/api/enquiries', (req, res) => {
  const name = cleanStr(req.body.name, 100);
  const phone = sanitizeMobile(req.body.phone);
  const email = cleanStr(req.body.email, 120);
  const type = req.body.type === 'School Visit' ? 'School Visit' : 'Enquiry';
  const childAge = cleanStr(req.body.childAge, 40);
  const preferredDate = cleanStr(req.body.preferredDate, 20);
  const preferredTime = cleanStr(req.body.preferredTime, 30);
  const message = cleanStr(req.body.message, 600);

  if (!name || !isValidMobile(phone) || !message) {
    res.status(400).json({ error: 'Please provide your name, valid 10-digit mobile number, and message.' });
    return;
  }

  const item: EnquiryItem = {
    id: `enq-${crypto.randomUUID().slice(0, 8)}`,
    name,
    phone,
    email,
    type,
    childAge,
    preferredDate,
    preferredTime,
    message,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  enquiries.unshift(item);

  recordNotification(
    'WhatsApp & Email',
    process.env.SCHOOL_NOTIFICATION_EMAIL || 'Unknown',
    `New ${type} from ${name} (${phone})${preferredDate ? ` for ${preferredDate} ${preferredTime}` : ''}: ${message}`,
  );

  res.status(201).json({ id: item.id, ok: true });
});

// ---- PUBLIC FEE PAYMENT LOOKUP & RAZORPAY-STYLE CHECKOUT ----
app.post('/api/payments/create-order', (req, res) => {
  const studentName = cleanStr(req.body.studentName, 100);
  const parentPhone = sanitizeMobile(req.body.parentPhone);
  const className = (SCHOOL_CLASSES as readonly string[]).includes(req.body.className)
    ? (req.body.className as SchoolClass)
    : 'Nursery';
  const includeTransport = Boolean(req.body.includeTransport);
  const includeAdmission = Boolean(req.body.includeAdmission);
  const includeActivity = Boolean(req.body.includeActivity);

  if (!studentName || !isValidMobile(parentPhone)) {
    res.status(400).json({ error: 'Please enter the student name and valid 10-digit parent mobile.' });
    return;
  }

  const tier = fees.find((f) => f.className === className);
  if (!tier) {
    res.status(400).json({ error: 'Invalid class selected.' });
    return;
  }

  // Server computes authoritative total — never trusts client amount
  const parts: string[] = [`Tuition (${className})`];
  let amount = tier.tuitionMonthly;
  if (includeTransport) {
    amount += tier.transportMonthly;
    parts.push('Transport');
  }
  if (includeActivity) {
    amount += tier.activityAnnual;
    parts.push('Annual Activity');
  }
  if (includeAdmission) {
    amount += tier.admissionFee;
    parts.push('Admission');
  }

  const orderId = `order_${hasRazorpayKeys() ? 'rzp' : 'test'}_${crypto.randomBytes(6).toString('hex')}`;
  const matchedStudent = students.find(
    (s) => s.parentPhone === parentPhone || s.name.toLowerCase() === studentName.toLowerCase(),
  );

  paymentOrders.set(orderId, {
    amount,
    studentId: matchedStudent?.id || `EXT-${parentPhone.slice(-4)}`,
    studentName,
    className,
    parentPhone,
    feeType: parts.join(' + '),
    createdAt: Date.now(),
  });

  res.json({
    orderId,
    amount,
    currency: 'INR',
    feeType: parts.join(' + '),
    mode: hasRazorpayKeys() ? 'Live' : 'Test',
    keyId: process.env.RAZORPAY_KEY_ID || '',
  });
});

app.post('/api/payments/verify', (req, res) => {
  const orderId = cleanStr(req.body.orderId, 80);
  const method = ['UPI', 'Card', 'Net Banking'].includes(req.body.method) ? req.body.method : 'UPI';
  const order = paymentOrders.get(orderId);
  if (!order) {
    res.status(400).json({ error: 'Order not found or expired.' });
    return;
  }

  // Verify Razorpay HMAC signature when live secrets are configured
  if (hasRazorpayKeys() && process.env.RAZORPAY_KEY_SECRET) {
    const paymentId = cleanStr(req.body.razorpayPaymentId, 80);
    const signature = cleanStr(req.body.razorpaySignature, 160);
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
    if (signature !== expected) {
      res.status(400).json({ error: 'Payment signature verification failed.' });
      return;
    }
  }

  paymentOrders.delete(orderId);
  const receiptSeq = 500 + payments.length;
  const receipt: PaymentRecord = {
    id: `pay-${crypto.randomUUID().slice(0, 8)}`,
    receiptNo: `REC-2026-${String(receiptSeq).padStart(4, '0')}`,
    orderId,
    studentId: order.studentId,
    studentName: order.studentName,
    className: order.className,
    parentPhone: order.parentPhone,
    feeType: order.feeType,
    amount: order.amount,
    method,
    status: 'Paid',
    paidAt: new Date().toISOString(),
    mode: hasRazorpayKeys() ? 'Live' : 'Test',
  };
  payments.unshift(receipt);

  // Reduce pending due on matched student
  const stu = students.find((s) => s.id === order.studentId);
  if (stu) {
    stu.feeDueAmount = Math.max(0, stu.feeDueAmount - order.amount);
  }

  recordNotification('SMS/WhatsApp', order.parentPhone, `Fee receipt ${receipt.receiptNo} of Rs. ${order.amount} received for ${order.studentName}.`);

  res.status(201).json({ payment: receipt });
});

// ---- AUTHENTICATION ROUTES ----
app.get('/api/auth/setup-status', (_req, res) => {
  const director = staffAccounts.find((s) => s.role === 'Director');
  const envOverride = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  res.json({
    needsDirectorSetup: !envOverride && !director?.passwordHash,
    envOverrideActive: envOverride,
    smsConfigured: hasSmsProvider(),
  });
});

// First-run Director account claim (locks itself immediately once claimed)
app.post('/api/auth/claim-director', async (req, res) => {
  const director = staffAccounts.find((s) => s.role === 'Director');
  if (!director) {
    res.status(500).json({ error: 'Director profile missing.' });
    return;
  }
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    res.status(409).json({ error: 'Director passcode is already managed via server environment settings.' });
    return;
  }
  if (director.passwordHash) {
    res.status(409).json({ error: 'Director account has already been set up. Please sign in or use Forgot Password.' });
    return;
  }

  const primaryMobile = sanitizeMobile(req.body.primaryMobile);
  const backupMobile = sanitizeMobile(req.body.backupMobile);
  const password = String(req.body.password || '');

  if (!isValidMobile(primaryMobile)) {
    res.status(400).json({ error: 'Enter a valid 10-digit primary mobile number.' });
    return;
  }
  if (backupMobile && (!isValidMobile(backupMobile) || backupMobile === primaryMobile)) {
    res.status(400).json({ error: 'Backup mobile must be a different valid 10-digit number.' });
    return;
  }
  if (!isStrongPassword(password)) {
    res.status(400).json({ error: 'Password must be at least 8 characters with a letter, a number, and a special character.' });
    return;
  }

  director.primaryMobile = primaryMobile;
  director.backupMobile = backupMobile;
  director.passwordHash = await bcrypt.hash(password, 10);
  director.sessionVersion += 1;

  recordAudit({
    accountType: 'admin',
    role: 'Director',
    maskedMobile: maskMobile(primaryMobile),
    device: getDeviceLabel(req),
    action: 'Director Claimed',
    details: 'Initial Director password and recovery mobile numbers configured.',
  });

  const token = issueSessionToken({
    sub: director.id,
    accountType: 'admin',
    role: director.role,
    name: director.name,
    mobile: director.primaryMobile,
    sv: director.sessionVersion,
  });

  res.json({
    token,
    user: {
      id: director.id,
      name: director.name,
      role: director.role,
      primaryMobile: director.primaryMobile,
      backupMobile: director.backupMobile,
      email: director.email,
    },
  });
});

// Admin / Staff Password Login
app.post('/api/auth/admin/login', async (req, res) => {
  const mobile = sanitizeMobile(req.body.mobile);
  const password = String(req.body.password || '');
  if (!isValidMobile(mobile) || !password) {
    res.status(400).json({ error: 'Enter a valid 10-digit mobile number and password.' });
    return;
  }

  const staff = findStaffByMobile(mobile);
  if (!staff) {
    res.status(401).json({ error: 'Invalid mobile number or password.' });
    return;
  }

  if (Date.now() < staff.lockedUntil) {
    const mins = Math.ceil((staff.lockedUntil - Date.now()) / 60000);
    res.status(423).json({ error: `Account temporarily locked due to repeated failed attempts. Try again in ${mins} min.` });
    return;
  }

  // Env ADMIN_PASSCODE always overrides claimed hash for Director
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  let ok = false;
  if (staff.role === 'Director' && envPass) {
    const a = Buffer.from(password);
    const b = Buffer.from(envPass);
    ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  } else if (staff.passwordHash) {
    ok = await bcrypt.compare(password, staff.passwordHash);
  } else {
    res.status(403).json({ error: 'Director account setup is required first.' });
    return;
  }

  if (!ok) {
    staff.failedAttempts += 1;
    if (staff.failedAttempts >= 5) {
      staff.lockedUntil = Date.now() + 15 * 60 * 1000;
      staff.failedAttempts = 0;
      recordAudit({
        accountType: 'admin',
        role: staff.role,
        maskedMobile: maskMobile(mobile),
        device: getDeviceLabel(req),
        action: 'Account Locked',
        details: 'Locked for 15 minutes after 5 failed password attempts.',
      });
    }
    res.status(401).json({ error: 'Invalid mobile number or password.' });
    return;
  }

  staff.failedAttempts = 0;
  staff.lockedUntil = 0;
  const token = issueSessionToken({
    sub: staff.id,
    accountType: 'admin',
    role: staff.role,
    name: staff.name,
    mobile: staff.primaryMobile,
    sv: staff.sessionVersion,
  });

  res.json({
    token,
    user: {
      id: staff.id,
      name: staff.name,
      role: staff.role,
      primaryMobile: staff.primaryMobile,
      backupMobile: staff.backupMobile,
      email: staff.email,
    },
  });
});

// Parent Login via Password
app.post('/api/auth/parent/login-password', async (req, res) => {
  const mobile = sanitizeMobile(req.body.mobile);
  const password = String(req.body.password || '');
  if (!isValidMobile(mobile) || !password) {
    res.status(400).json({ error: 'Enter your registered 10-digit mobile number and password.' });
    return;
  }

  const parent = parentAccounts.find((p) => p.mobile === mobile);
  if (!parent || !parent.passwordHash) {
    res.status(401).json({ error: 'Invalid mobile number or password. First-time parents can sign in with OTP.' });
    return;
  }
  if (Date.now() < parent.lockedUntil) {
    const mins = Math.ceil((parent.lockedUntil - Date.now()) / 60000);
    res.status(423).json({ error: `Account temporarily locked. Please retry in ${mins} min.` });
    return;
  }

  const ok = await bcrypt.compare(password, parent.passwordHash);
  if (!ok) {
    parent.failedAttempts += 1;
    if (parent.failedAttempts >= 5) {
      parent.lockedUntil = Date.now() + 15 * 60 * 1000;
      parent.failedAttempts = 0;
    }
    res.status(401).json({ error: 'Invalid mobile number or password.' });
    return;
  }

  parent.failedAttempts = 0;
  const token = issueSessionToken({
    sub: parent.id,
    accountType: 'parent',
    role: 'Parent',
    name: parent.name,
    mobile: parent.mobile,
    sv: parent.sessionVersion,
  });
  res.json({ token, user: { id: parent.id, name: parent.name, role: 'Parent', mobile: parent.mobile } });
});

// Parent Direct OTP Request (for passwordless mobile + OTP sign-in)
app.post('/api/auth/parent/request-otp', (req, res) => {
  const mobile = sanitizeMobile(req.body.mobile);
  if (!isValidMobile(mobile)) {
    res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
    return;
  }

  const key = `parent-login:${mobile}`;
  const last = otpCooldown.get(key) || 0;
  if (Date.now() - last < 45_000) {
    const wait = Math.ceil((45_000 - (Date.now() - last)) / 1000);
    res.status(429).json({ error: `Please wait ${wait}s before requesting another OTP.` });
    return;
  }

  const parent = parentAccounts.find((p) => p.mobile === mobile);
  otpCooldown.set(key, Date.now());

  if (!parent) {
    res.json({ message: 'If this mobile number is registered with the school, an OTP has been sent.', smsConfigured: hasSmsProvider() });
    return;
  }

  const otp = generateSixDigitOtp();
  otpStore.set(key, {
    otpHash: hashOtp(otp),
    expiresAt: Date.now() + 5 * 60 * 1000,
    used: false,
    attempts: 0,
    accountType: 'parent',
    accountId: parent.id,
    maskedMobile: maskMobile(mobile),
  });

  recordNotification('SMS OTP', maskMobile(mobile), `Aurevian Crestwood Academy Parent Portal OTP generated (expires in 5 min).`);

  res.json({
    message: 'If this mobile number is registered with the school, an OTP has been sent.',
    smsConfigured: hasSmsProvider(),
    previewOtp: hasSmsProvider() ? undefined : otp,
  });
});

app.post('/api/auth/parent/verify-otp', (req, res) => {
  const mobile = sanitizeMobile(req.body.mobile);
  const otp = String(req.body.otp || '').trim();
  const key = `parent-login:${mobile}`;
  const entry = otpStore.get(key);
  if (!entry || entry.used || Date.now() > entry.expiresAt) {
    res.status(400).json({ error: 'OTP expired or invalid. Please request a new one.' });
    return;
  }
  if (entry.attempts >= 5) {
    otpStore.delete(key);
    res.status(429).json({ error: 'Too many incorrect attempts. Please request a new OTP.' });
    return;
  }
  if (hashOtp(otp) !== entry.otpHash) {
    entry.attempts += 1;
    res.status(400).json({ error: `Incorrect OTP. ${5 - entry.attempts} attempt(s) left.` });
    return;
  }

  entry.used = true;
  otpStore.delete(key);
  const parent = parentAccounts.find((p) => p.id === entry.accountId);
  if (!parent) {
    res.status(400).json({ error: 'Account not found.' });
    return;
  }

  const token = issueSessionToken({
    sub: parent.id,
    accountType: 'parent',
    role: 'Parent',
    name: parent.name,
    mobile: parent.mobile,
    sv: parent.sessionVersion,
  });
  res.json({ token, user: { id: parent.id, name: parent.name, role: 'Parent', mobile: parent.mobile } });
});

// ---- FORGOT PASSWORD OTP FLOW (Shared Secure Architecture for Admin & Parent) ----
const GENERIC_OTP_MSG = 'If this number is registered, an OTP has been sent.';

app.post('/api/auth/forgot/request-otp', (req, res) => {
  const mobile = sanitizeMobile(req.body.mobile);
  const accountType: AuthAccountType = req.body.accountType === 'parent' ? 'parent' : 'admin';

  if (!isValidMobile(mobile)) {
    res.status(400).json({ error: 'Please enter a valid 10-digit registered mobile number.' });
    return;
  }

  const rateKey = `${accountType}:${mobile}:${req.ip}`;
  const now = Date.now();
  const recent = (otpRateLimit.get(rateKey) || []).filter((t) => now - t < 60 * 60 * 1000);
  if (recent.length >= 5) {
    res.status(429).json({ error: 'Maximum OTP requests per hour reached. Please try again later.' });
    return;
  }

  const cooldownKey = `forgot:${accountType}:${mobile}`;
  const lastSent = otpCooldown.get(cooldownKey) || 0;
  if (now - lastSent < 45_000) {
    const wait = Math.ceil((45_000 - (now - lastSent)) / 1000);
    res.status(429).json({ error: `Please wait ${wait} seconds before requesting another OTP.` });
    return;
  }

  recent.push(now);
  otpRateLimit.set(rateKey, recent);
  otpCooldown.set(cooldownKey, now);

  const account =
    accountType === 'admin'
      ? findStaffByMobile(mobile)
      : parentAccounts.find((p) => p.mobile === mobile);

  // Enumeration protection: identical response even when mobile is NOT registered
  if (!account) {
    res.json({ message: GENERIC_OTP_MSG, cooldownSeconds: 45, smsConfigured: hasSmsProvider() });
    return;
  }

  const otp = generateSixDigitOtp();
  otpStore.set(cooldownKey, {
    otpHash: hashOtp(otp),
    expiresAt: now + 5 * 60 * 1000, // 5-minute TTL
    used: false,
    attempts: 0,
    accountType,
    accountId: account.id,
    maskedMobile: maskMobile(mobile),
  });

  recordNotification('SMS/WhatsApp OTP', maskMobile(mobile), `Password reset OTP dispatched for ${accountType} account (valid 5 min, single-use).`);

  res.json({
    message: GENERIC_OTP_MSG,
    cooldownSeconds: 45,
    smsConfigured: hasSmsProvider(),
    previewOtp: hasSmsProvider() ? undefined : otp,
  });
});

app.post('/api/auth/forgot/verify-otp', (req, res) => {
  const mobile = sanitizeMobile(req.body.mobile);
  const accountType: AuthAccountType = req.body.accountType === 'parent' ? 'parent' : 'admin';
  const otp = String(req.body.otp || '').trim();
  const key = `forgot:${accountType}:${mobile}`;
  const entry = otpStore.get(key);

  if (!/^[0-9]{6}$/.test(otp)) {
    res.status(400).json({ error: 'Please enter the 6-digit numeric OTP.' });
    return;
  }

  if (!entry || entry.used || Date.now() > entry.expiresAt) {
    res.status(400).json({ error: 'OTP has expired or is invalid. Please request a new OTP.' });
    return;
  }

  if (entry.attempts >= 5) {
    otpStore.delete(key);
    res.status(429).json({ error: 'Maximum wrong attempts exceeded. This OTP has been invalidated.' });
    return;
  }

  if (hashOtp(otp) !== entry.otpHash) {
    entry.attempts += 1;
    const remaining = 5 - entry.attempts;
    if (remaining <= 0) {
      otpStore.delete(key);
      res.status(429).json({ error: 'Maximum wrong attempts exceeded. Please request a new OTP.' });
      return;
    }
    res.status(400).json({ error: `Incorrect OTP. ${remaining} attempt(s) remaining.` });
    return;
  }

  // Single-use OTP consumed immediately
  entry.used = true;
  otpStore.delete(key);

  const resetToken = crypto.randomBytes(24).toString('base64url');
  resetTokenStore.set(resetToken, {
    accountType,
    accountId: entry.accountId,
    mobileUsed: mobile,
    expiresAt: Date.now() + 5 * 60 * 1000,
    used: false,
  });

  res.json({ resetToken, verified: true });
});

app.post('/api/auth/forgot/reset-password', async (req, res) => {
  const resetToken = String(req.body.resetToken || '');
  const newPassword = String(req.body.newPassword || '');
  const confirmPassword = String(req.body.confirmPassword || '');

  const record = resetTokenStore.get(resetToken);
  if (!record || record.used || Date.now() > record.expiresAt) {
    res.status(400).json({ error: 'Reset session expired. Please verify your mobile OTP again.' });
    return;
  }
  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: 'New password and confirm password do not match.' });
    return;
  }
  if (!isStrongPassword(newPassword)) {
    res.status(400).json({ error: 'Password must be at least 8 characters and include a letter, a number, and a special character.' });
    return;
  }

  const hash = await bcrypt.hash(newPassword, 10);
  record.used = true;
  resetTokenStore.delete(resetToken);

  if (record.accountType === 'admin') {
    const staff = staffAccounts.find((s) => s.id === record.accountId);
    if (!staff) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    staff.passwordHash = hash;
    staff.sessionVersion += 1; // Revokes ALL active sessions everywhere!
    staff.failedAttempts = 0;
    staff.lockedUntil = 0;

    recordAudit({
      accountType: 'admin',
      role: staff.role,
      maskedMobile: maskMobile(record.mobileUsed),
      device: getDeviceLabel(req),
      action: 'Password Reset',
      details: 'Password reset via single-use OTP. All prior sessions revoked.',
    });

    recordNotification(
      'SMS & Email',
      maskMobile(record.mobileUsed),
      "Your Aurevian Crestwood Academy password was changed. If this wasn't you, contact support immediately.",
    );
  } else {
    const parent = parentAccounts.find((p) => p.id === record.accountId);
    if (!parent) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    parent.passwordHash = hash;
    parent.sessionVersion += 1;
    parent.failedAttempts = 0;
    parent.lockedUntil = 0;

    recordAudit({
      accountType: 'parent',
      role: 'Parent',
      maskedMobile: maskMobile(record.mobileUsed),
      device: getDeviceLabel(req),
      action: 'Password Reset',
      details: 'Parent portal password reset via OTP. All prior sessions revoked.',
    });

    recordNotification(
      'SMS',
      maskMobile(record.mobileUsed),
      "Your Aurevian Crestwood Academy Parent Portal password was changed. If this wasn't you, contact school support immediately.",
    );
  }

  res.json({
    ok: true,
    message: 'Password changed successfully. All older sessions have been signed out.',
  });
});

// ---- PARENT PORTAL PROTECTED ROUTES ----
app.get('/api/parent/dashboard', requireAuth(['Parent']), (req, res) => {
  const session = (req as Request & { session?: VerifiedSession }).session!;
  const myChildren = students.filter((s) => s.parentPhone === session.mobile);
  const myAdmissions = admissions.filter((a) => a.phone === session.mobile);
  const myPayments = payments.filter((p) => p.parentPhone === session.mobile);
  const myClasses = new Set(myChildren.map((c) => c.className));
  const myNotices = notices.filter((n) => n.audience === 'All' || myClasses.has(n.audience));
  const myHomework = homework.filter((h) => myClasses.has(h.className));
  const myMessages = messages.filter((m) => m.parentPhone === session.mobile);
  const myAttendance = myChildren.map((c) => {
    const days = attendance.filter((a) => a.className === c.className && a.records[c.id]);
    const present = days.filter((a) => a.records[c.id] === 'Present').length;
    return {
      studentId: c.id,
      studentName: c.name,
      totalDays: days.length,
      presentDays: present,
      history: days.map((d) => ({ date: d.date, status: d.records[c.id] })),
    };
  });
  const classGallery = gallery.filter((g) => !g.classOnly || myClasses.has(g.classOnly));

  res.json({
    parent: { name: session.name, mobile: session.mobile },
    children: myChildren,
    admissions: myAdmissions,
    payments: myPayments,
    notices: myNotices,
    homework: myHomework,
    events,
    gallery: classGallery,
    messages: myMessages,
    attendance: myAttendance,
  });
});

app.post('/api/parent/messages', requireAuth(['Parent']), (req, res) => {
  const session = (req as Request & { session?: VerifiedSession }).session!;
  const text = cleanStr(req.body.text, 600);
  const studentId = cleanStr(req.body.studentId, 60);
  if (!text) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }
  const child = students.find((s) => s.id === studentId && s.parentPhone === session.mobile) || students.find((s) => s.parentPhone === session.mobile);
  const msg: MessageItem = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    studentId: child?.id || 'general',
    studentName: child?.name || session.name,
    parentPhone: session.mobile,
    senderRole: 'Parent',
    senderName: session.name,
    text,
    sentAt: new Date().toISOString(),
  };
  messages.push(msg);
  res.status(201).json({ message: msg });
});

// ---- ADMIN PANEL PROTECTED ROUTES (RBAC: Director, Teacher, Accountant) ----
app.get('/api/admin/dashboard', requireAuth(['Director', 'Teacher', 'Accountant']), (req, res) => {
  const session = (req as Request & { session?: VerifiedSession }).session!;
  const staff = staffAccounts.find((s) => s.id === session.sub);
  res.json({
    user: {
      id: session.sub,
      name: session.name,
      role: session.role,
      primaryMobile: staff?.primaryMobile || '',
      backupMobile: staff?.backupMobile || '',
      email: staff?.email || '',
    },
    admissions,
    students,
    attendance,
    fees,
    payments,
    notices,
    homework,
    gallery,
    events,
    faqs,
    messages,
    enquiries,
    auditLogs: session.role === 'Director' ? auditLogs : [],
    notificationsLog: session.role === 'Director' ? notificationsLog : [],
    staffList:
      session.role === 'Director'
        ? staffAccounts.map((s) => ({
            id: s.id,
            name: s.name,
            role: s.role,
            primaryMobile: s.primaryMobile,
            backupMobile: s.backupMobile,
            hasPassword: Boolean(s.passwordHash),
          }))
        : [],
  });
});

app.patch('/api/admin/admissions/:id', requireAuth(['Director']), (req, res) => {
  const item = admissions.find((a) => a.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Admission record not found.' });
    return;
  }
  const status = req.body.status;
  if (!['Submitted', 'Under Review', 'Approved', 'Waitlisted'].includes(status)) {
    res.status(400).json({ error: 'Invalid admission status.' });
    return;
  }
  item.status = status;
  item.remarks = cleanStr(req.body.remarks, 240);

  // Automatically enroll student upon Director approval
  if (status === 'Approved' && !students.some((s) => s.admissionNo === item.applicationNo)) {
    const rollIdx = students.filter((s) => s.className === item.classApplied).length + 1;
    const feeTier = fees.find((f) => f.className === item.classApplied);
    students.unshift({
      id: `stu-${crypto.randomUUID().slice(0, 6)}`,
      rollNo: `${item.classApplied.slice(0, 3).toUpperCase()}-${String(rollIdx).padStart(2, '0')}`,
      name: item.childName,
      className: item.classApplied,
      dob: item.dob,
      gender: item.gender,
      parentName: item.fatherName || item.motherName,
      parentPhone: item.phone,
      admissionNo: item.applicationNo,
      bloodGroup: 'Pending',
      transportRoute: 'To be confirmed',
      feeDueAmount: feeTier?.tuitionMonthly || 0,
      feeDueDate: '2027-01-10',
    });
  }

  recordNotification('SMS/WhatsApp', item.phone, `Admission ${item.applicationNo} for ${item.childName} is now: ${status}.`);
  res.json({ admission: item, students });
});

app.post('/api/admin/attendance', requireAuth(['Director', 'Teacher']), (req, res) => {
  const date = cleanStr(req.body.date, 20);
  const className = req.body.className as SchoolClass;
  const records = req.body.records as Record<string, 'Present' | 'Absent' | 'Leave'>;
  if (!date || !(SCHOOL_CLASSES as readonly string[]).includes(className) || !records || typeof records !== 'object') {
    res.status(400).json({ error: 'Invalid attendance payload.' });
    return;
  }
  const existing = attendance.find((a) => a.date === date && a.className === className);
  if (existing) {
    existing.records = { ...existing.records, ...records };
  } else {
    attendance.unshift({ date, className, records });
  }
  res.json({ ok: true, attendance });
});

app.put('/api/admin/fees/:id', requireAuth(['Director', 'Accountant']), (req, res) => {
  const tier = fees.find((f) => f.id === req.params.id);
  if (!tier) {
    res.status(404).json({ error: 'Fee class not found.' });
    return;
  }
  const admissionFee = Math.max(0, Number(req.body.admissionFee) || 0);
  const tuitionMonthly = Math.max(0, Number(req.body.tuitionMonthly) || 0);
  const activityAnnual = Math.max(0, Number(req.body.activityAnnual) || 0);
  const transportMonthly = Math.max(0, Number(req.body.transportMonthly) || 0);
  tier.admissionFee = admissionFee;
  tier.tuitionMonthly = tuitionMonthly;
  tier.activityAnnual = activityAnnual;
  tier.transportMonthly = transportMonthly;
  res.json({ fee: tier, fees });
});

app.post('/api/admin/notices', requireAuth(['Director', 'Teacher']), (req, res) => {
  const session = (req as Request & { session?: VerifiedSession }).session!;
  const title = cleanStr(req.body.title, 160);
  const body = cleanStr(req.body.body, 1200);
  const audience = (req.body.audience === 'All' || (SCHOOL_CLASSES as readonly string[]).includes(req.body.audience))
    ? req.body.audience
    : 'All';
  if (!title || !body) {
    res.status(400).json({ error: 'Title and message body are required.' });
    return;
  }
  const item: NoticeItem = {
    id: `not-${crypto.randomUUID().slice(0, 8)}`,
    title,
    body,
    audience,
    date: new Date().toISOString().slice(0, 10),
    postedBy: `${session.name} (${session.role})`,
  };
  notices.unshift(item);
  res.status(201).json({ notice: item, notices });
});

app.post('/api/admin/homework', requireAuth(['Director', 'Teacher']), (req, res) => {
  const session = (req as Request & { session?: VerifiedSession }).session!;
  const className = req.body.className as SchoolClass;
  const subject = cleanStr(req.body.subject, 80);
  const title = cleanStr(req.body.title, 160);
  const instructions = cleanStr(req.body.instructions, 600);
  const dueDate = cleanStr(req.body.dueDate, 20) || new Date().toISOString().slice(0, 10);
  if (!(SCHOOL_CLASSES as readonly string[]).includes(className) || !subject || !title) {
    res.status(400).json({ error: 'Class, subject, and title are required.' });
    return;
  }
  const item: HomeworkItem = {
    id: `hw-${crypto.randomUUID().slice(0, 8)}`,
    className,
    subject,
    title,
    instructions,
    dueDate,
    postedBy: session.name,
  };
  homework.unshift(item);
  res.status(201).json({ item, homework });
});

app.post('/api/admin/gallery', requireAuth(['Director', 'Teacher']), (req, res) => {
  const titleEn = cleanStr(req.body.titleEn, 140);
  const titleHi = cleanStr(req.body.titleHi, 140) || titleEn;
  const album = cleanStr(req.body.album, 60) as GalleryPhoto['album'];
  const imageUrl = cleanStr(req.body.imageUrl, 500);
  if (!titleEn || (!imageUrl.startsWith('https://') && !imageUrl.startsWith('/src/assets/images/'))) {
    res.status(400).json({ error: 'Provide a title and a safe https:// or school asset image URL.' });
    return;
  }
  const item: GalleryPhoto = {
    id: `gal-${crypto.randomUUID().slice(0, 8)}`,
    album: album || 'Classrooms & Play',
    titleEn,
    titleHi,
    imageUrl,
    date: new Date().toISOString().slice(0, 10),
  };
  gallery.unshift(item);
  res.status(201).json({ item, gallery });
});

app.post('/api/admin/faqs', requireAuth(['Director']), (req, res) => {
  const category = cleanStr(req.body.category, 40) as FaqItem['category'];
  const questionEn = cleanStr(req.body.questionEn, 240);
  const answerEn = cleanStr(req.body.answerEn, 1000);
  const questionHi = cleanStr(req.body.questionHi, 240) || questionEn;
  const answerHi = cleanStr(req.body.answerHi, 1000) || answerEn;
  if (!questionEn || !answerEn) {
    res.status(400).json({ error: 'Question and answer are required.' });
    return;
  }
  const item: FaqItem = {
    id: `faq-${crypto.randomUUID().slice(0, 8)}`,
    category: category || 'Admission',
    questionEn,
    answerEn,
    questionHi,
    answerHi,
  };
  faqs.push(item);
  res.status(201).json({ item, faqs });
});

app.post('/api/admin/messages/reply', requireAuth(['Director', 'Teacher']), (req, res) => {
  const session = (req as Request & { session?: VerifiedSession }).session!;
  const studentId = cleanStr(req.body.studentId, 60);
  const parentPhone = sanitizeMobile(req.body.parentPhone);
  const studentName = cleanStr(req.body.studentName, 100);
  const text = cleanStr(req.body.text, 600);
  if (!text || !isValidMobile(parentPhone)) {
    res.status(400).json({ error: 'Valid recipient and reply text are required.' });
    return;
  }
  const msg: MessageItem = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    studentId,
    studentName,
    parentPhone,
    senderRole: session.role === 'Director' ? 'Director' : 'Teacher',
    senderName: session.name,
    text,
    sentAt: new Date().toISOString(),
  };
  messages.push(msg);
  res.status(201).json({ message: msg, messages });
});

app.patch('/api/admin/enquiries/:id', requireAuth(['Director', 'Accountant']), (req, res) => {
  const item = enquiries.find((e) => e.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  if (!['New', 'Contacted', 'Completed'].includes(req.body.status)) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  item.status = req.body.status;
  res.json({ enquiry: item, enquiries });
});

// Director creates Teacher / Accountant accounts with bcrypt password hashes
app.post('/api/admin/staff', requireAuth(['Director']), async (req, res) => {
  const name = cleanStr(req.body.name, 80);
  const role: StaffRole = req.body.role === 'Accountant' ? 'Accountant' : 'Teacher';
  const primaryMobile = sanitizeMobile(req.body.primaryMobile);
  const password = String(req.body.password || '');
  if (!name || !isValidMobile(primaryMobile) || !isStrongPassword(password)) {
    res.status(400).json({ error: 'Provide name, valid 10-digit mobile, and strong password (8+ chars, letter, number, symbol).' });
    return;
  }
  if (findStaffByMobile(primaryMobile)) {
    res.status(409).json({ error: 'That mobile number is already linked to a staff account.' });
    return;
  }
  const hash = await bcrypt.hash(password, 10);
  const created: StaffAccount = {
    id: `staff-${crypto.randomUUID().slice(0, 6)}`,
    name,
    role,
    primaryMobile,
    backupMobile: '',
    email: '',
    passwordHash: hash,
    sessionVersion: 1,
    failedAttempts: 0,
    lockedUntil: 0,
  };
  staffAccounts.push(created);
  res.status(201).json({
    staff: {
      id: created.id,
      name: created.name,
      role: created.role,
      primaryMobile: created.primaryMobile,
      backupMobile: created.backupMobile,
      hasPassword: true,
    },
  });
});

// Director Security: Update Primary / Backup Mobile Number (requires current password check!)
app.post('/api/admin/security/update-mobiles', requireAuth(['Director']), async (req, res) => {
  const session = (req as Request & { session?: VerifiedSession }).session!;
  const director = staffAccounts.find((s) => s.id === session.sub);
  if (!director) {
    res.status(404).json({ error: 'Director account not found.' });
    return;
  }

  const currentPassword = String(req.body.currentPassword || '');
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  let ok = false;
  if (envPass) {
    const a = Buffer.from(currentPassword);
    const b = Buffer.from(envPass);
    ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  } else if (director.passwordHash) {
    ok = await bcrypt.compare(currentPassword, director.passwordHash);
  }
  if (!ok) {
    res.status(401).json({ error: 'Current password is incorrect. Mobile numbers were not changed.' });
    return;
  }

  const primaryMobile = sanitizeMobile(req.body.primaryMobile);
  const backupMobile = sanitizeMobile(req.body.backupMobile);
  if (!isValidMobile(primaryMobile)) {
    res.status(400).json({ error: 'Enter a valid 10-digit primary mobile number.' });
    return;
  }
  if (backupMobile && (!isValidMobile(backupMobile) || backupMobile === primaryMobile)) {
    res.status(400).json({ error: 'Backup mobile must be a different valid 10-digit number.' });
    return;
  }

  director.primaryMobile = primaryMobile;
  director.backupMobile = backupMobile;

  recordAudit({
    accountType: 'admin',
    role: 'Director',
    maskedMobile: maskMobile(primaryMobile),
    device: getDeviceLabel(req),
    action: 'Mobile Updated',
    details: `Primary (${maskMobile(primaryMobile)})${backupMobile ? ` & backup (${maskMobile(backupMobile)})` : ''} updated after password verification.`,
  });

  res.json({
    ok: true,
    primaryMobile: director.primaryMobile,
    backupMobile: director.backupMobile,
  });
});

// ---- API 404 & ERROR HANDLING ----
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }
  console.error('Server error:', err?.message || err);
  if (!res.headersSent) {
    res.status(err?.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
      error: 'An unexpected server error occurred. Please try again.',
    });
  }
});

function readCliFlag(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const prefixed = process.argv.find((arg) => arg.startsWith(`${flag}=`));
  return prefixed ? prefixed.slice(flag.length + 1) : undefined;
}

// ---- VITE DEV MIDDLEWARE / PRODUCTION STATIC ----
async function startServer() {
  const listenPort = Number(readCliFlag('--port')) || PORT;
  const listenHost = readCliFlag('--host') || '0.0.0.0';
  let viteServer: Awaited<ReturnType<typeof createViteServer>> | null = null;

  if (process.env.NODE_ENV !== 'production') {
    viteServer = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const httpServer = app.listen(listenPort, listenHost, () => {
    console.log(`Aurevian Crestwood Academy server running on http://localhost:${listenPort}`);
  });

  httpServer.on('error', (err: NodeJS.ErrnoException) => {
    console.error('HTTP server failed to bind:', err.code, err.message);
    process.exit(1);
  });

  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}, shutting down server cleanly...`);
    try {
      await viteServer?.close();
    } catch {
      // Ignore Vite close errors during shutdown
    }
    httpServer.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 3000).unref();
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
