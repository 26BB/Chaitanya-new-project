import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestoreErrors';
import type { WallpaperItem } from '@/lib/wallpapers';

export interface SavedWallpaperRecord {
  wallpaperId: string;
  ownerId: string;
  title: string;
  creator: string;
  tier: 'free' | 'pack' | 'ai';
}

export interface StudioPromptRecord {
  id: string;
  ownerId: string;
  title: string;
  prompt: string;
  remixFromId?: string;
}

const VALID_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  return cleaned && VALID_ID_PATTERN.test(cleaned) ? cleaned : 'scene-item';
}

function clampString(val: string, max: number, fallback: string): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, max);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const uid = sanitizeId(user.uid);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const existing = await getDoc(ref);
    const displayName = clampString(
      user.displayName || user.email?.split('@')[0] || 'Deskframe Member',
      120,
      'Deskframe Member'
    );
    const photoUrl =
      user.photoURL && user.photoURL.length <= 512 ? user.photoURL : undefined;

    if (!existing.exists()) {
      const payload: Record<string, unknown> = {
        uid,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoUrl) payload.photoUrl = photoUrl;
      await setDoc(ref, payload);
    } else {
      const payload: Record<string, unknown> = {
        displayName,
        updatedAt: serverTimestamp(),
      };
      if (photoUrl) payload.photoUrl = photoUrl;
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      path
    );
  }
}

export async function fetchSavedWallpapers(
  uid: string
): Promise<SavedWallpaperRecord[]> {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/savedWallpapers`;
  try {
    const q = query(
      collection(db, 'users', safeUid, 'savedWallpapers'),
      where('ownerId', '==', safeUid),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        wallpaperId: String(d.wallpaperId ?? docSnap.id),
        ownerId: String(d.ownerId ?? safeUid),
        title: String(d.title ?? ''),
        creator: String(d.creator ?? ''),
        tier: (d.tier === 'pack' || d.tier === 'ai' ? d.tier : 'free') as
          | 'free'
          | 'pack'
          | 'ai',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveWallpaperToCloud(
  uid: string,
  item: WallpaperItem
): Promise<void> {
  const safeUid = sanitizeId(uid);
  const wallpaperId = sanitizeId(item.id);
  const path = `users/${safeUid}/savedWallpapers/${wallpaperId}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'savedWallpapers', wallpaperId), {
      wallpaperId,
      ownerId: safeUid,
      title: clampString(item.title, 120, 'Untitled Wallpaper'),
      creator: clampString(item.creator, 120, 'Deskframe'),
      tier: item.tier,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeWallpaperFromCloud(
  uid: string,
  wallpaperIdRaw: string
): Promise<void> {
  const safeUid = sanitizeId(uid);
  const wallpaperId = sanitizeId(wallpaperIdRaw);
  const path = `users/${safeUid}/savedWallpapers/${wallpaperId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'savedWallpapers', wallpaperId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchStudioPrompts(
  uid: string
): Promise<StudioPromptRecord[]> {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/studioPrompts`;
  try {
    const q = query(
      collection(db, 'users', safeUid, 'studioPrompts'),
      where('ownerId', '==', safeUid),
      limit(20)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((docSnap) => {
        const d = docSnap.data();
        const createdMillis =
          d.createdAt && typeof d.createdAt.toMillis === 'function'
            ? (d.createdAt.toMillis() as number)
            : 0;
        return {
          id: docSnap.id,
          ownerId: String(d.ownerId ?? safeUid),
          title: String(d.title ?? 'Studio Scene'),
          prompt: String(d.prompt ?? ''),
          remixFromId:
            typeof d.remixFromId === 'string' ? d.remixFromId : undefined,
          _sort: createdMillis,
        };
      })
      .sort((a, b) => b._sort - a._sort)
      .map(({ _sort: _ignored, ...rest }) => rest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveStudioPrompt(
  uid: string,
  title: string,
  prompt: string,
  remixFromId?: string
): Promise<StudioPromptRecord> {
  const safeUid = sanitizeId(uid);
  const promptId = sanitizeId(`prompt-${Date.now()}`);
  const path = `users/${safeUid}/studioPrompts/${promptId}`;
  const cleanTitle = clampString(title, 120, 'Custom Studio Scene');
  const cleanPrompt = clampString(prompt, 400, 'Calm desktop scene');
  const cleanRemix = remixFromId ? sanitizeId(remixFromId) : undefined;

  const payload: Record<string, unknown> = {
    ownerId: safeUid,
    title: cleanTitle,
    prompt: cleanPrompt,
    createdAt: serverTimestamp(),
  };
  if (cleanRemix) payload.remixFromId = cleanRemix;

  try {
    await setDoc(doc(db, 'users', safeUid, 'studioPrompts', promptId), payload);
    return {
      id: promptId,
      ownerId: safeUid,
      title: cleanTitle,
      prompt: cleanPrompt,
      remixFromId: cleanRemix,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteStudioPrompt(
  uid: string,
  promptIdRaw: string
): Promise<void> {
  const safeUid = sanitizeId(uid);
  const promptId = sanitizeId(promptIdRaw);
  const path = `users/${safeUid}/studioPrompts/${promptId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'studioPrompts', promptId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
