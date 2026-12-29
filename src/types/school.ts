export const SCHOOL_CLASSES = [
  'Playgroup',
  'Nursery',
  'LKG',
  'UKG',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
] as const;

export type SchoolClass = (typeof SCHOOL_CLASSES)[number];
export type StaffRole = 'Director' | 'Teacher' | 'Accountant';
export type AuthAccountType = 'admin' | 'parent';
export type AdmissionStatus = 'Submitted' | 'Under Review' | 'Approved' | 'Waitlisted';

export interface FeeStructureItem {
  id: string;
  className: SchoolClass;
  ageRangeEn: string;
  ageRangeHi: string;
  admissionFee: number;
  tuitionMonthly: number;
  activityAnnual: number;
  transportMonthly: number;
  dueDateLabel: string;
}

export interface FaqItem {
  id: string;
  category:
    | 'Admission'
    | 'Fees'
    | 'Timings'
    | 'Safety'
    | 'Transport'
    | 'Curriculum'
    | 'Food'
    | 'Parent Communication';
  questionEn: string;
  answerEn: string;
  questionHi: string;
  answerHi: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  body: string;
  audience: 'All' | SchoolClass;
  date: string;
  postedBy: string;
}

export interface HomeworkItem {
  id: string;
  className: SchoolClass;
  subject: string;
  title: string;
  instructions: string;
  dueDate: string;
  postedBy: string;
}

export interface GalleryPhoto {
  id: string;
  album:
    | 'Annual Day'
    | 'Sports Day'
    | 'Holi & Diwali'
    | 'Independence Day'
    | 'Birthday Celebrations'
    | 'Classrooms & Play'
    | 'Art & Craft';
  titleEn: string;
  titleHi: string;
  imageUrl: string;
  date: string;
  classOnly?: SchoolClass;
}

export interface EventItem {
  id: string;
  titleEn: string;
  titleHi: string;
  date: string;
  time: string;
  venue: string;
  category: 'Festival' | 'Sports' | 'PTM' | 'Annual Day' | 'Holiday';
}

export interface TeamMember {
  id: string;
  name: string;
  roleEn: string;
  roleHi: string;
  qualification: string;
  experience: string;
  bioEn: string;
  bioHi: string;
  imageUrl?: string;
  initials: string;
  accent: 'sky' | 'sun' | 'garden' | 'coral';
}

export interface ReviewItem {
  id: string;
  parentName: string;
  childClass: string;
  rating: number;
  date: string;
  textEn: string;
  textHi: string;
}

export interface AdmissionRecord {
  id: string;
  applicationNo: string;
  childName: string;
  dob: string;
  gender: 'Boy' | 'Girl' | 'Other';
  classApplied: SchoolClass;
  fatherName: string;
  motherName: string;
  phone: string;
  email: string;
  address: string;
  previousSchool: string;
  photoPreview: string;
  status: AdmissionStatus;
  submittedAt: string;
  remarks: string;
}

export interface StudentRecord {
  id: string;
  rollNo: string;
  name: string;
  className: SchoolClass;
  dob: string;
  gender: 'Boy' | 'Girl' | 'Other';
  parentName: string;
  parentPhone: string;
  admissionNo: string;
  bloodGroup: string;
  transportRoute: string;
  feeDueAmount: number;
  feeDueDate: string;
}

export interface AttendanceRecord {
  date: string; // YYYY-MM-DD
  className: SchoolClass;
  records: Record<string, 'Present' | 'Absent' | 'Leave'>;
}

export interface PaymentRecord {
  id: string;
  receiptNo: string;
  orderId: string;
  studentId: string;
  studentName: string;
  className: SchoolClass;
  parentPhone: string;
  feeType: string;
  amount: number;
  method: 'UPI' | 'Card' | 'Net Banking' | 'Cash';
  status: 'Paid' | 'Pending';
  paidAt: string;
  mode: 'Live' | 'Test';
}

export interface MessageItem {
  id: string;
  studentId: string;
  studentName: string;
  parentPhone: string;
  senderRole: 'Parent' | 'Teacher' | 'Director';
  senderName: string;
  text: string;
  sentAt: string;
}

export interface EnquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  type: 'Enquiry' | 'School Visit';
  childAge?: string;
  preferredDate?: string;
  preferredTime?: string;
  message: string;
  status: 'New' | 'Contacted' | 'Completed';
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  accountType: AuthAccountType;
  role: string;
  maskedMobile: string;
  device: string;
  action: 'Password Reset' | 'Password Changed' | 'Mobile Updated' | 'Account Locked' | 'Director Claimed';
  details: string;
}
