import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { seedPlants, seedTasks } from './data';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { dayKey, speciesFor, streakDays, type HistoryEntry, type Plant, type TaskItem } from './types';

const TASKS_KEY = 'focusgarden:tasks:v1';
const PLANTS_KEY = 'focusgarden:plants:v1';
const HISTORY_KEY = 'focusgarden:history:v1';
const SEEDED_KEY = 'focusgarden:seeded:v1';
const HISTORY_LIMIT = 40;
export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  tasks: TaskItem[];
  plants: Plant[];
  streak: number;
  focusMinutesToday: number;
  sessionsToday: number;
  history: HistoryEntry[]; showDemoData: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  toggleTask: (id: string) => void;
  addTask: (label: string) => void;
  removeTask: (id: string) => void;
  resetTasks: () => void;
  completeSession: (minutes: number, taskLabel: string | null) => Plant;
  removePlant: (id: string) => void;
  reuseHistory: (entry: HistoryEntry) => void;
  recordHistory: (title: string, refId: string | null) => void; clearHistory: () => void; clearDemoData: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false); const histLoadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [tRaw, pRaw, hRaw, seeded] = await Promise.all([AsyncStorage.getItem(TASKS_KEY), AsyncStorage.getItem(PLANTS_KEY), AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(SEEDED_KEY)]);
    const t = loadJson<TaskItem[]>(tRaw);
    if (t && t.length > 0) setTasks(t); else if (!seeded) { setTasks(seedTasks()); await AsyncStorage.setItem(SEEDED_KEY, '1'); }
    const pl = loadJson<Plant[]>(pRaw);
    if (pl && pl.length > 0) setPlants(pl); else if (!seeded) setPlants(seedPlants());
    loadedRef.current = true; setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []); histLoadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks)).catch(() => undefined); }, [tasks]);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(plants)).catch(() => undefined); }, [plants]);
  useEffect(() => { if (!histLoadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const realPlants = useMemo(() => plants.filter((p) => !p.isDemo), [plants]);
  const streak = useMemo(() => streakDays(realPlants.map((p) => p.at)), [realPlants]);
  const [today] = useState(() => dayKey(Date.now()));
  const todayPlants = useMemo(() => realPlants.filter((p) => dayKey(p.at) === today), [realPlants, today]);
  const focusMinutesToday = useMemo(() => todayPlants.reduce((s, p) => s + p.minutes, 0), [todayPlants]);
  const sessionsToday = todayPlants.length;
  const showDemoData = useMemo(() => tasks.some((i) => i.isDemo) || plants.some((e) => e.isDemo), [tasks, plants]);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, refId: string | null) => { setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, refId, minutes: null, taskLabel: null }, ...prev].slice(0, HISTORY_LIMIT)); }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const toggleTask = useCallback((id: string) => { setTasks((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i))); }, []);
  const addTask = useCallback((label: string) => { setTasks((prev) => [...prev, { id: uid('task'), label: label.trim(), done: false, isDemo: false }]); }, []);
  const removeTask = useCallback((id: string) => { setTasks((prev) => prev.filter((i) => i.id !== id)); }, []);
  const resetTasks = useCallback(() => { setTasks((prev) => prev.map((i) => ({ ...i, done: false }))); }, []);
  const completeSession = useCallback((minutes: number, taskLabel: string | null): Plant => {
    const mins = Math.max(1, Math.round(minutes));
    let created: Plant | null = null;
    setPlants((prev) => {
      const sp = speciesFor(prev.filter((p) => !p.isDemo).length);
      created = { id: uid('plant'), species: sp.species, glyph: sp.glyph, minutes: mins, dateLabel: 'Today', isDemo: false, at: Date.now() };
      return [created, ...prev];
    });
    const plant = created as unknown as Plant;
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title: 'Focused ' + mins + ' min' + (taskLabel ? ' on ' + taskLabel : '') + ' and grew a plant', refId: plant ? plant.id : null, minutes: mins, taskLabel }, ...prev].slice(0, HISTORY_LIMIT));
    if (taskLabel) setTasks((prev) => prev.map((t) => (t.label === taskLabel && !t.done ? { ...t, done: true } : t)));
    return plant;
  }, []);
  const removePlant = useCallback((id: string) => { setPlants((prev) => prev.filter((e) => e.id !== id)); }, []);
  const reuseHistory = useCallback((entry: HistoryEntry) => {
    if (entry.taskLabel) setTasks((prev) => (prev.some((t) => t.label === entry.taskLabel) ? prev : [...prev, { id: uid('task'), label: entry.taskLabel as string, done: false, isDemo: false }]));
  }, []);
  const clearDemoData = useCallback(() => { setTasks((prev) => prev.filter((i) => !i.isDemo)); setPlants((prev) => prev.filter((e) => !e.isDemo)); }, []);
  const value: AppState = { tasks, plants, streak, focusMinutesToday, sessionsToday, history, showDemoData, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, toggleTask, addTask, removeTask, resetTasks, completeSession, removePlant, reuseHistory, recordHistory, clearHistory, clearDemoData };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
