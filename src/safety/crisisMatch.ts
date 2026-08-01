/* Decides when to offer support resources alongside a piece of content.

   The single rule this module exists to enforce: matching is ADDITIVE. It
   returns resources to show next to a post. It never returns a decision to
   hide, block, gate, delay, or edit anything a woman wrote. Callers that
   receive a match may only render a banner beside the content. */

import {
  RESOURCES,
  SIGNAL_COPY,
  SIGNAL_PHRASES,
  SIGNAL_TAGS,
  type SignalTier,
} from '../config/resources';
import type { Resource } from '../data/types';

export interface CrisisMatch {
  tier: SignalTier;
  title: string;
  body: string;
  resources: Resource[];
  /** Which tags triggered this, so the UI can be transparent about why. */
  matchedTags: string[];
}

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'");

function phraseHit(text: string, tier: SignalTier): boolean {
  const hay = norm(text);
  return SIGNAL_PHRASES[tier].some((p) => hay.includes(norm(p)));
}

function tagHits(tags: string[], tier: SignalTier): string[] {
  const set = new Set(SIGNAL_TAGS[tier]);
  return tags.filter((t) => set.has(t));
}

/** Resources to offer for a tier, front-line option first, capped at three. */
function resourcesFor(tier: SignalTier, tags: string[]): Resource[] {
  const frontlineId = tier === 'crisis' ? '988' : 'ndvh';
  const frontline = RESOURCES.find((r) => r.id === frontlineId);
  const byTag = RESOURCES.filter(
    (r) => r.id !== frontlineId && r.matchTags.some((t) => tags.includes(t)),
  );
  const out = frontline ? [frontline, ...byTag] : byTag;
  return out.slice(0, 3);
}

export function matchContent(text: string, tags: string[]): CrisisMatch | null {
  // Crisis outranks danger: if someone signals both, 988 goes first.
  for (const tier of ['crisis', 'danger'] as const) {
    const matchedTags = tagHits(tags, tier);
    if (matchedTags.length > 0 || phraseHit(text, tier)) {
      return {
        tier,
        ...SIGNAL_COPY[tier],
        resources: resourcesFor(tier, tags),
        matchedTags,
      };
    }
  }
  return null;
}

/** Convenience for post-shaped objects. */
export function matchPost(post: { title: string; body: string; tags: string[] }): CrisisMatch | null {
  return matchContent(`${post.title}\n${post.body}`, post.tags);
}

/* ────────────────────────────────────────────────────────────────────────────
   Third-party identification.

   The app is about the poster's own experience. Naming or identifying another
   person is a moderation concern, never a product feature — so this returns a
   gentle nudge to the author and, if they post anyway, flags for review. It
   does not block publishing, because a false positive silencing a survivor is
   the worse failure.
   ──────────────────────────────────────────────────────────────────────────── */

const IDENTIFIER_PATTERNS: { label: string; re: RegExp }[] = [
  { label: 'a full name', re: /\b(?:his|her|their)\s+name\s+is\s+\w+/i },
  { label: 'a social handle', re: /(?:^|\s)@[a-z0-9._]{3,}/i },
  { label: 'a phone number', re: /\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/ },
  { label: 'a workplace or address', re: /\b(?:he|she|they)\s+works?\s+at\s+[A-Z][\w&'-]+/ },
  { label: 'a link to a profile', re: /\b(?:instagram|facebook|linkedin|tiktok)\.com\/[\w.]+/i },
];

export function findsIdentifiers(text: string): string[] {
  return IDENTIFIER_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.label);
}
