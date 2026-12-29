import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { testFirestoreConnection } from '../lib/firebase';
import type {
  EventItem,
  FaqItem,
  FeeStructureItem,
  GalleryPhoto,
  NoticeItem,
  ReviewItem,
  StaffRole,
  TeamMember,
} from '../types/school';

export interface AuthSession {
  token: string;
  role: StaffRole | 'Parent';
  name: string;
  mobile: string;
  backupMobile?: string;
  email?: string;
}

interface SchoolCatalog {
  fees: FeeStructureItem[];
  faqs: FaqItem[];
  notices: NoticeItem[];
  gallery: GalleryPhoto[];
  events: EventItem[];
  team: TeamMember[];
  reviews: ReviewItem[];
  smsConfigured: boolean;
  razorpayConfigured: boolean;
}

interface SchoolContextValue {
  catalog: SchoolCatalog;
  loadingCatalog: boolean;
  refreshCatalog: () => Promise<void>;
  // Auth tokens kept strictly in React memory (never persisted to localStorage)
  parentSession: AuthSession | null;
  setParentSession: (s: AuthSession | null) => void;
  adminSession: AuthSession | null;
  setAdminSession: (s: AuthSession | null) => void;
}

const EMPTY_CATALOG: SchoolCatalog = {
  fees: [],
  faqs: [],
  notices: [],
  gallery: [],
  events: [],
  team: [],
  reviews: [],
  smsConfigured: false,
  razorpayConfigured: false,
};

const SchoolContext = createContext<SchoolContextValue | undefined>(undefined);

export function SchoolProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<SchoolCatalog>(EMPTY_CATALOG);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [parentSession, setParentSession] = useState<AuthSession | null>(null);
  const [adminSession, setAdminSession] = useState<AuthSession | null>(null);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/public/catalog');
      if (!res.ok) return;
      const data = (await res.json()) as SchoolCatalog;
      setCatalog(data);
    } catch (err) {
      console.error('Failed to load school catalog:', err);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void refreshCatalog();
  }, [refreshCatalog]);

  return (
    <SchoolContext.Provider
      value={{
        catalog,
        loadingCatalog,
        refreshCatalog,
        parentSession,
        setParentSession,
        adminSession,
        setAdminSession,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool(): SchoolContextValue {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used inside SchoolProvider');
  return ctx;
}
