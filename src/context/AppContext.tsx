import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  DEMO_USERS,
  INITIAL_NOTIFICATIONS,
  SEED_AUDIT_LOGS,
  SEED_CLAIMS,
  SEED_ITEMS,
  SEED_PRIVATE_VERIFICATIONS,
} from '../data/seedData';
import {
  AppNotification,
  AuditLog,
  ClaimStatus,
  ItemClaim,
  ItemPrivateVerification,
  ItemStatus,
  ItemType,
  Language,
  LostFoundItem,
  PageRoute,
  UserProfile,
} from '../types';

const DEMO_STORAGE_KEY = 'campusfind_demo_state_v1';
const BOOTSTRAPPED_ADMIN_EMAIL = 'alyaahusna151105@gmail.com';

interface DemoPersistedState {
  demoUserEmail: string | null;
  items: LostFoundItem[];
  privateVerifications: Record<string, ItemPrivateVerification>;
  claims: ItemClaim[];
  auditLogs: AuditLog[];
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface NewItemInput {
  type: ItemType;
  title: string;
  category: string;
  location: string;
  locationDetail?: string;
  dateTimeLabel: string;
  colour?: string;
  brand?: string;
  description?: string;
  photoUrl?: string;
  isSensitive: boolean;
  verificationQuestion: string;
  privateAnswer: string;
  shelfCode?: string;
  custodyNotes?: string;
  directCustody?: boolean;
}

export interface NewClaimInput {
  item: LostFoundItem;
  claimantAnswer: string;
  ownershipDescription: string;
}

interface AppContextValue {
  user: UserProfile | null;
  authReady: boolean;
  isDemoSession: boolean;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  route: PageRoute;
  navigate: (nextRoute: PageRoute, opts?: { itemId?: string; reportType?: ItemType }) => void;
  selectedItemId: string | null;
  initialReportType: ItemType;
  items: LostFoundItem[];
  claims: ItemClaim[];
  auditLogs: AuditLog[];
  privateVerifications: Record<string, ItemPrivateVerification>;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  signInWithGoogle: () => Promise<void>;
  signInDemo: (email: string) => void;
  logout: () => Promise<void>;
  createItem: (input: NewItemInput) => Promise<LostFoundItem>;
  submitClaim: (input: NewClaimInput) => Promise<ItemClaim>;
  updateClaimStatus: (claimId: string, nextStatus: ClaimStatus, reviewNotes?: string) => Promise<void>;
  confirmCustody: (itemId: string, shelfCode: string, custodyNotes?: string) => Promise<void>;
  markItemStatus: (itemId: string, nextStatus: ItemStatus) => Promise<void>;
  runExpiryCheck: () => Promise<{ expiredCount: number; closedCount: number }>;
  seedDemoData: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  loadPrivateVerification: (itemId: string) => Promise<ItemPrivateVerification | null>;
  updateProfileDisplay: (displayName: string, faculty: string) => Promise<void>;
  switchDemoRole: (email: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function formatMytNow(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${dd}/${mm}/${yyyy}, ${hours}:${minutes} ${ampm} MYT`;
}

function loadDemoState(): DemoPersistedState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoPersistedState;
      if (Array.isArray(parsed.items) && Array.isArray(parsed.claims)) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt localStorage and reseed cleanly
  }
  return {
    demoUserEmail: null,
    items: SEED_ITEMS,
    privateVerifications: SEED_PRIVATE_VERIFICATIONS,
    claims: SEED_CLAIMS,
    auditLogs: SEED_AUDIT_LOGS,
  };
}

function saveDemoState(state: DemoPersistedState) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [demoState, setDemoState] = useState<DemoPersistedState>(() => loadDemoState());
  const [firebaseUser, setFirebaseUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [fbItems, setFbItems] = useState<LostFoundItem[]>([]);
  const [fbClaims, setFbClaims] = useState<ItemClaim[]>([]);
  const [fbAuditLogs, setFbAuditLogs] = useState<AuditLog[]>([]);
  const [fbPrivateVerifications, setFbPrivateVerifications] = useState<Record<string, ItemPrivateVerification>>({});

  const [language, setLanguage] = useState<Language>('en');
  const [route, setRoute] = useState<PageRoute>('landing');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [initialReportType, setInitialReportType] = useState<ItemType>('Found');
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const isDemoSession = !firebaseUser && Boolean(demoState.demoUserEmail);
  const user: UserProfile | null = useMemo(() => {
    if (firebaseUser) return firebaseUser;
    if (demoState.demoUserEmail) {
      const known = DEMO_USERS[demoState.demoUserEmail.toLowerCase()];
      if (known) return known;
      return {
        uid: `demo_${demoState.demoUserEmail.replace(/[^a-zA-Z0-9]/g, '_')}`,
        displayName: demoState.demoUserEmail.split('@')[0],
        email: demoState.demoUserEmail,
        role: 'student',
        faculty: 'Kolej Universiti Harapan',
        avatarUrl: DEMO_USERS['aiman@kuh.edu.my'].avatarUrl,
        isDemo: true,
      };
    }
    return null;
  }, [firebaseUser, demoState.demoUserEmail]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist demo state updates
  useEffect(() => {
    saveDemoState(demoState);
  }, [demoState]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbAuthUser) => {
      if (!fbAuthUser) {
        setFirebaseUser(null);
        setAuthReady(true);
        return;
      }

      const isBootAdmin =
        fbAuthUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL && fbAuthUser.emailVerified;
      const userDocRef = doc(db, 'users', fbAuthUser.uid);

      try {
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          const data = snap.data();
          setFirebaseUser({
            uid: fbAuthUser.uid,
            displayName: (data.displayName as string) || fbAuthUser.displayName || 'KUH User',
            email: (data.email as string) || fbAuthUser.email || '',
            role: isBootAdmin ? 'admin' : ((data.role as UserProfile['role']) || 'student'),
            faculty: (data.faculty as string) || 'Kolej Universiti Harapan',
            avatarUrl: (data.avatarUrl as string) || fbAuthUser.photoURL || DEMO_USERS['aiman@kuh.edu.my'].avatarUrl,
          });
        } else {
          const newProfile = {
            uid: fbAuthUser.uid,
            displayName: fbAuthUser.displayName || fbAuthUser.email?.split('@')[0] || 'KUH Student',
            email: fbAuthUser.email || '',
            role: isBootAdmin ? 'admin' : 'student',
            faculty: 'Kolej Universiti Harapan',
            avatarUrl: fbAuthUser.photoURL || DEMO_USERS['aiman@kuh.edu.my'].avatarUrl,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userDocRef, newProfile);
          setFirebaseUser({
            uid: newProfile.uid,
            displayName: newProfile.displayName,
            email: newProfile.email,
            role: newProfile.role as UserProfile['role'],
            faculty: newProfile.faculty,
            avatarUrl: newProfile.avatarUrl,
          });
        }
        setRoute((prev) => (prev === 'landing' ? 'feed' : prev));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${fbAuthUser.uid}`);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // Redirect if Demo user already active on initial load
  useEffect(() => {
    if (authReady && user && route === 'landing') {
      setRoute('feed');
    }
  }, [authReady, user, route]);

  // Firestore real-time listeners when authenticated via Firebase
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    const itemsQuery = query(collection(db, 'items'), orderBy('createdAt', 'desc'), limit(50));
    const unsubItems = onSnapshot(
      itemsQuery,
      (snapshot) => {
        const loaded: LostFoundItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            itemCode: String(data.itemCode || `#${d.id.toUpperCase()}`),
            type: (data.type as ItemType) || 'Found',
            status: (data.status as ItemStatus) || 'Open',
            title: String(data.title || ''),
            category: String(data.category || 'Other'),
            location: String(data.location || ''),
            locationDetail: data.locationDetail ? String(data.locationDetail) : undefined,
            dateTimeLabel: String(data.dateTimeLabel || ''),
            colour: data.colour ? String(data.colour) : undefined,
            brand: data.brand ? String(data.brand) : undefined,
            description: data.description ? String(data.description) : undefined,
            photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
            isSensitive: Boolean(data.isSensitive),
            reporterUid: String(data.reporterUid || ''),
            reporterName: String(data.reporterName || 'KUH Member'),
            verificationQuestion: String(data.verificationQuestion || ''),
            shelfCode: data.shelfCode ? String(data.shelfCode) : undefined,
            custodyOfficer: data.custodyOfficer ? String(data.custodyOfficer) : undefined,
            isSeed: Boolean(data.isSeed),
            createdAtMs: toMillis(data.createdAt),
            updatedAtMs: toMillis(data.updatedAt),
          };
        });
        setFbItems(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'items');
      }
    );

    const isStaff = firebaseUser.role === 'security' || firebaseUser.role === 'admin';
    const claimsQuery = isStaff
      ? query(collection(db, 'claims'), orderBy('createdAt', 'desc'), limit(50))
      : query(
          collection(db, 'claims'),
          where('claimantUid', '==', firebaseUser.uid),
          limit(50)
        );

    const unsubClaims = onSnapshot(
      claimsQuery,
      (snapshot) => {
        const loaded: ItemClaim[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              claimCode: String(data.claimCode || `#${d.id.toUpperCase()}`),
              itemId: String(data.itemId || ''),
              itemTitle: String(data.itemTitle || ''),
              itemPhotoUrl: data.itemPhotoUrl ? String(data.itemPhotoUrl) : undefined,
              itemLocation: String(data.itemLocation || ''),
              claimantUid: String(data.claimantUid || ''),
              claimantName: String(data.claimantName || ''),
              claimantAnswer: String(data.claimantAnswer || ''),
              ownershipDescription: String(data.ownershipDescription || ''),
              status: (data.status as ClaimStatus) || 'Pending',
              reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
              reviewNotes: data.reviewNotes ? String(data.reviewNotes) : undefined,
              isSeed: Boolean(data.isSeed),
              createdAtMs: toMillis(data.createdAt),
              updatedAtMs: toMillis(data.updatedAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setFbClaims(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'claims');
      }
    );

    let unsubLogs = () => {};
    if (isStaff) {
      const logsQuery = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40));
      unsubLogs = onSnapshot(
        logsQuery,
        (snapshot) => {
          const loaded: AuditLog[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              action: String(data.action || ''),
              actorUid: String(data.actorUid || ''),
              actorName: String(data.actorName || ''),
              targetSummary: String(data.targetSummary || ''),
              timestampLabel: String(data.timestampLabel || ''),
              isSeed: Boolean(data.isSeed),
              createdAtMs: toMillis(data.createdAt),
            };
          });
          setFbAuditLogs(loaded);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'auditLogs');
        }
      );
    } else {
      setFbAuditLogs([]);
    }

    return () => {
      unsubItems();
      unsubClaims();
      unsubLogs();
    };
  }, [authReady, firebaseUser]);

  const navigate = useCallback(
    (nextRoute: PageRoute, opts?: { itemId?: string; reportType?: ItemType }) => {
      if (opts?.itemId !== undefined) setSelectedItemId(opts.itemId);
      if (opts?.reportType !== undefined) setInitialReportType(opts.reportType);
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const next = prev === 'en' ? 'bm' : 'en';
      showToast(next === 'bm' ? 'Bahasa Melayu dipilih' : 'English selected', 'info');
      return next;
    });
  }, [showToast]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setDemoState((prev) => ({ ...prev, demoUserEmail: null }));
      showToast('Signed in with Google Workspace');
      setRoute('feed');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
      showToast(msg, 'error');
    }
  }, [showToast]);

  const signInDemo = useCallback(
    (email: string) => {
      const cleaned = email.trim().toLowerCase();
      if (!cleaned) return;
      setDemoState((prev) => ({ ...prev, demoUserEmail: cleaned }));
      const roleLabel = DEMO_USERS[cleaned]?.role ?? 'student';
      showToast(`Signed in to Demo Mode (${roleLabel})`);
      setRoute('feed');
    },
    [showToast]
  );

  const switchDemoRole = useCallback(
    (email: string) => {
      const cleaned = email.trim().toLowerCase();
      setDemoState((prev) => ({ ...prev, demoUserEmail: cleaned }));
      const target = DEMO_USERS[cleaned];
      showToast(`Switched Demo Account to ${target ? target.displayName : cleaned}`);
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    setDemoState((prev) => ({ ...prev, demoUserEmail: null }));
    setRoute('landing');
    showToast('Signed out of CampusFind', 'info');
  }, [firebaseUser, showToast]);

  const loadPrivateVerification = useCallback(
    async (itemId: string): Promise<ItemPrivateVerification | null> => {
      if (isDemoSession) {
        return demoState.privateVerifications[itemId] || null;
      }
      if (!firebaseUser) return null;
      if (fbPrivateVerifications[itemId]) return fbPrivateVerifications[itemId];

      const path = `items/${itemId}/private/verification`;
      try {
        const snap = await getDoc(doc(db, 'items', itemId, 'private', 'verification'));
        if (!snap.exists()) return null;
        const data = snap.data();
        const record: ItemPrivateVerification = {
          reporterUid: String(data.reporterUid || ''),
          privateAnswer: String(data.privateAnswer || ''),
          custodyNotes: data.custodyNotes ? String(data.custodyNotes) : undefined,
        };
        setFbPrivateVerifications((prev) => ({ ...prev, [itemId]: record }));
        return record;
      } catch (error) {
        // Non-staff / non-reporter users are intentionally denied private answers
        console.warn('Private verification read restricted:', path, error);
        return null;
      }
    },
    [isDemoSession, demoState.privateVerifications, firebaseUser, fbPrivateVerifications]
  );

  const createItem = useCallback(
    async (input: NewItemInput): Promise<LostFoundItem> => {
      if (!user) throw new Error('Authentication required');
      const nowMs = Date.now();
      const randNum = Math.floor(1000 + Math.random() * 8999);
      const id = `kuh-${new Date().getFullYear()}-${randNum}-${nowMs.toString().slice(-4)}`;
      const prefix = input.type === 'Lost' ? '#LF' : `#KUH-${new Date().getFullYear()}`;
      const itemCode = `${prefix}-${randNum}`;
      const status: ItemStatus = input.directCustody ? 'In Custody' : 'Open';
      const sanitizedPhoto = input.isSensitive ? '' : input.photoUrl || '';

      const newItem: LostFoundItem = {
        id,
        itemCode,
        type: input.type,
        status,
        title: input.title.trim().slice(0, 140),
        category: input.category,
        location: input.location,
        locationDetail: input.locationDetail?.trim().slice(0, 160) || undefined,
        dateTimeLabel: input.dateTimeLabel.trim() || formatMytNow(),
        colour: input.colour?.trim().slice(0, 60) || undefined,
        brand: input.brand?.trim().slice(0, 60) || undefined,
        description: input.description?.trim().slice(0, 800) || undefined,
        photoUrl: sanitizedPhoto,
        isSensitive: input.isSensitive,
        reporterUid: user.uid,
        reporterName: user.displayName,
        verificationQuestion: input.verificationQuestion.trim().slice(0, 240),
        shelfCode: input.shelfCode?.trim().slice(0, 40) || undefined,
        custodyOfficer: input.directCustody ? user.displayName : undefined,
        isSeed: false,
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
      };

      if (isDemoSession) {
        const logEntry: AuditLog | null = input.directCustody
          ? {
              id: `log-${nowMs}`,
              action: 'item.walkin_register',
              actorUid: user.uid,
              actorName: user.displayName,
              targetSummary: `Item ${itemCode} • ${newItem.title} (${newItem.shelfCode || 'Counter A'})`,
              timestampLabel: formatMytNow(),
              isSeed: false,
              createdAtMs: nowMs,
            }
          : null;

        setDemoState((prev) => ({
          ...prev,
          items: [newItem, ...prev.items],
          privateVerifications: {
            ...prev.privateVerifications,
            [id]: {
              reporterUid: user.uid,
              privateAnswer: input.privateAnswer.trim().slice(0, 300),
              custodyNotes: input.custodyNotes?.trim().slice(0, 400),
            },
          },
          auditLogs: logEntry ? [logEntry, ...prev.auditLogs] : prev.auditLogs,
        }));
        showToast(`${input.type} report ${itemCode} published!`);
        return newItem;
      }

      const batch = writeBatch(db);
      const itemRef = doc(db, 'items', id);
      const privateRef = doc(db, 'items', id, 'private', 'verification');

      const itemPayload: Record<string, unknown> = {
        itemCode: newItem.itemCode,
        type: newItem.type,
        status: newItem.status,
        title: newItem.title,
        category: newItem.category,
        location: newItem.location,
        dateTimeLabel: newItem.dateTimeLabel,
        isSensitive: newItem.isSensitive,
        reporterUid: user.uid,
        reporterName: newItem.reporterName,
        verificationQuestion: newItem.verificationQuestion,
        isSeed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (newItem.locationDetail) itemPayload.locationDetail = newItem.locationDetail;
      if (newItem.colour) itemPayload.colour = newItem.colour;
      if (newItem.brand) itemPayload.brand = newItem.brand;
      if (newItem.description) itemPayload.description = newItem.description;
      if (!newItem.isSensitive && sanitizedPhoto) itemPayload.photoUrl = sanitizedPhoto;
      else if (newItem.isSensitive) itemPayload.photoUrl = '';
      if (newItem.shelfCode) itemPayload.shelfCode = newItem.shelfCode;
      if (newItem.custodyOfficer) itemPayload.custodyOfficer = newItem.custodyOfficer;

      const privatePayload: Record<string, unknown> = {
        reporterUid: user.uid,
        privateAnswer: input.privateAnswer.trim().slice(0, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (input.custodyNotes?.trim()) {
        privatePayload.custodyNotes = input.custodyNotes.trim().slice(0, 400);
      }

      batch.set(itemRef, itemPayload);
      batch.set(privateRef, privatePayload);

      if (input.directCustody && (user.role === 'security' || user.role === 'admin')) {
        const logRef = doc(db, 'auditLogs', `log-${nowMs}`);
        batch.set(logRef, {
          action: 'item.walkin_register',
          actorUid: user.uid,
          actorName: user.displayName,
          targetSummary: `Item ${itemCode} • ${newItem.title} (${newItem.shelfCode || 'Counter A'})`,
          timestampLabel: formatMytNow(),
          isSeed: false,
          createdAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
        showToast(`${input.type} report ${itemCode} published!`);
        return newItem;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `items/${id}`);
      }
    },
    [user, isDemoSession, showToast]
  );

  const submitClaim = useCallback(
    async (input: NewClaimInput): Promise<ItemClaim> => {
      if (!user) throw new Error('Authentication required');
      const nowMs = Date.now();
      const randNum = Math.floor(1100 + Math.random() * 8800);
      const id = `cl-${randNum}-${nowMs.toString().slice(-4)}`;
      const claimCode = `#CL-${randNum}`;

      const newClaim: ItemClaim = {
        id,
        claimCode,
        itemId: input.item.id,
        itemTitle: input.item.title,
        itemPhotoUrl: input.item.isSensitive ? '' : input.item.photoUrl || '',
        itemLocation: input.item.location,
        claimantUid: user.uid,
        claimantName: user.displayName,
        claimantAnswer: input.claimantAnswer.trim().slice(0, 300),
        ownershipDescription: input.ownershipDescription.trim().slice(0, 500),
        status: 'Pending',
        isSeed: false,
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
      };

      if (isDemoSession) {
        setDemoState((prev) => ({
          ...prev,
          claims: [newClaim, ...prev.claims],
        }));
        showToast(`Claim ${claimCode} submitted for Pondok Pengawal verification.`);
        return newClaim;
      }

      try {
        const claimRef = doc(db, 'claims', id);
        await setDoc(claimRef, {
          claimCode: newClaim.claimCode,
          itemId: newClaim.itemId,
          itemTitle: newClaim.itemTitle,
          itemPhotoUrl: newClaim.itemPhotoUrl || '',
          itemLocation: newClaim.itemLocation,
          claimantUid: user.uid,
          claimantName: newClaim.claimantName,
          claimantAnswer: newClaim.claimantAnswer,
          ownershipDescription: newClaim.ownershipDescription,
          status: 'Pending',
          isSeed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast(`Claim ${claimCode} submitted for Pondok Pengawal verification.`);
        return newClaim;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `claims/${id}`);
      }
    },
    [user, isDemoSession, showToast]
  );

  const updateClaimStatus = useCallback(
    async (claimId: string, nextStatus: ClaimStatus, reviewNotes?: string) => {
      if (!user) return;
      const nowMs = Date.now();
      const targetClaim = (isDemoSession ? demoState.claims : fbClaims).find((c) => c.id === claimId);
      const actionName =
        nextStatus === 'Approved'
          ? 'claim.approve'
          : nextStatus === 'Rejected'
          ? 'claim.reject'
          : 'claim.collect';

      if (isDemoSession) {
        setDemoState((prev) => ({
          ...prev,
          claims: prev.claims.map((c) =>
            c.id === claimId
              ? {
                  ...c,
                  status: nextStatus,
                  reviewedBy: user.displayName,
                  reviewNotes: reviewNotes ?? c.reviewNotes,
                  updatedAtMs: nowMs,
                }
              : c
          ),
          items:
            nextStatus === 'Collected' && targetClaim
              ? prev.items.map((it) =>
                  it.id === targetClaim.itemId
                    ? { ...it, status: 'Returned', updatedAtMs: nowMs }
                    : it
                )
              : prev.items,
          auditLogs: [
            {
              id: `log-${nowMs}`,
              action: actionName,
              actorUid: user.uid,
              actorName: user.displayName,
              targetSummary: `Claim ${targetClaim?.claimCode || claimId} • ${targetClaim?.itemTitle || ''}`,
              timestampLabel: formatMytNow(),
              isSeed: false,
              createdAtMs: nowMs,
            },
            ...prev.auditLogs,
          ],
        }));
        showToast(`${targetClaim?.itemTitle || 'Claim'} marked as ${nextStatus}.`);
        return;
      }

      try {
        const batch = writeBatch(db);
        const claimRef = doc(db, 'claims', claimId);
        const updatePayload: Record<string, unknown> = {
          status: nextStatus,
          reviewedBy: user.displayName,
          updatedAt: serverTimestamp(),
        };
        if (reviewNotes !== undefined) {
          updatePayload.reviewNotes = reviewNotes.slice(0, 300);
        }
        batch.update(claimRef, updatePayload);

        if (nextStatus === 'Collected' && targetClaim?.itemId) {
          batch.update(doc(db, 'items', targetClaim.itemId), {
            status: 'Returned',
            updatedAt: serverTimestamp(),
          });
        }

        batch.set(doc(db, 'auditLogs', `log-${nowMs}`), {
          action: actionName,
          actorUid: user.uid,
          actorName: user.displayName,
          targetSummary: `Claim ${targetClaim?.claimCode || claimId} • ${targetClaim?.itemTitle || ''}`,
          timestampLabel: formatMytNow(),
          isSeed: false,
          createdAt: serverTimestamp(),
        });

        await batch.commit();
        showToast(`${targetClaim?.itemTitle || 'Claim'} marked as ${nextStatus}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `claims/${claimId}`);
      }
    },
    [user, isDemoSession, demoState.claims, fbClaims, showToast]
  );

  const confirmCustody = useCallback(
    async (itemId: string, shelfCode: string, custodyNotes?: string) => {
      if (!user) return;
      const nowMs = Date.now();
      const targetItem = (isDemoSession ? demoState.items : fbItems).find((i) => i.id === itemId);
      const cleanShelf = shelfCode.trim() || 'Shelf A-01';

      if (isDemoSession) {
        setDemoState((prev) => ({
          ...prev,
          items: prev.items.map((it) =>
            it.id === itemId
              ? {
                  ...it,
                  status: 'In Custody',
                  shelfCode: cleanShelf,
                  custodyOfficer: user.displayName,
                  updatedAtMs: nowMs,
                }
              : it
          ),
          privateVerifications: {
            ...prev.privateVerifications,
            [itemId]: {
              reporterUid: targetItem?.reporterUid || user.uid,
              privateAnswer: prev.privateVerifications[itemId]?.privateAnswer || 'Verified at counter',
              custodyNotes: custodyNotes?.trim() || prev.privateVerifications[itemId]?.custodyNotes,
            },
          },
          auditLogs: [
            {
              id: `log-${nowMs}`,
              action: 'item.custody_confirm',
              actorUid: user.uid,
              actorName: user.displayName,
              targetSummary: `Item ${targetItem?.itemCode || itemId} • ${targetItem?.title || ''} (${cleanShelf})`,
              timestampLabel: formatMytNow(),
              isSeed: false,
              createdAtMs: nowMs,
            },
            ...prev.auditLogs,
          ],
        }));
        showToast(`Custody confirmed at ${cleanShelf}.`);
        return;
      }

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'items', itemId), {
          status: 'In Custody',
          shelfCode: cleanShelf.slice(0, 40),
          custodyOfficer: user.displayName.slice(0, 80),
          updatedAt: serverTimestamp(),
        });

        if (custodyNotes?.trim()) {
          batch.update(doc(db, 'items', itemId, 'private', 'verification'), {
            custodyNotes: custodyNotes.trim().slice(0, 400),
            updatedAt: serverTimestamp(),
          });
        }

        batch.set(doc(db, 'auditLogs', `log-${nowMs}`), {
          action: 'item.custody_confirm',
          actorUid: user.uid,
          actorName: user.displayName,
          targetSummary: `Item ${targetItem?.itemCode || itemId} • ${targetItem?.title || ''} (${cleanShelf})`,
          timestampLabel: formatMytNow(),
          isSeed: false,
          createdAt: serverTimestamp(),
        });

        await batch.commit();
        showToast(`Custody confirmed at ${cleanShelf}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `items/${itemId}`);
      }
    },
    [user, isDemoSession, demoState.items, fbItems, showToast]
  );

  const markItemStatus = useCallback(
    async (itemId: string, nextStatus: ItemStatus) => {
      if (!user) return;
      const nowMs = Date.now();
      if (isDemoSession) {
        setDemoState((prev) => ({
          ...prev,
          items: prev.items.map((it) =>
            it.id === itemId ? { ...it, status: nextStatus, updatedAtMs: nowMs } : it
          ),
        }));
        showToast(`Report updated to ${nextStatus}.`);
        return;
      }

      try {
        await updateDoc(doc(db, 'items', itemId), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        showToast(`Report updated to ${nextStatus}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `items/${itemId}`);
      }
    },
    [user, isDemoSession, showToast]
  );

  const runExpiryCheck = useCallback(async () => {
    if (!user) return { expiredCount: 0, closedCount: 0 };
    const nowMs = Date.now();
    const DAY = 24 * 60 * 60 * 1000;
    const currentItems = isDemoSession ? demoState.items : fbItems;

    const toExpire = currentItems.filter(
      (i) => i.type === 'Found' && (i.status === 'Open' || i.status === 'In Custody') && nowMs - i.createdAtMs > 90 * DAY
    );
    const toClose = currentItems.filter(
      (i) => i.type === 'Lost' && i.status === 'Open' && nowMs - i.createdAtMs > 60 * DAY
    );

    if (isDemoSession) {
      const expiredIds = new Set(toExpire.map((i) => i.id));
      const closedIds = new Set(toClose.map((i) => i.id));
      setDemoState((prev) => ({
        ...prev,
        items: prev.items.map((it) => {
          if (expiredIds.has(it.id)) return { ...it, status: 'Expired', updatedAtMs: nowMs };
          if (closedIds.has(it.id)) return { ...it, status: 'Closed', updatedAtMs: nowMs };
          return it;
        }),
        auditLogs: [
          {
            id: `log-${nowMs}`,
            action: 'item.expiry_check',
            actorUid: user.uid,
            actorName: user.displayName,
            targetSummary: `Scheduled check: ${toExpire.length} found items expired, ${toClose.length} lost reports closed`,
            timestampLabel: formatMytNow(),
            isSeed: false,
            createdAtMs: nowMs,
          },
          ...prev.auditLogs,
        ],
      }));
      return { expiredCount: toExpire.length, closedCount: toClose.length };
    }

    try {
      const batch = writeBatch(db);
      for (const item of toExpire.slice(0, 20)) {
        batch.update(doc(db, 'items', item.id), {
          status: 'Expired',
          updatedAt: serverTimestamp(),
        });
      }
      for (const item of toClose.slice(0, 20)) {
        batch.update(doc(db, 'items', item.id), {
          status: 'Closed',
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'auditLogs', `log-${nowMs}`), {
        action: 'item.expiry_check',
        actorUid: user.uid,
        actorName: user.displayName,
        targetSummary: `Scheduled check: ${toExpire.length} found items expired, ${toClose.length} lost reports closed`,
        timestampLabel: formatMytNow(),
        isSeed: false,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
      return { expiredCount: toExpire.length, closedCount: toClose.length };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'items');
    }
  }, [user, isDemoSession, demoState.items, fbItems]);

  const seedDemoData = useCallback(async () => {
    if (!user) return;
    if (isDemoSession) {
      setDemoState((prev) => {
        const nonSeedItems = prev.items.filter((i) => !i.isSeed);
        const nonSeedClaims = prev.claims.filter((c) => !c.isSeed);
        const nonSeedLogs = prev.auditLogs.filter((l) => !l.isSeed);
        return {
          ...prev,
          items: [...nonSeedItems, ...SEED_ITEMS],
          privateVerifications: { ...SEED_PRIVATE_VERIFICATIONS, ...prev.privateVerifications },
          claims: [...nonSeedClaims, ...SEED_CLAIMS],
          auditLogs: [...nonSeedLogs, ...SEED_AUDIT_LOGS],
        };
      });
      showToast('Demo data seeded (18 items, 4 claims, 3 users).');
      return;
    }

    // Firestore quota-conscious seed: max 8 representative items + 2 claims + 2 audit logs
    try {
      const batch = writeBatch(db);
      const subsetItems = SEED_ITEMS.slice(0, 8);
      for (const item of subsetItems) {
        const itemRef = doc(db, 'items', item.id);
        const itemPayload: Record<string, unknown> = {
          itemCode: item.itemCode,
          type: item.type,
          status: item.status,
          title: item.title,
          category: item.category,
          location: item.location,
          dateTimeLabel: item.dateTimeLabel,
          isSensitive: item.isSensitive,
          reporterUid: user.uid,
          reporterName: item.reporterName,
          verificationQuestion: item.verificationQuestion,
          isSeed: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (item.locationDetail) itemPayload.locationDetail = item.locationDetail;
        if (item.colour) itemPayload.colour = item.colour;
        if (item.brand) itemPayload.brand = item.brand;
        if (item.description) itemPayload.description = item.description;
        itemPayload.photoUrl = item.isSensitive ? '' : item.photoUrl || '';
        if (item.shelfCode) itemPayload.shelfCode = item.shelfCode;
        if (item.custodyOfficer) itemPayload.custodyOfficer = item.custodyOfficer;
        batch.set(itemRef, itemPayload);

        const priv = SEED_PRIVATE_VERIFICATIONS[item.id];
        if (priv) {
          batch.set(doc(db, 'items', item.id, 'private', 'verification'), {
            reporterUid: user.uid,
            privateAnswer: priv.privateAnswer,
            custodyNotes: priv.custodyNotes || '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      for (const claim of SEED_CLAIMS.slice(0, 2)) {
        const targetId = subsetItems.some((i) => i.id === claim.itemId) ? claim.itemId : subsetItems[0].id;
        batch.set(doc(db, 'claims', claim.id), {
          claimCode: claim.claimCode,
          itemId: targetId,
          itemTitle: claim.itemTitle,
          itemPhotoUrl: claim.itemPhotoUrl || '',
          itemLocation: claim.itemLocation,
          claimantUid: user.uid,
          claimantName: claim.claimantName,
          claimantAnswer: claim.claimantAnswer,
          ownershipDescription: claim.ownershipDescription,
          status: 'Pending',
          isSeed: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const log of SEED_AUDIT_LOGS.slice(0, 2)) {
        batch.set(doc(db, 'auditLogs', log.id), {
          action: log.action,
          actorUid: user.uid,
          actorName: log.actorName,
          targetSummary: log.targetSummary,
          timestampLabel: log.timestampLabel,
          isSeed: true,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast('Demo data seeded to Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'items');
    }
  }, [user, isDemoSession, showToast]);

  const resetDemoData = useCallback(async () => {
    if (!user) return;
    if (isDemoSession) {
      setDemoState((prev) => ({
        ...prev,
        items: prev.items.filter((i) => !i.isSeed),
        claims: prev.claims.filter((c) => !c.isSeed),
        auditLogs: prev.auditLogs.filter((l) => !l.isSeed),
      }));
      showToast('isSeed records cleared. Clean state restored.', 'warning');
      return;
    }

    try {
      const [itemsSnap, claimsSnap, logsSnap] = await Promise.all([
        getDocs(query(collection(db, 'items'), where('isSeed', '==', true), limit(50))),
        getDocs(query(collection(db, 'claims'), where('isSeed', '==', true), limit(50))),
        getDocs(query(collection(db, 'auditLogs'), where('isSeed', '==', true), limit(50))),
      ]);
      await Promise.all([
        ...itemsSnap.docs.map((d) => deleteDoc(d.ref)),
        ...claimsSnap.docs.map((d) => deleteDoc(d.ref)),
        ...logsSnap.docs.map((d) => deleteDoc(d.ref)),
      ]);
      showToast('isSeed records cleared from Firestore.', 'warning');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'items');
    }
  }, [user, isDemoSession, showToast]);

  const updateProfileDisplay = useCallback(
    async (displayName: string, faculty: string) => {
      if (!user) return;
      const cleanName = displayName.trim().slice(0, 80);
      const cleanFaculty = faculty.trim().slice(0, 120);
      if (!cleanName) return;

      if (isDemoSession) {
        showToast('Profile preferences updated for Demo session.');
        return;
      }

      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: cleanName,
          faculty: cleanFaculty,
          updatedAt: serverTimestamp(),
        });
        setFirebaseUser((prev) => (prev ? { ...prev, displayName: cleanName, faculty: cleanFaculty } : prev));
        showToast('Profile updated.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, isDemoSession, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const items = isDemoSession ? demoState.items : fbItems;
  const claims = isDemoSession ? demoState.claims : fbClaims;
  const auditLogs = isDemoSession ? demoState.auditLogs : fbAuditLogs;
  const privateVerifications = isDemoSession ? demoState.privateVerifications : fbPrivateVerifications;

  const value: AppContextValue = {
    user,
    authReady,
    isDemoSession,
    language,
    setLanguage,
    toggleLanguage,
    route,
    navigate,
    selectedItemId,
    initialReportType,
    items,
    claims,
    auditLogs,
    privateVerifications,
    notifications,
    markAllNotificationsRead,
    toast,
    showToast,
    dismissToast,
    signInWithGoogle,
    signInDemo,
    logout,
    createItem,
    submitClaim,
    updateClaimStatus,
    confirmCustody,
    markItemStatus,
    runExpiryCheck,
    seedDemoData,
    resetDemoData,
    loadPrivateVerification,
    updateProfileDisplay,
    switchDemoRole,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
