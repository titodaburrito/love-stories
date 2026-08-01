export type PostType = 'story' | 'ask' | 'vent';
export type Visibility = 'public' | 'circle';

export type VerificationStatus = 'unverified' | 'pending' | 'verified';

export interface User {
  id: string;
  displayName: string;
  /** Pseudonymous handle shown beside the display name. */
  handle: string;
  /** Two-letter monogram + hue index drive the generated avatar; no photos anywhere. */
  hue: number;
  bio: string;
  verification: VerificationStatus;
  joinedCircleIds: string[];
  /** tag -> weight. Drives feed ranking and circle suggestions, transparently. */
  engagedTags: Record<string, number>;
  savedPostIds: string[];
  /** Prototype-only: gives this persona access to the moderation queue. */
  isModerator: boolean;
  settings: UserSettings;
  createdAt: number;
}

export interface UserSettings {
  theme: 'system' | 'light' | 'dark';
  /** Blur posts carrying heavy tags until the reader opts in. */
  contentWarnings: boolean;
  /** Show the crisis support banner alongside matching posts. */
  supportBanners: boolean;
  /** Suggest Circles after posting with a sensitive tag. */
  circleSuggestions: boolean;
}

export interface Post {
  id: string;
  authorId: string;
  type: PostType;
  title: string;
  body: string;
  tags: string[];
  visibility: Visibility;
  /** Set when visibility === 'circle'. */
  circleId: string | null;
  /** User ids of members modelled as accounts in this prototype. */
  relatedBy: string[];
  /** Stands in for the wider membership that has no account object here.
      PRODUCTION: with a real backend this collapses into a single count. */
  seedRelates: number;
  createdAt: number;
  hidden: boolean;
  removed: boolean;
}

/** Support reaction keys are shared by all three post types; Vent uses only these. */
export type ReactionKey = 'heard' | 'hard' | 'notOverreacting' | 'strength' | 'withYou';

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  body: string;
  /** reaction key -> user ids who chose it */
  reactions: Partial<Record<ReactionKey, string[]>>;
  /** Baseline from members without account objects — see Post.seedRelates. */
  seedReactions: Partial<Record<ReactionKey, number>>;
  /** Asks only: user ids who marked this response helpful. */
  helpfulVotes: string[];
  seedHelpful: number;
  createdAt: number;
  removed: boolean;
}

export interface Circle {
  id: string;
  name: string;
  description: string;
  /** A one-line promise about how this circle behaves. */
  charter: string;
  tags: string[];
  memberIds: string[];
  /** Abuse-focused circles need moderators trained for it, not generalists. */
  needsSpecializedModeration: boolean;
  createdAt: number;
}

export interface JournalEntry {
  id: string;
  authorId: string;
  body: string;
  mood: string | null;
  tags: string[];
  createdAt: number;
}

export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export interface Report {
  id: string;
  targetType: 'post' | 'comment';
  targetId: string;
  reporterId: string;
  reason: string;
  detail: string;
  status: ReportStatus;
  /** Set by the crisis matcher: flagged content routed to specialized review. */
  needsSpecializedReview: boolean;
  createdAt: number;
  resolvedAt: number | null;
  resolutionNote: string;
}

export interface Meta {
  key: string;
  value: unknown;
}

/** Resources are configuration, not user data — see src/config/resources.ts. */
export interface Resource {
  id: string;
  name: string;
  description: string;
  contact: string;
  contactHref: string;
  secondary?: string;
  hours: string;
  /** Tags that cause this resource to surface in the support banner. */
  matchTags: string[];
  /** Always show this one for any crisis match — the front-line option. */
  frontline?: boolean;
  kind: 'hotline' | 'text' | 'directory' | 'info';
}

export interface Therapist {
  id: string;
  name: string;
  credentials: string;
  focus: string[];
  modality: string;
  location: string;
  sliding: boolean;
  note: string;
}
