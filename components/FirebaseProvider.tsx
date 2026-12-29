'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import {
  StudioPromptRecord,
  deleteStudioPrompt,
  ensureUserProfile,
  fetchSavedWallpapers,
  fetchStudioPrompts,
  removeWallpaperFromCloud,
  saveStudioPrompt,
  saveWallpaperToCloud,
} from '@/lib/firestoreSync';
import { SAVED_IDS_STORAGE_KEY, WallpaperItem } from '@/lib/wallpapers';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  syncError: string | null;
  savedIds: string[];
  promptHistory: StudioPromptRecord[];
  isSigningIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
  toggleSavedWallpaper: (item: WallpaperItem) => Promise<void>;
  recordStudioPrompt: (
    title: string,
    prompt: string,
    remixFromId?: string
  ) => Promise<void>;
  removeStudioPromptItem: (promptId: string) => Promise<void>;
  clearSyncError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function readLocalSavedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeLocalSavedIds(ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SAVED_IDS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage write errors
  }
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [promptHistory, setPromptHistory] = useState<StudioPromptRecord[]>([]);

  // Subscribe to auth state and hydrate local or cloud state inside async callbacks
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setSavedIds(readLocalSavedIds());
        setPromptHistory([]);
        return;
      }

      try {
        setSyncError(null);
        await ensureUserProfile(nextUser);
        const [cloudSaved, cloudPrompts] = await Promise.all([
          fetchSavedWallpapers(nextUser.uid),
          fetchStudioPrompts(nextUser.uid),
        ]);
        const ids = cloudSaved.map((entry) => entry.wallpaperId);
        setSavedIds(ids);
        writeLocalSavedIds(ids);
        setPromptHistory(cloudPrompts);
      } catch {
        setSavedIds(readLocalSavedIds());
        setSyncError('Cloud sync unavailable right now. Using local storage.');
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setSyncError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Sign-in was cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setSyncError('Unable to sign in with Google right now.');
      }
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const logOut = useCallback(async () => {
    setSyncError(null);
    try {
      await signOut(auth);
    } catch {
      setSyncError('Unable to sign out right now.');
    }
  }, []);

  const toggleSavedWallpaper = useCallback(
    async (item: WallpaperItem) => {
      const currentlySaved = savedIds.includes(item.id);
      const next = currentlySaved
        ? savedIds.filter((id) => id !== item.id)
        : [...savedIds, item.id];

      // Optimistic local update
      setSavedIds(next);
      writeLocalSavedIds(next);

      if (!user) return;

      try {
        if (currentlySaved) {
          await removeWallpaperFromCloud(user.uid, item.id);
        } else {
          await saveWallpaperToCloud(user.uid, item);
        }
        setSyncError(null);
      } catch {
        // Revert optimistic state on failure
        setSavedIds(savedIds);
        writeLocalSavedIds(savedIds);
        setSyncError('Could not update saved wallpapers in cloud.');
      }
    },
    [savedIds, user]
  );

  const recordStudioPrompt = useCallback(
    async (title: string, prompt: string, remixFromId?: string) => {
      if (!user) return;
      try {
        const saved = await saveStudioPrompt(
          user.uid,
          title,
          prompt,
          remixFromId
        );
        setPromptHistory((prev) => [saved, ...prev].slice(0, 20));
      } catch {
        setSyncError('Generated scene ready locally, but prompt history failed to sync.');
      }
    },
    [user]
  );

  const removeStudioPromptItem = useCallback(
    async (promptId: string) => {
      if (!user) return;
      const previous = promptHistory;
      setPromptHistory((prev) => prev.filter((item) => item.id !== promptId));
      try {
        await deleteStudioPrompt(user.uid, promptId);
      } catch {
        setPromptHistory(previous);
        setSyncError('Could not delete prompt from cloud.');
      }
    },
    [promptHistory, user]
  );

  const clearSyncError = useCallback(() => setSyncError(null), []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        syncError,
        savedIds,
        promptHistory,
        isSigningIn,
        signInWithGoogle,
        logOut,
        toggleSavedWallpaper,
        recordStudioPrompt,
        removeStudioPromptItem,
        clearSyncError,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider.');
  }
  return ctx;
}
