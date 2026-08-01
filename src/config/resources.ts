/* ────────────────────────────────────────────────────────────────────────────
   SAFETY CONFIG — the one file to edit when resources change.

   Every hotline below was verified against the operating organization's own
   published contact page in July 2026. Numbers and program names do change:
   re-verify on a schedule and update here. Nothing else in the app hardcodes a
   phone number.

   PRODUCTION: this file should be served from a CMS or config endpoint so
   resources can be corrected without shipping a client release — a wrong
   hotline number in a crisis surface is a safety incident, not a bug.
   PRODUCTION: resources are US-only. Detect locale and serve a regional set
   before launching anywhere else; showing a US number to a user abroad is worse
   than showing none.
   ──────────────────────────────────────────────────────────────────────────── */

import type { Resource, Therapist } from '../data/types';

export const RESOURCES: Resource[] = [
  {
    id: 'ndvh',
    name: 'National Domestic Violence Hotline',
    description:
      'Free, confidential support 24/7 for anyone questioning, experiencing, or leaving an abusive relationship. Advocates help with safety planning — you do not have to be ready to leave to call.',
    contact: '1-800-799-7233',
    contactHref: 'tel:18007997233',
    secondary: 'Text START to 88788 · TTY 1-800-787-3224 · thehotline.org',
    hours: '24 hours, every day',
    matchTags: [
      'healing-from-abuse',
      'controlling-partner',
      'leaving-him',
      'afraid',
      'emotional-abuse',
      'safety-planning',
      'financial-abuse',
    ],
    frontline: true,
    kind: 'hotline',
  },
  {
    id: '988',
    name: '988 Suicide & Crisis Lifeline',
    description:
      'Call or text 988 to reach a trained crisis counselor for thoughts of suicide, emotional distress, or substance use — for yourself or someone you are worried about.',
    contact: '988',
    contactHref: 'tel:988',
    secondary: 'Call or text 988 · chat at 988lifeline.org',
    hours: '24 hours, every day',
    matchTags: ['crisis', 'self-harm', 'hopeless', 'grief'],
    frontline: true,
    kind: 'hotline',
  },
  {
    id: 'rainn',
    name: 'RAINN — National Sexual Assault Hotline',
    description:
      'Confidential support for survivors of sexual assault, including assault by a partner or spouse. Connects you to a trained staff member at a local provider.',
    contact: '800-656-4673',
    contactHref: 'tel:8006564673',
    secondary: 'Online chat at hotline.rainn.org',
    hours: '24 hours, every day',
    matchTags: ['sexual-assault', 'coercion', 'healing-from-abuse'],
    kind: 'hotline',
  },
  {
    id: 'loveisrespect',
    name: 'love is respect',
    description:
      'Peer advocates who focus on dating relationships — recognising unhealthy patterns, setting boundaries, and figuring out whether what you are experiencing is abuse.',
    contact: '1-866-331-9474',
    contactHref: 'tel:18663319474',
    secondary: 'Text LOVEIS to 22522 · loveisrespect.org',
    hours: '24 hours, every day',
    matchTags: ['dating-advice', 'controlling-partner', 'situationship', 'boundaries'],
    kind: 'hotline',
  },
  {
    id: 'stronghearts',
    name: 'StrongHearts Native Helpline',
    description:
      'Culturally appropriate support for Native Americans and Alaska Natives affected by domestic, dating, or sexual violence.',
    contact: '1-844-762-8483',
    contactHref: 'tel:18447628483',
    secondary: 'strongheartshelpline.org',
    hours: '24 hours, every day',
    matchTags: ['healing-from-abuse', 'controlling-partner'],
    kind: 'hotline',
  },
  {
    id: 'translifeline',
    name: 'Trans Lifeline',
    description:
      'A peer support line run by and for trans people. No non-consensual active rescue — they will not call emergency services on you without your consent.',
    contact: '1-877-565-8860',
    contactHref: 'tel:18775658860',
    secondary: 'translifeline.org',
    hours: 'Daily · staffed hours vary',
    matchTags: ['crisis', 'hopeless'],
    kind: 'hotline',
  },
  {
    id: 'womenslaw',
    name: 'WomensLaw.org',
    description:
      'Plain-language legal information by state: restraining orders, custody, divorce, and housing protections for survivors. Includes an email hotline.',
    contact: 'womenslaw.org',
    contactHref: 'https://www.womenslaw.org',
    hours: 'Always available online',
    matchTags: ['leaving-him', 'safety-planning', 'divorce', 'co-parenting', 'financial-abuse'],
    kind: 'info',
  },
  {
    id: 'safety-plan',
    name: 'Make a safety plan',
    description:
      'A personalised, step-by-step plan for staying safer — whether you are staying, preparing to leave, or already out. Can be built with an advocate over the phone or chat.',
    contact: 'thehotline.org/plan-for-safety',
    contactHref: 'https://www.thehotline.org/plan-for-safety/',
    hours: 'Always available online',
    matchTags: ['leaving-him', 'safety-planning', 'afraid', 'controlling-partner'],
    kind: 'info',
  },
];

/* ────────────────────────────────────────────────────────────────────────────
   Crisis signals.

   Two tiers, because the right resource differs. `danger` routes to the DV
   hotline; `crisis` routes to 988. Matching is ADDITIVE ONLY — it may surface a
   banner beside a post, and may never hide, gate, block, or delay it. A woman
   describing her own life is not doing something wrong.

   PRODUCTION: keyword matching is deliberately narrow to avoid patronising
   false positives. A real deployment should pair it with human review rather
   than reach for a classifier that silently expands what gets flagged.
   ──────────────────────────────────────────────────────────────────────────── */

