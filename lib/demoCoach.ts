import type { CoachResult } from './types';
/**
 * FocusGarden on-device demo coach. Mirrors the Python backend in
 * api/coach.py (POST /api/coach) so the app works fully offline. Tips
 * are honest, rule based and labelled DEMO: they look at today's task
 * progress, focus minutes so far, the streak, and the time of day, and
 * give one short plain productivity tip. General productivity and
 * wellness only, never medical advice or diagnosis.
 */
export interface CoachInput {
  tasksDone: number;
  tasksTotal: number;
  focusMinutesToday: number;
  streak: number;
  hour: number;
}
export function buildDemoTip(input: CoachInput): CoachResult {
  const total = Math.max(1, Math.round(input.tasksTotal || 4));
  const done = Math.min(total, Math.max(0, Math.round(input.tasksDone || 0)));
  const hour = Math.min(23, Math.max(0, Math.round(input.hour || 10)));
  const mins = Math.max(0, Math.round(input.focusMinutesToday || 0));
  const streak = Math.max(0, Math.round(input.streak || 0));
  const remaining = total - done;
  let tip: string;
  if (done >= total && mins >= 25) {
    tip = 'Every task for today is done and you have ' + mins + ' focus minutes in the garden. Close the day kindly: write tomorrow first small task, then stop on purpose while you still feel fresh.';
  } else if (hour >= 21) {
    tip = 'It is late in the day. Skip the long session: pick the smallest open task, give it one gentle 25 minute round, and let the rest wait for tomorrow. Ending on time protects tomorrow focus.';
  } else if (mins === 0 && done === 0) {
    tip = 'Nothing started yet, and that is fine. Pick the easiest task on your list, set a 25 minute timer, and only ask for that one round. A small start grows the first plant of the day.';
  } else if (remaining === 1) {
    tip = 'Just one task left today. Give it a single 50 minute session with your phone in another room, then you can finish the day with a full row of plants.';
  } else if (streak >= 3) {
    tip = 'You are on a ' + streak + ' day streak, so protect the rhythm rather than the size: one steady 25 minute session keeps the garden growing. Consistency beats one heroic day.';
  } else {
    tip = 'You have ' + done + ' of ' + total + ' tasks done and ' + mins + ' focus minutes today. Choose the next task, silence notifications, and start a 25 minute round. Work in rounds, rest between them, and let each finished round grow a plant.';
  }
  return { tip, source: 'demo' };
}
