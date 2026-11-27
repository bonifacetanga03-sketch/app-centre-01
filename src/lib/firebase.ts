/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  INITIAL_DOSSIERS,
  INITIAL_EXPORT_SETTINGS,
  INITIAL_NOTIFICATIONS,
  type CivilNotification,
  type Dossier,
  type ExportSettings
} from '../utils/civilRegistry.ts';
import {
  buildDossierPayload,
  buildExportPreferencePayload,
  buildNotificationPayload,
  clampStr
} from './firebaseValidation.ts';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInCitizenWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutCitizen(): Promise<void> {
  await signOut(auth);
}

export async function ensureCitizenProfileAndSeed(user: User): Promise<void> {
  if (!user.uid || !user.email) return;

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: clampStr(user.displayName || 'Citoyen Douala', 120),
        email: clampStr(user.email, 160),
        photoUrl: clampStr(user.photoURL || '', 500),
        arrondissement: 'Douala 1er • Département du Wouri',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      // Seed initial Douala dossiers, notifications, and export preferences if empty
      const dossiersCol = collection(db, 'users', user.uid, 'dossiers');
      const existingDossiers = await getDocs(query(dossiersCol, where('ownerId', '==', user.uid)));

      if (existingDossiers.empty) {
        const batch = writeBatch(db);
        for (const d of INITIAL_DOSSIERS) {
          const payload = buildDossierPayload(d, user.uid);
          batch.set(doc(db, 'users', user.uid, 'dossiers', String(payload.id)), {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        }
        for (const n of INITIAL_NOTIFICATIONS) {
          const payload = buildNotificationPayload(n, user.uid);
          batch.set(doc(db, 'users', user.uid, 'notifications', String(payload.id)), {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        }
        const prefsPayload = buildExportPreferencePayload(INITIAL_EXPORT_SETTINGS, user.uid);
        batch.set(doc(db, 'users', user.uid, 'preferences', 'export'), {
          ...prefsPayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        await batch.commit();
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeCitizenDossiers(
  uid: string,
  onData: (dossiers: Dossier[]) => void
): Unsubscribe {
  const path = `users/${uid}/dossiers`;
  const q = query(collection(db, 'users', uid, 'dossiers'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Dossier[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: String(data.id || docSnap.id),
          reference: String(data.reference || ''),
          title: String(data.title || ''),
          type: String(data.type || 'Naissance'),
          titulaire: String(data.titulaire || ''),
          dateDepot: String(data.dateDepot || ''),
          centre: String(data.centre || ''),
          centreRetrait: data.centreRetrait ? String(data.centreRetrait) : undefined,
          status: (data.status as Dossier['status']) || 'progress',
          statusLabel: String(data.statusLabel || ''),
          progressPercent: Number(data.progressPercent || 0),
          currentStepLabel: data.currentStepLabel ? String(data.currentStepLabel) : undefined,
          actRef: data.actRef ? String(data.actRef) : undefined,
          steps: Array.isArray(data.steps) ? data.steps : []
        };
      });
      if (items.length > 0) {
        onData(items);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeCitizenNotifications(
  uid: string,
  onData: (notifications: CivilNotification[]) => void
): Unsubscribe {
  const path = `users/${uid}/notifications`;
  const q = query(collection(db, 'users', uid, 'notifications'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CivilNotification[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: String(data.id || docSnap.id),
          title: String(data.title || ''),
          message: String(data.message || ''),
          timeAgo: String(data.timeAgo || ''),
          category: (data.category as CivilNotification['category']) || 'demarches',
          group: (data.group as CivilNotification['group']) || 'today',
          unread: Boolean(data.unread),
          accentColor: String(data.accentColor || '#007A3D'),
          tag: String(data.tag || 'BUNEC'),
          icon: String(data.icon || 'notifications'),
          actRef: data.actRef ? String(data.actRef) : undefined
        };
      });
      if (items.length > 0) {
        onData(items);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeCitizenExportSettings(
  uid: string,
  onData: (settings: ExportSettings) => void
): Unsubscribe {
  const path = `users/${uid}/preferences/export`;
  return onSnapshot(
    doc(db, 'users', uid, 'preferences', 'export'),
    (docSnap) => {
      if (!docSnap.exists()) return;
      const data = docSnap.data();
      onData({
        format: (data.format as ExportSettings['format']) || 'pdfa',
        dpi: Number(data.dpi || 300),
        palette: String(data.palette || INITIAL_EXPORT_SETTINGS.palette),
        enable2DDoc: Boolean(data.enable2DDoc),
        enableBUNEC: Boolean(data.enableBUNEC),
        watermarkOpacity: Number(data.watermarkOpacity || 40),
        antiCopyWarning: Boolean(data.antiCopyWarning),
        otpEncryption: Boolean(data.otpEncryption),
        maskFiliation: Boolean(data.maskFiliation),
        linkValidity: String(data.linkValidity || INITIAL_EXPORT_SETTINGS.linkValidity)
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function createCitizenDossierInCloud(
  uid: string,
  dossier: Dossier,
  notif: CivilNotification
): Promise<void> {
  const dossierPayload = buildDossierPayload(dossier, uid);
  const notifPayload = buildNotificationPayload(notif, uid);
  const dossierPath = `users/${uid}/dossiers/${String(dossierPayload.id)}`;
  const notifPath = `users/${uid}/notifications/${String(notifPayload.id)}`;

  try {
    await setDoc(doc(db, 'users', uid, 'dossiers', String(dossierPayload.id)), {
      ...dossierPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, dossierPath);
  }

  try {
    await setDoc(doc(db, 'users', uid, 'notifications', String(notifPayload.id)), {
      ...notifPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, notifPath);
  }
}

export async function markAllCitizenNotificationsReadInCloud(
  uid: string,
  notifications: CivilNotification[]
): Promise<void> {
  const unreadItems = notifications.filter((n) => n.unread);
  if (unreadItems.length === 0) return;
  const path = `users/${uid}/notifications`;
  try {
    const batch = writeBatch(db);
    for (const item of unreadItems) {
      batch.update(doc(db, 'users', uid, 'notifications', item.id), {
        unread: false,
        updatedAt: serverTimestamp()
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCitizenExportSettingsInCloud(
  uid: string,
  settings: ExportSettings
): Promise<void> {
  const path = `users/${uid}/preferences/export`;
  const payload = buildExportPreferencePayload(settings, uid);
  try {
    const ref = doc(db, 'users', uid, 'preferences', 'export');
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCitizenProfileCenter(
  uid: string,
  onCentre: (centreName: string) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (docSnap) => {
      if (!docSnap.exists()) return;
      const arr = docSnap.data().arrondissement;
      if (typeof arr === 'string' && arr.trim()) {
        onCentre(arr);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function updateCitizenPreferredCenterInCloud(
  uid: string,
  centreName: string
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      arrondissement: clampStr(centreName, 160),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCitizenDossierPickupCenterInCloud(
  uid: string,
  dossierId: string,
  centreRetrait: string
): Promise<void> {
  const path = `users/${uid}/dossiers/${dossierId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'dossiers', dossierId), {
      centreRetrait: clampStr(centreRetrait, 160),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

