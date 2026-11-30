import type { VerdictId } from './types';

export type Answer = boolean | null;

/**
 * Verdict logic. Criteria are referenced by index (0 = #1 … 9 = #10):
 * 0 rule-driven · 1 high-volume · 2 structured inputs · 3 error-prone · 4 volatile UI
 * 5 clear start/end · 6 data-intensive · 7 off-hours · 8 sensitive data · 9 low exceptions
 */
export function scoreFeasibility(a: Answer[]) {
  const answered = a.filter(v => v !== null).length;
  let win: VerdictId | null = null;
  if (answered >= 3) {
    if (a[5] === false && (a[2] === false || a[1] === false)) win = 'fix';
    else if (a[0] === false || a[1] === false || a[4] === true) win = 'agentic';
    else if (a[2] === false || a[9] === false) win = 'hybrid';
    else win = 'classic';
  }
  const cnt = (arr: boolean[]) => arr.filter(Boolean).length;
  const score: Record<VerdictId, number> = {
    classic: cnt([a[0] === true, a[1] === true, a[2] === true, a[4] === false, a[5] === true, a[6] === true, a[9] === true]) / 7,
    hybrid: (cnt([a[0] === true, a[1] === true, a[5] === true, a[6] === true]) + (a[2] === false || a[9] === false ? 2 : 0)) / 6,
    agentic: cnt([a[0] === false, a[9] === false, a[4] === true, a[1] === false, a[2] === false]) / 5,
    fix: cnt([a[5] === false, a[2] === false, a[1] === false, a[0] === false && a[9] === false]) / 4,
  };
  // The winning verdict always shows the highest "% fit".
  if (win) {
    const others = (Object.keys(score) as VerdictId[]).filter(k => k !== win).map(k => score[k]);
    score[win] = Math.min(1, Math.max(score[win], Math.max(...others) + 0.12));
  }
  return { answered, win, score };
}
