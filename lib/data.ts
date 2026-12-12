import type { Plant, TaskItem } from './types';
/** Seeded demo data, clearly labelled DEMO in the app and clearable in Settings: sample tasks for today and 3 grown plants. */
export function seedTasks(): TaskItem[] {
  return [
    { id: 'demo-t1', label: 'Draft the project outline', done: true, isDemo: true },
    { id: 'demo-t2', label: 'Read one chapter of the study book', done: false, isDemo: true },
    { id: 'demo-t3', label: 'Reply to the two waiting emails', done: false, isDemo: true },
    { id: 'demo-t4', label: 'Plan tomorrow in five quiet minutes', done: false, isDemo: true },
  ];
}
export function seedPlants(): Plant[] {
  const now = Date.now(); const day = 24 * 60 * 60 * 1000;
  return [
    { id: 'demo-p1', species: 'Sunflower', glyph: '\u{1F33B}', minutes: 25, dateLabel: 'Yesterday', isDemo: true, at: now - day },
    { id: 'demo-p2', species: 'Fern', glyph: '\u{1F33F}', minutes: 50, dateLabel: 'Yesterday', isDemo: true, at: now - day - 60000 },
    { id: 'demo-p3', species: 'Tulip', glyph: '\u{1F337}', minutes: 25, dateLabel: '2 days ago', isDemo: true, at: now - 2 * day },
  ];
}
