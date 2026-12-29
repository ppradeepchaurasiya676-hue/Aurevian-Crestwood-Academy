import { useLanguage } from '../contexts/LanguageContext';
import { SCHOOL_INFO } from '../lib/pdf';

export function PrivacyPage() {
  const { t } = useLanguage();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
      <h1 className="font-display text-4xl font-extrabold text-[#0F2942]">
        {t('Privacy Policy & Child Data Protection', 'गोपनीयता नीति एवं बाल डेटा सुरक्षा')}
      </h1>
      <div className="card-3d-static p-8 space-y-5 text-sm leading-relaxed text-[#475569]">
        <p>
          <strong>{SCHOOL_INFO.nameEn}</strong> ({SCHOOL_INFO.address}) respects the privacy and safety of every child and family. We collect only essential admission, attendance, communication, and billing details.
        </p>
        <h2 className="font-display text-xl font-bold text-[#0F2942]">Protection of Children’s Photos & Information</h2>
        <p>
          Student photographs uploaded during admission or shared inside class albums are never sold, indexed publicly, or shared with unauthorized third parties. Class gallery albums are accessible strictly through authenticated Parent Portal logins.
        </p>
        <h2 className="font-display text-xl font-bold text-[#0F2942]">Account & Password Security</h2>
        <p>
          All passwords are stored exclusively as salted cryptographic hashes (bcrypt). OTP recovery codes expire in 5 minutes, work only once, and automatically revoke all prior active sessions upon password change. Password reset events are recorded in a Director-only security audit log.
        </p>
        <h2 className="font-display text-xl font-bold text-[#0F2942]">Contact for Data Requests</h2>
        <p>
          Parents may request corrections or removal of outdated contact information by calling {SCHOOL_INFO.phoneDisplay} or visiting the school office during working hours.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  const { t } = useLanguage();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
      <h1 className="font-display text-4xl font-extrabold text-[#0F2942]">
        {t('Terms of Use', 'उपयोग की शर्तें')}
      </h1>
      <div className="card-3d-static p-8 space-y-5 text-sm leading-relaxed text-[#475569]">
        <p>
          By using the {SCHOOL_INFO.nameEn} website, online admission form, fee portal, or Parent Portal, you agree to provide accurate student and guardian details.
        </p>
        <h2 className="font-display text-xl font-bold text-[#0F2942]">Admissions</h2>
        <p>
          Submitting an online admission form generates a tracking Application Number and does not guarantee enrollment until documents are verified and approved by the Director.
        </p>
        <h2 className="font-display text-xl font-bold text-[#0F2942]">Fee Payments & Receipts</h2>
        <p>
          Monthly tuition and transport fees are due by the 10th of each month. Digital PDF receipts generated after verified online payment serve as official proof of payment.
        </p>
        <h2 className="font-display text-xl font-bold text-[#0F2942]">Authorized Portal Use</h2>
        <p>
          Parents and staff must keep login credentials and OTPs strictly confidential. Repeated failed login attempts automatically lock accounts temporarily to protect student records.
        </p>
      </div>
    </div>
  );
}