export type SignalTier = 'crisis' | 'danger';

export const SIGNAL_TAGS: Record<SignalTier, string[]> = {
  crisis: ['crisis', 'self-harm', 'hopeless'],
  danger: [
    'healing-from-abuse',
    'controlling-partner',
    'leaving-him',
    'afraid',
    'emotional-abuse',
    'financial-abuse',
    'sexual-assault',
    'safety-planning',
    'coercion',
  ],
};

export const SIGNAL_PHRASES: Record<SignalTier, string[]> = {
  crisis: [
    'kill myself',
    'end my life',
    'want to die',
    "don't want to be here",
    'do not want to be here',
    'no reason to live',
    'hurt myself',
    'hurting myself',
    'end it all',
  ],
  danger: [
    'hit me',
    'hits me',
    'punched me',
    'choked me',
    'grabbed me',
    'threw me',
    'afraid of him',
    'scared of him',
    'scared of her',
    'threatened me',
    'threatens me',
    "won't let me leave",
    'will not let me leave',
    "won't let me see",
    'took my phone',
    'took my keys',
    'controls my money',
    'controls the money',
    'restraining order',
    'forced me',
    'made me have sex',
    'follows me',
    'following me everywhere',
    'not safe at home',
    "i'm not safe",
    'i am not safe',
  ],
};

/** Copy for the support banner, per tier. Warm, brief, never alarmed. */
export const SIGNAL_COPY: Record<SignalTier, { title: string; body: string }> = {
  crisis: {
    title: 'You deserve support right now',
    body: 'If things feel unbearable, someone is available to talk this through with you any hour of the day.',
  },
  danger: {
    title: 'Support is here if you want it',
    body: 'What you are describing is something advocates help with every day — including safety planning, whether or not you are thinking about leaving.',
  },
};

/* ────────────────────────────────────────────────────────────────────────────
   Therapist directory.

   PRODUCTION: this is illustrative sample data for the prototype. A live
   directory must verify licensure against state boards, refresh availability,
   and never present unvetted practitioners to a user in distress.
   ──────────────────────────────────────────────────────────────────────────── */

export const THERAPISTS: Therapist[] = [
  {
    id: 't1',
    name: 'Dr. Ama Oyelaran',
    credentials: 'PsyD, Licensed Psychologist',
    focus: ['Trauma & PTSD', 'Coercive control', 'Anxiety'],
    modality: 'EMDR, CBT',
    location: 'Telehealth — 14 states',
    sliding: true,
    note: 'Focuses on recovery after long-term controlling relationships.',
  },
  {
    id: 't2',
    name: 'Renata Iglesias',
    credentials: 'LCSW',
    focus: ['Divorce & separation', 'Co-parenting', 'Grief'],
    modality: 'Narrative therapy',
    location: 'Telehealth — nationwide',
    sliding: true,
    note: 'Works with women rebuilding after long marriages end.',
  },
  {
    id: 't3',
    name: 'Priya Raghunathan',
    credentials: 'LMFT',
    focus: ['Attachment', 'Situationships', 'Self-worth'],
    modality: 'Emotionally focused therapy',
    location: 'Telehealth — CA, NY, TX',
    sliding: false,
    note: 'Specialises in repeated patterns in dating and early relationships.',
  },
  {
    id: 't4',
    name: 'Dr. Hannah Weiss',
    credentials: 'PhD, Licensed Psychologist',
    focus: ['Infidelity', 'Betrayal trauma', 'Couples repair'],
    modality: 'Gottman method, ACT',
    location: 'Chicago, IL + telehealth',
    sliding: false,
    note: 'Sees individuals deciding whether to stay after an affair.',
  },
  {
    id: 't5',
    name: 'Camille Boucher',
    credentials: 'LPC',
    focus: ['Trauma & PTSD', 'Sexual assault', 'Body & safety'],
    modality: 'Somatic experiencing',
    location: 'Telehealth — 9 states',
    sliding: true,
    note: 'Body-based work for survivors who find talk therapy hard to sit with.',
  },
  {
    id: 't6',
    name: 'Dr. Joy Nakamura',
    credentials: 'PsyD',
    focus: ['First heartbreak', 'Young adults', 'Anxiety'],
    modality: 'CBT, DBT skills',
    location: 'Telehealth — nationwide',
    sliding: true,
    note: 'Works mostly with women in their late teens and twenties.',
  },
];

/** Ways to find care beyond the sample directory above. */
export const FINDING_CARE = [
  {
    id: 'openpath',
    name: 'Open Path Collective',
    detail: 'Sessions at a reduced rate for people without adequate insurance.',
    href: 'https://openpathcollective.org',
  },
  {
    id: 'psychtoday',
    name: 'Psychology Today directory',
    detail: 'Filter by insurance, specialty, sliding scale, and telehealth.',
    href: 'https://www.psychologytoday.com/us/therapists',
  },
  {
    id: 'localdv',
    name: 'Your local DV program',
    detail:
      'Most offer free counselling and support groups to survivors, no shelter stay required. The Hotline can connect you to yours.',
    href: 'https://www.thehotline.org',
  },
];
