import {
  Timestamp,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import type {
  AIMatchSuggestion,
  CampusReport,
  MatchNotification,
  MatchStatus,
  ReportContactInfo,
  ReportInquiry,
  ReportStatus,
  ReportType,
  UserSession,
} from '../types.ts';
import { ADMIN_BOOTSTRAP_EMAIL, OperationType, db, handleFirestoreError } from './firebase.ts';
import { SAMPLE_MATCHES, SAMPLE_REPORTS } from './sampleData.ts';

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function normalizeStatus(raw: unknown, type: ReportType): ReportStatus {
  switch (raw) {
    case 'Lost':
    case 'Found':
    case 'Potential Match':
    case 'Claimed':
    case 'Returned':
    case 'Archived':
      return raw;
    case 'Matched':
      return 'Claimed';
    case 'Open':
    default:
      return type === 'found' ? 'Found' : 'Lost';
  }
}

function mapReportDoc(data: DocumentData): CampusReport {
  const type: ReportType = data.type === 'found' ? 'found' : 'lost';
  return {
    id: String(data.id ?? ''),
    type,
    title: String(data.title ?? ''),
    category: String(data.category ?? 'Other'),
    color: String(data.color ?? 'Other'),
    description: String(data.description ?? ''),
    location: String(data.location ?? ''),
    date: String(data.date ?? ''),
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
    holdingLocation: typeof data.holdingLocation === 'string' ? data.holdingLocation : undefined,
    status: normalizeStatus(data.status, type),
    visibility: data.visibility === 'archived' ? 'archived' : 'campus',
    ownerUid: String(data.ownerUid ?? ''),
    adminNote: typeof data.adminNote === 'string' ? data.adminNote : undefined,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapMatchDoc(data: DocumentData): AIMatchSuggestion {
  return {
    id: String(data.id ?? ''),
    lostReportId: String(data.lostReportId ?? ''),
    foundReportId: String(data.foundReportId ?? ''),
    matchPercentage: typeof data.matchPercentage === 'number' ? data.matchPercentage : 50,
    confidenceLabel: (data.confidenceLabel as AIMatchSuggestion['confidenceLabel']) || 'Possible Match',
    reasoning: String(data.reasoning ?? ''),
    matchingFactors: Array.isArray(data.matchingFactors)
      ? data.matchingFactors.filter((x): x is string => typeof x === 'string')
      : [],
    cautionaryNote: typeof data.cautionaryNote === 'string' ? data.cautionaryNote : undefined,
    status: (data.status as MatchStatus) || 'pending_review',
    visibility: 'campus',
    createdByUid: String(data.createdByUid ?? ''),
    reviewedByUid: typeof data.reviewedByUid === 'string' ? data.reviewedByUid : undefined,
    reviewedByName: typeof data.reviewedByName === 'string' ? data.reviewedByName : undefined,
    reviewNote: typeof data.reviewNote === 'string' ? data.reviewNote : undefined,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapNotificationDoc(data: DocumentData): MatchNotification {
  return {
    id: String(data.id ?? ''),
    recipientUid: String(data.recipientUid ?? ''),
    matchId: String(data.matchId ?? ''),
    lostReportId: String(data.lostReportId ?? ''),
    foundReportId: String(data.foundReportId ?? ''),
    reportTitle: String(data.reportTitle ?? ''),
    counterpartTitle: String(data.counterpartTitle ?? ''),
    matchPercentage: typeof data.matchPercentage === 'number' ? data.matchPercentage : 0,
    read: Boolean(data.read),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function syncUserSession(firebaseUser: User): Promise<UserSession> {
  if (!firebaseUser.emailVerified) {
    throw new Error('Your Google account email must be verified before accessing FINDLY.');
  }
  const uid = firebaseUser.uid;
  const email = firebaseUser.email ?? '';
  let displayName = (firebaseUser.displayName || email.split('@')[0] || 'Campus Student').slice(0, 80);
  const photoURL = firebaseUser.photoURL?.slice(0, 500);

  let isAdmin =
    Boolean(firebaseUser.emailVerified) &&
    email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();

  if (!isAdmin && firebaseUser.emailVerified) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (adminSnap.exists()) {
        isAdmin = true;
      }
    } catch {
      // Non-admin user does not need admin doc
    }
  }

  const userRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  try {
    const existing = await getDoc(userRef);
    const batch = writeBatch(db);
    if (!existing.exists()) {
      batch.set(userRef, {
        uid,
        displayName,
        ...(photoURL ? { photoUrl: photoURL } : {}),
        role: isAdmin ? 'admin' : 'student',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = existing.data();
      if (typeof existingData.displayName === 'string' && existingData.displayName.trim()) {
        displayName = existingData.displayName.trim();
      }
      batch.update(userRef, {
        displayName,
        ...(photoURL ? { photoUrl: photoURL } : {}),
        updatedAt: serverTimestamp(),
      });
    }

    if (email) {
      batch.set(privateRef, {
        uid,
        email: email.slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  return {
    uid,
    displayName,
    email,
    photoURL,
    emailVerified: firebaseUser.emailVerified,
    isAdmin,
  };
}

export async function updateUserProfileDisplayName(
  uid: string,
  displayName: string,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function subscribeCampusReports(
  isAdmin: boolean,
  onData: (reports: CampusReport[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'reports';
  const q = isAdmin
    ? query(collection(db, path), limit(200))
    : query(collection(db, path), where('visibility', '==', 'campus'), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapReportDoc(d.data()))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeMatches(
  onData: (matches: AIMatchSuggestion[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'matches';
  const q = query(collection(db, path), where('visibility', '==', 'campus'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapMatchDoc(d.data()))
        .sort((a, b) => b.matchPercentage - a.matchPercentage);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeNotifications(
  recipientUid: string,
  onData: (notifications: MatchNotification[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'notifications';
  const q = query(
    collection(db, path),
    where('recipientUid', '==', recipientUid),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapNotificationDoc(d.data()))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(
  notifications: MatchNotification[],
): Promise<void> {
  const unread = notifications.filter((n) => !n.read);
  if (unread.length === 0) return;

  try {
    const batch = writeBatch(db);
    for (const n of unread) {
      batch.update(doc(db, 'notifications', n.id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, 'notifications');
  }
}

export interface CreateReportInput {
  type: ReportType;
  title: string;
  category: string;
  color: string;
  description: string;
  location: string;
  date: string;
  imageUrl?: string;
  holdingLocation?: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
}

export async function createCampusReport(
  ownerUid: string,
  input: CreateReportInput,
): Promise<CampusReport> {
  const shortSuffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const reportId = `FND-${Date.now().toString(36).toUpperCase()}-${shortSuffix}`;

  const title = input.title.trim().slice(0, 120);
  const category = input.category.trim().slice(0, 60);
  const color = input.color.trim().slice(0, 40);
  const description = input.description.trim().slice(0, 1500);
  const location = input.location.trim().slice(0, 120);
  const date = input.date.trim().slice(0, 10);
  const initialStatus: ReportStatus = input.type === 'found' ? 'Found' : 'Lost';
  const imageUrl =
    input.imageUrl && input.imageUrl.length <= 750_000 ? input.imageUrl : undefined;
  const holdingLocation =
    input.type === 'found' && input.holdingLocation?.trim()
      ? input.holdingLocation.trim().slice(0, 140)
      : undefined;

  const reportPayload: Record<string, unknown> = {
    id: reportId,
    type: input.type,
    title,
    category,
    color,
    description,
    location,
    date,
    status: initialStatus,
    visibility: 'campus',
    ownerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (imageUrl) {
    reportPayload.imageUrl = imageUrl;
  }
  if (holdingLocation) {
    reportPayload.holdingLocation = holdingLocation;
  }

  const contactPayload: Record<string, unknown> = {
    ownerUid,
    contactName: input.contactName.trim().slice(0, 80),
    contactEmail: input.contactEmail.trim().slice(0, 120),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.contactPhone?.trim()) {
    contactPayload.contactPhone = input.contactPhone.trim().slice(0, 30);
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'reports', reportId), reportPayload);
    batch.set(doc(db, 'reports', reportId, 'contact', 'info'), contactPayload);
    await batch.commit();

    const nowIso = new Date().toISOString();
    return {
      id: reportId,
      type: input.type,
      title,
      category,
      color,
      description,
      location,
      date,
      imageUrl,
      holdingLocation,
      status: initialStatus,
      visibility: 'campus',
      ownerUid,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `reports/${reportId}`);
  }
}

export async function updateReportDetailsOwner(
  reportId: string,
  updates: {
    title: string;
    category: string;
    color: string;
    description: string;
    location: string;
    date: string;
    holdingLocation?: string;
  },
): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    const payload: Record<string, unknown> = {
      title: updates.title.trim().slice(0, 120),
      category: updates.category.trim().slice(0, 60),
      color: updates.color.trim().slice(0, 40),
      description: updates.description.trim().slice(0, 1500),
      location: updates.location.trim().slice(0, 120),
      date: updates.date.trim().slice(0, 10),
      updatedAt: serverTimestamp(),
    };
    if (updates.holdingLocation !== undefined) {
      const trimmedHolding = updates.holdingLocation.trim();
      payload.holdingLocation = trimmedHolding ? trimmedHolding.slice(0, 140) : deleteField();
    }
    await updateDoc(doc(db, 'reports', reportId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchActiveReportsFromFirestore(): Promise<CampusReport[]> {
  const path = 'reports';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'campus'),
      limit(200),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapReportDoc(d.data()))
      .filter((r) => r.status !== 'Returned' && r.status !== 'Archived')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getReportContactInfo(reportId: string): Promise<ReportContactInfo | null> {
  const path = `reports/${reportId}/contact/info`;
  try {
    const snap = await getDoc(doc(db, 'reports', reportId, 'contact', 'info'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      ownerUid: String(d.ownerUid ?? ''),
      contactName: String(d.contactName ?? ''),
      contactEmail: String(d.contactEmail ?? ''),
      contactPhone: typeof d.contactPhone === 'string' ? d.contactPhone : undefined,
      createdAt: toIsoString(d.createdAt),
      updatedAt: toIsoString(d.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function getReportInquiries(
  reportId: string,
  viewerUid: string,
  isOwnerOrAdmin: boolean,
): Promise<ReportInquiry[]> {
  const path = `reports/${reportId}/inquiries`;
  try {
    const q = isOwnerOrAdmin
      ? query(collection(db, 'reports', reportId, 'inquiries'), limit(50))
      : query(
          collection(db, 'reports', reportId, 'inquiries'),
          where('senderUid', '==', viewerUid),
          limit(25),
        );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          reportId: String(data.reportId ?? reportId),
          senderUid: String(data.senderUid ?? ''),
          senderName: String(data.senderName ?? ''),
          senderEmail: String(data.senderEmail ?? ''),
          message: String(data.message ?? ''),
          createdAt: toIsoString(data.createdAt),
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function sendReportInquiry(
  reportId: string,
  user: UserSession,
  message: string,
): Promise<ReportInquiry> {
  const inquiryId = `INQ-${Date.now().toString(36).toUpperCase()}`;
  const path = `reports/${reportId}/inquiries/${inquiryId}`;
  const payload = {
    id: inquiryId,
    reportId,
    senderUid: user.uid,
    senderName: user.displayName.slice(0, 80),
    senderEmail: user.email.slice(0, 120),
    message: message.trim().slice(0, 600),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reports', reportId, 'inquiries', inquiryId), payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveGeminiMatchCandidates(
  user: UserSession,
  candidates: Array<{
    lostReportId: string;
    foundReportId: string;
    matchPercentage: number;
    confidenceLabel: AIMatchSuggestion['confidenceLabel'];
    reasoning: string;
    matchingFactors: string[];
    cautionaryNote?: string;
  }>,
  existingMatches: AIMatchSuggestion[],
  reportsPool?: CampusReport[],
): Promise<number> {
  if (candidates.length === 0) return 0;

  // Merge state-known matches with live Firestore matches to strictly prevent duplicates
  const existingByPair = new Map<string, AIMatchSuggestion>();
  const existingDocIds = new Set<string>();
  for (const m of existingMatches) {
    existingByPair.set(`${m.lostReportId}__${m.foundReportId}`, m);
    existingDocIds.add(m.id);
  }

  try {
    const liveMatchSnap = await getDocs(
      query(collection(db, 'matches'), where('visibility', '==', 'campus'), limit(200)),
    );
    for (const d of liveMatchSnap.docs) {
      const mapped = mapMatchDoc(d.data());
      existingDocIds.add(d.id);
      if (!existingByPair.has(`${mapped.lostReportId}__${mapped.foundReportId}`)) {
        existingByPair.set(`${mapped.lostReportId}__${mapped.foundReportId}`, mapped);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'matches');
  }

  const reportById = new Map((reportsPool ?? []).map((r) => [r.id, r]));

  const matchUpdates: Array<{ id: string; data: Record<string, unknown> }> = [];
  const matchCreates: Array<{ id: string; data: Record<string, unknown> }> = [];
  const reportStatusUpdates: Array<{ id: string }> = [];
  const notifCreates: Array<{ id: string; data: Record<string, unknown> }> = [];

  for (const c of candidates) {
    const pairKey = `${c.lostReportId}__${c.foundReportId}`;
    const existing = existingByPair.get(pairKey);
    const deterministicId = `MCH-${c.lostReportId}-${c.foundReportId}`.slice(0, 64);

    if (existing || existingDocIds.has(deterministicId)) {
      if (existing && existing.status === 'pending_review' && user.isAdmin) {
        matchUpdates.push({
          id: existing.id,
          data: {
            matchPercentage: c.matchPercentage,
            confidenceLabel: c.confidenceLabel,
            reasoning: c.reasoning.slice(0, 2000),
            matchingFactors: c.matchingFactors.slice(0, 6).map((f) => f.slice(0, 120)),
            ...(c.cautionaryNote ? { cautionaryNote: c.cautionaryNote.slice(0, 500) } : {}),
            updatedAt: serverTimestamp(),
          },
        });
      }
      continue;
    }

    existingDocIds.add(deterministicId);
    matchCreates.push({
      id: deterministicId,
      data: {
        id: deterministicId,
        lostReportId: c.lostReportId,
        foundReportId: c.foundReportId,
        matchPercentage: c.matchPercentage,
        confidenceLabel: c.confidenceLabel,
        reasoning: c.reasoning.slice(0, 2000),
        matchingFactors: c.matchingFactors.slice(0, 6).map((f) => f.slice(0, 120)),
        ...(c.cautionaryNote ? { cautionaryNote: c.cautionaryNote.slice(0, 500) } : {}),
        status: 'pending_review',
        visibility: 'campus',
        createdByUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });

    const lostRep = reportById.get(c.lostReportId);
    const foundRep = reportById.get(c.foundReportId);

    if (
      lostRep &&
      (lostRep.status === 'Lost' || lostRep.status === 'Found') &&
      (user.isAdmin || lostRep.ownerUid === user.uid)
    ) {
      reportStatusUpdates.push({ id: lostRep.id });
    }
    if (
      foundRep &&
      (foundRep.status === 'Lost' || foundRep.status === 'Found') &&
      (user.isAdmin || foundRep.ownerUid === user.uid)
    ) {
      reportStatusUpdates.push({ id: foundRep.id });
    }

    if (lostRep && foundRep) {
      const notifPrefix = `NTF-${deterministicId.slice(0, 56)}`;
      const notifLostId = `${notifPrefix}-L`;
      notifCreates.push({
        id: notifLostId,
        data: {
          id: notifLostId,
          recipientUid: lostRep.ownerUid,
          matchId: deterministicId,
          lostReportId: lostRep.id,
          foundReportId: foundRep.id,
          reportTitle: lostRep.title.slice(0, 120),
          counterpartTitle: foundRep.title.slice(0, 120),
          matchPercentage: c.matchPercentage,
          read: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });

      if (foundRep.ownerUid !== lostRep.ownerUid) {
        const notifFoundId = `${notifPrefix}-F`;
        notifCreates.push({
          id: notifFoundId,
          data: {
            id: notifFoundId,
            recipientUid: foundRep.ownerUid,
            matchId: deterministicId,
            lostReportId: lostRep.id,
            foundReportId: foundRep.id,
            reportTitle: foundRep.title.slice(0, 120),
            counterpartTitle: lostRep.title.slice(0, 120),
            matchPercentage: c.matchPercentage,
            read: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        });
      }
    }
  }

  const totalMatchesTouched = matchCreates.length + matchUpdates.length;
  if (totalMatchesTouched === 0) return 0;

  try {
    // 5 match creates per batch (10 existsAfter calls <= 20 Firestore limit)
    for (const chunk of chunkArray(matchCreates, 5)) {
      const batch = writeBatch(db);
      for (const item of chunk) {
        batch.set(doc(db, 'matches', item.id), item.data);
      }
      await batch.commit();
    }

    // 10 match updates per batch
    for (const chunk of chunkArray(matchUpdates, 10)) {
      const batch = writeBatch(db);
      for (const item of chunk) {
        batch.update(doc(db, 'matches', item.id), item.data);
      }
      await batch.commit();
    }

    // Deduplicate report status updates & commit in chunks of 10
    const uniqueReportIds = Array.from(new Set(reportStatusUpdates.map((r) => r.id)));
    for (const chunk of chunkArray(uniqueReportIds, 10)) {
      const batch = writeBatch(db);
      for (const reportId of chunk) {
        batch.update(doc(db, 'reports', reportId), {
          status: 'Potential Match',
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    // 10 notification creates per batch (10 existsAfter calls <= 20 limit)
    for (const chunk of chunkArray(notifCreates, 10)) {
      const batch = writeBatch(db);
      for (const item of chunk) {
        batch.set(doc(db, 'notifications', item.id), item.data);
      }
      await batch.commit();
    }

    return totalMatchesTouched;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'matches');
  }
}

export async function reviewMatchDecision(
  match: AIMatchSuggestion,
  user: UserSession,
  decision: 'confirmed' | 'dismissed',
  reviewNote?: string,
  lostReport?: CampusReport,
  foundReport?: CampusReport,
): Promise<void> {
  const path = `matches/${match.id}`;
  try {
    const batch = writeBatch(db);
    const updateData: Record<string, unknown> = {
      status: decision,
      reviewedByUid: user.uid,
      reviewedByName: user.displayName.slice(0, 80),
      updatedAt: serverTimestamp(),
    };
    if (reviewNote?.trim()) {
      updateData.reviewNote = reviewNote.trim().slice(0, 400);
    }
    batch.update(doc(db, 'matches', match.id), updateData);

    if (decision === 'confirmed') {
      if (
        lostReport &&
        lostReport.status !== 'Returned' &&
        lostReport.status !== 'Archived' &&
        (user.isAdmin || lostReport.ownerUid === user.uid)
      ) {
        batch.update(doc(db, 'reports', lostReport.id), {
          status: 'Claimed',
          updatedAt: serverTimestamp(),
        });
      }
      if (
        foundReport &&
        foundReport.status !== 'Returned' &&
        foundReport.status !== 'Archived' &&
        (user.isAdmin || foundReport.ownerUid === user.uid)
      ) {
        batch.update(doc(db, 'reports', foundReport.id), {
          status: 'Claimed',
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export interface LiveMatchScanResult {
  analyzedCount: number;
  matchCount: number;
  savedCount: number;
  matchingEngine?: 'rule-based' | 'gemini-ai';
  error?: string;
}

export async function runLiveAIMatchForReport(
  user: UserSession,
  targetReport: CampusReport,
  existingMatches: AIMatchSuggestion[],
): Promise<LiveMatchScanResult> {
  const allActive = await fetchActiveReportsFromFirestore();
  const oppositeReports = allActive.filter(
    (r) => r.id !== targetReport.id && r.type !== targetReport.type,
  );

  if (oppositeReports.length === 0) {
    return { analyzedCount: 0, matchCount: 0, savedCount: 0, matchingEngine: 'rule-based' };
  }

  const response = await fetch('/api/ai/match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetReport,
      candidateReports: oppositeReports,
    }),
  });

  const data = (await response.json()) as {
    candidates?: Array<{
      lostReportId: string;
      foundReportId: string;
      matchPercentage: number;
      confidenceLabel: AIMatchSuggestion['confidenceLabel'];
      reasoning: string;
      matchingFactors: string[];
      cautionaryNote?: string;
    }>;
    matchingEngine?: 'rule-based' | 'gemini-ai';
    error?: string;
  };

  if (!response.ok) {
    return {
      analyzedCount: oppositeReports.length,
      matchCount: 0,
      savedCount: 0,
      matchingEngine: data.matchingEngine ?? 'rule-based',
      error: data.error || 'Smart matching failed.',
    };
  }

  const candidates = data.candidates ?? [];
  const savedCount = await saveGeminiMatchCandidates(
    user,
    candidates,
    existingMatches,
    [targetReport, ...oppositeReports],
  );

  return {
    analyzedCount: oppositeReports.length,
    matchCount: candidates.length,
    savedCount,
    matchingEngine: data.matchingEngine ?? 'rule-based',
  };
}

export async function markConfirmedMatchReturned(
  match: AIMatchSuggestion,
  user: UserSession,
  lostReport?: CampusReport,
  foundReport?: CampusReport,
  verificationNote?: string,
): Promise<void> {
  if (match.status !== 'confirmed') {
    throw new Error('Please confirm the match before marking items as returned.');
  }

  const batch = writeBatch(db);
  let updates = 0;

  if (
    lostReport &&
    lostReport.status !== 'Returned' &&
    lostReport.status !== 'Archived' &&
    (user.isAdmin || lostReport.ownerUid === user.uid)
  ) {
    batch.update(doc(db, 'reports', lostReport.id), {
      status: 'Returned',
      ...(user.isAdmin && verificationNote?.trim()
        ? { adminNote: verificationNote.trim().slice(0, 500) }
        : {}),
      updatedAt: serverTimestamp(),
    });
    updates += 1;
  }

  if (
    foundReport &&
    foundReport.status !== 'Returned' &&
    foundReport.status !== 'Archived' &&
    (user.isAdmin || foundReport.ownerUid === user.uid)
  ) {
    batch.update(doc(db, 'reports', foundReport.id), {
      status: 'Returned',
      ...(user.isAdmin && verificationNote?.trim()
        ? { adminNote: verificationNote.trim().slice(0, 500) }
        : {}),
      updatedAt: serverTimestamp(),
    });
    updates += 1;
  }

  if (updates === 0) {
    throw new Error('No eligible reports could be marked as returned by your account.');
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `matches/${match.id}`);
  }
}

export async function confirmReportReturn(
  reportId: string,
  user: UserSession,
  verificationNote?: string,
): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    const payload: Record<string, unknown> = {
      status: 'Returned',
      updatedAt: serverTimestamp(),
    };
    if (user.isAdmin) {
      payload.visibility = 'campus';
      if (verificationNote?.trim()) {
        payload.adminNote = verificationNote.trim().slice(0, 500);
      }
    }
    await updateDoc(doc(db, 'reports', reportId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateReportStatusAdmin(
  reportId: string,
  status: ReportStatus,
  adminNote?: string,
): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    const payload: Record<string, unknown> = {
      status,
      visibility: status === 'Archived' ? 'archived' : 'campus',
      updatedAt: serverTimestamp(),
    };
    if (adminNote !== undefined) {
      payload.adminNote = adminNote.trim().slice(0, 500);
    }
    await updateDoc(doc(db, 'reports', reportId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteReportAdmin(reportId: string): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    try {
      await deleteDoc(doc(db, 'reports', reportId, 'contact', 'info'));
    } catch {
      // Ignore if contact doc doesn't exist
    }
    await deleteDoc(doc(db, 'reports', reportId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export interface SampleSeedResult {
  reportsAdded: number;
  matchesAdded: number;
  alreadyLoaded: boolean;
}

export async function hasSeededSampleData(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'seed'));
    return snap.exists() && snap.data()?.seeded === true;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'appConfig/seed');
  }
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export async function seedSampleCampusData(user: UserSession): Promise<SampleSeedResult> {
  try {
    const [existingReportsSnap, existingMatchesSnap, existingNotifsSnap, existingSeedSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'reports'), where('visibility', '==', 'campus'), limit(200))),
        getDocs(query(collection(db, 'matches'), where('visibility', '==', 'campus'), limit(200))),
        getDocs(
          query(collection(db, 'notifications'), where('recipientUid', '==', user.uid), limit(100)),
        ),
        getDoc(doc(db, 'appConfig', 'seed')),
      ]);

    const existingReportIds = new Set(existingReportsSnap.docs.map((d) => d.id));
    const existingMatchIds = new Set(existingMatchesSnap.docs.map((d) => d.id));
    const existingNotifIds = new Set(existingNotifsSnap.docs.map((d) => d.id));

    const missingReports = SAMPLE_REPORTS.filter((r) => !existingReportIds.has(r.id));
    const missingMatches = SAMPLE_MATCHES.filter((m) => !existingMatchIds.has(m.id));
    const reportTitleMap = new Map(SAMPLE_REPORTS.map((r) => [r.id, r.title]));

    const userSeedTag = user.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'demo';
    const notifIdForMatch = (matchId: string) =>
      `NTF-${matchId}-${userSeedTag}`.slice(0, 64);

    // Only create notifications for newly seeded matches (or missing for this user's first load of sample matches)
    const missingNotifs = SAMPLE_MATCHES.filter(
      (m) =>
        (missingMatches.some((mm) => mm.id === m.id) || missingReports.length > 0) &&
        !existingNotifIds.has(notifIdForMatch(m.id)),
    );

    if (
      missingReports.length === 0 &&
      missingMatches.length === 0 &&
      missingNotifs.length === 0
    ) {
      return {
        reportsAdded: 0,
        matchesAdded: 0,
        alreadyLoaded: true,
      };
    }

    // Create seed sentinel if missing (1 exists() check)
    if (!existingSeedSnap.exists()) {
      const seedBatch = writeBatch(db);
      seedBatch.set(doc(db, 'appConfig', 'seed'), {
        seeded: true,
        seededByUid: user.uid,
        seededAt: serverTimestamp(),
      });
      await seedBatch.commit();
    }

    // Chunk report + contact writes (4 reports = 8 existsAfter/getAfter rule calls, well below Firestore's 20/batch limit)
    for (const reportChunk of chunkArray(missingReports, 4)) {
      const reportBatch = writeBatch(db);
      for (const item of reportChunk) {
        const initialStatus: ReportStatus = item.type === 'found' ? 'Found' : 'Lost';
        const reportPayload: Record<string, unknown> = {
          id: item.id,
          type: item.type,
          title: item.title,
          category: item.category,
          color: item.color,
          description: item.description,
          location: item.location,
          date: item.date,
          status: initialStatus,
          visibility: 'campus',
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (item.imageUrl) reportPayload.imageUrl = item.imageUrl;
        if (item.holdingLocation) reportPayload.holdingLocation = item.holdingLocation;

        reportBatch.set(doc(db, 'reports', item.id), reportPayload);
        reportBatch.set(doc(db, 'reports', item.id, 'contact', 'info'), {
          ownerUid: user.uid,
          contactName: item.contactName,
          contactEmail: item.contactEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await reportBatch.commit();
    }

    // Chunk match writes (5 matches = 10 existsAfter rule calls, below 20/batch limit)
    for (const matchChunk of chunkArray(missingMatches, 5)) {
      const matchBatch = writeBatch(db);
      for (const m of matchChunk) {
        matchBatch.set(doc(db, 'matches', m.id), {
          id: m.id,
          lostReportId: m.lostReportId,
          foundReportId: m.foundReportId,
          matchPercentage: m.matchPercentage,
          confidenceLabel: m.confidenceLabel,
          reasoning: m.reasoning,
          matchingFactors: m.matchingFactors,
          cautionaryNote: m.cautionaryNote,
          status: 'pending_review',
          visibility: 'campus',
          createdByUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await matchBatch.commit();
    }

    // Chunk notification writes (5 notifications = 5 existsAfter rule calls, below 20/batch limit)
    for (const notifChunk of chunkArray(missingNotifs, 5)) {
      const notifBatch = writeBatch(db);
      for (const m of notifChunk) {
        const notifId = notifIdForMatch(m.id);
        notifBatch.set(doc(db, 'notifications', notifId), {
          id: notifId,
          recipientUid: user.uid,
          matchId: m.id,
          lostReportId: m.lostReportId,
          foundReportId: m.foundReportId,
          reportTitle: reportTitleMap.get(m.lostReportId) || m.lostReportId,
          counterpartTitle: reportTitleMap.get(m.foundReportId) || m.foundReportId,
          matchPercentage: m.matchPercentage,
          read: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await notifBatch.commit();
    }

    // Promote matched sample reports from Lost/Found to Potential Match in chunks of 5
    const potentialMatchReports = missingReports.filter((r) => r.status === 'Potential Match');
    for (const statusChunk of chunkArray(potentialMatchReports, 5)) {
      const statusBatch = writeBatch(db);
      for (const r of statusChunk) {
        statusBatch.update(doc(db, 'reports', r.id), {
          status: 'Potential Match',
          updatedAt: serverTimestamp(),
        });
      }
      await statusBatch.commit();
    }

    return {
      reportsAdded: missingReports.length,
      matchesAdded: missingMatches.length,
      alreadyLoaded: false,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'appConfig/seed');
  }
}
