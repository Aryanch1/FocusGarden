export interface TaskItem { id: string; label: string; done: boolean; isDemo: boolean; }
export interface Plant { id: string; species: string; glyph: string; minutes: number; dateLabel: string; isDemo: boolean; at: number; }
export interface HistoryEntry { id: string; at: number; title: string; refId: string | null; minutes: number | null; taskLabel: string | null; }
export interface CoachResult { tip: string; source: 'live' | 'demo'; }
export interface UserProfile { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export const DISCLAIMER = 'General productivity and wellness tips only, not medical advice. FocusGarden helps you plan focus time and build a steady work rhythm. It does not diagnose or treat any condition. If focus problems keep troubling you, please talk with a qualified professional.';
export const DEMO_NOTE = 'Demo tasks, 3 demo grown plants and demo history are shown so you can see how FocusGarden works. They are labelled DEMO and can be cleared in Settings.';
export const PRESETS = [25, 50, 90] as const;
export const SPECIES: { species: string; glyph: string }[] = [
  { species: 'Sunflower', glyph: '\u{1F33B}' },
  { species: 'Tulip', glyph: '\u{1F337}' },
  { species: 'Fern', glyph: '\u{1F33F}' },
  { species: 'Rose', glyph: '\u{1F339}' },
  { species: 'Herb pot', glyph: '\u{1FAB4}' },
  { species: 'Cherry sprout', glyph: '\u{1F338}' },
  { species: 'Cactus', glyph: '\u{1F335}' },
  { species: 'Leafy vine', glyph: '\u{1F343}' },
];
export function speciesFor(index: number): { species: string; glyph: string } {
  return SPECIES[((index % SPECIES.length) + SPECIES.length) % SPECIES.length];
}
export function dayKey(at: number): string {
  const d = new Date(at);
  return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
}
export function streakDays(sessionAts: number[]): number {
  if (!sessionAts.length) return 0;
  const days = new Set(sessionAts.map(dayKey));
  const dayMs = 24 * 60 * 60 * 1000;
  let cursor = Date.now();
  if (!days.has(dayKey(cursor))) cursor -= dayMs;
  let streak = 0;
  while (days.has(dayKey(cursor))) { streak += 1; cursor -= dayMs; }
  return streak;
}
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function mmss(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60); const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}
