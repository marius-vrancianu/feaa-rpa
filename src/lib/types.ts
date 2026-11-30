export interface Item { t: string; d: string }

export interface Demo {
  id: string;
  lane?: 'rpa' | 'ai';
  title: string;
  scenario: string;
  steps: string[];
  /** YouTube video id, or null for a "Live in lecture" cue card. */
  videoUrl: string | null;
  /** Start offset in seconds. */
  start?: number;
  /** "What happens under the hood" text for live demos. */
  hood?: string;
}

export interface Era {
  years: string;
  short: string;
  title: string;
  context: string;
  merged?: boolean;
  badge?: string;
  rpaSub?: string;
  aiSub?: string;
  rpa: Item[];
  ai: Item[];
  demos: Demo[];
}

export type Flag = [kind: 'agent' | 'ai' | 'caution' | 'driver', text: string];

export interface Criterion {
  q: string;
  hint: string;
  caution?: boolean;
  yes?: Flag;
  no?: Flag;
}

export type VerdictId = 'classic' | 'hybrid' | 'agentic' | 'fix';
export interface Verdict { id: VerdictId; name: string; sub: string; rec: string }
export interface Preset { name: string; answers: number[] }

export type Suitability = 'classic' | 'hybrid' | 'agentic';
export interface Process { name: string; departments: string[]; suitability: Suitability }

export interface Role { id: string; name: string; blurb: string; agentic: string }
export interface Stage { name: string; roles: string[]; support: string[]; note: string; agentic?: string }
