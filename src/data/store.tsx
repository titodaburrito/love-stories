import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import * as db from './db';
import { SEED_CIRCLES, SEED_COMMENTS, SEED_POSTS, SEED_USERS } from './seed';
import type {
  Circle,
  Comment,
  JournalEntry,
  Post,
  PostType,
  ReactionKey,
  Report,
  User,
  UserSettings,
  VerificationStatus,
  Visibility,
} from './types';

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Math.random().toString(36).slice(2)}-${Date.now()}`;

interface Snapshot {
  users: User[];
  posts: Post[];
  comments: Comment[];
  circles: Circle[];
  journal: JournalEntry[];
  reports: Report[];
}

const EMPTY: Snapshot = {
  users: [],
  posts: [],
  comments: [],
  circles: [],
  journal: [],
  reports: [],
};

export interface NewPostInput {
  type: PostType;
  title: string;
  body: string;
  tags: string[];
  visibility: Visibility;
  circleId: string | null;
}

interface StoreValue extends Snapshot {
  ready: boolean;
  /** The account the viewer created. Null until signup completes. */
  ownerId: string | null;
  /** Signup alone does not end onboarding — verification and interests follow it,
      and the account has to exist before those steps can write to it. */
  onboarded: boolean;
  completeOnboarding(): Promise<void>;
  /** Whose eyes we are currently looking through (owner, or a demo persona). */
  currentUser: User | null;
  isPersona: boolean;

  signUp(input: { displayName: string; handle: string }): Promise<User>;
  setVerification(status: VerificationStatus): Promise<void>;
  updateSettings(patch: Partial<UserSettings>): Promise<void>;

  createPost(input: NewPostInput): Promise<Post>;
  deletePost(postId: string): Promise<void>;
  toggleRelate(postId: string): Promise<void>;
  toggleSave(postId: string): Promise<void>;
  hidePost(postId: string, hidden: boolean): Promise<void>;

  addComment(postId: string, body: string): Promise<Comment>;
  toggleReaction(commentId: string, key: ReactionKey): Promise<void>;
  toggleHelpful(commentId: string): Promise<void>;

  joinCircle(circleId: string): Promise<void>;
  leaveCircle(circleId: string): Promise<void>;

  addJournalEntry(input: { body: string; mood: string | null; tags: string[] }): Promise<void>;
  deleteJournalEntry(id: string): Promise<void>;

  reportContent(input: {
    targetType: 'post' | 'comment';
    targetId: string;
    reason: string;
    detail: string;
    needsSpecializedReview: boolean;
  }): Promise<void>;
  resolveReport(id: string, status: 'resolved' | 'dismissed', note: string): Promise<void>;

  noteTagEngagement(tags: string[]): void;
  switchPersona(userId: string): Promise<void>;
  resetEverything(): Promise<void>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [snap, setSnap] = useState<Snapshot>(EMPTY);
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [onboarded, setOnboarded] = useState(false);
  const [ready, setReady] = useState(false);

  /* Tag-engagement writes are batched: browsing shouldn't cause a write per scroll. */
  const pendingTags = useRef<Record<string, number>>({});
  const flushTimer = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const seeded = await db.getMeta('seeded', false);
      if (!seeded) {
        await Promise.all([
          db.putMany('users', SEED_USERS),
          db.putMany('posts', SEED_POSTS),
          db.putMany('comments', SEED_COMMENTS),
          db.putMany('circles', SEED_CIRCLES),
        ]);
        await db.setMeta('seeded', true);
      }
      const [loaded, owner, viewing, done] = await Promise.all([
        db.loadSnapshot(),
        db.getMeta<string | null>('ownerId', null),
        db.getMeta<string | null>('viewingAs', null),
        db.getMeta<boolean>('onboarded', false),
      ]);
      if (cancelled) return;
      setSnap(loaded);
      setOwnerId(owner);
      setCurrentUserId(viewing ?? owner);
      setOnboarded(done);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentUser = useMemo(
    () => snap.users.find((u) => u.id === currentUserId) ?? null,
    [snap.users, currentUserId],
  );

  /* ---- generic persisted updaters ---- */

  const saveUser = useCallback(async (next: User) => {
    await db.put('users', next);
    setSnap((s) => ({ ...s, users: s.users.map((u) => (u.id === next.id ? next : u)) }));
  }, []);

  const savePost = useCallback(async (next: Post) => {
    await db.put('posts', next);
    setSnap((s) => ({ ...s, posts: s.posts.map((p) => (p.id === next.id ? next : p)) }));
  }, []);

  const saveComment = useCallback(async (next: Comment) => {
    await db.put('comments', next);
    setSnap((s) => ({ ...s, comments: s.comments.map((c) => (c.id === next.id ? next : c)) }));
  }, []);

  const saveCircle = useCallback(async (next: Circle) => {
    await db.put('circles', next);
    setSnap((s) => ({ ...s, circles: s.circles.map((c) => (c.id === next.id ? next : c)) }));
  }, []);

  /* ---- account ---- */

  const signUp = useCallback(
    async (input: { displayName: string; handle: string }) => {
      const user: User = {
        id: uid(),
        displayName: input.displayName.trim(),
        handle: input.handle.trim().replace(/^@/, ''),
        hue: Math.floor(Math.random() * 360),
        bio: '',
        // PRODUCTION: verification state must be owned by the server. A client-set
        // "verified" flag is trivially forged, and the whole point of it here is
        // keeping abusers out of a survivor space.
        verification: 'unverified',
        joinedCircleIds: [],
        engagedTags: {},
        savedPostIds: [],
        isModerator: false,
        settings: {
          theme: 'system',
          contentWarnings: true,
          supportBanners: true,
          circleSuggestions: true,
        },
        createdAt: Date.now(),
      };
      await db.put('users', user);
      await db.setMeta('ownerId', user.id);
      await db.setMeta('viewingAs', user.id);
      setSnap((s) => ({ ...s, users: [...s.users, user] }));
      setOwnerId(user.id);
      setCurrentUserId(user.id);
      return user;
    },
    [],
  );

  const completeOnboarding = useCallback(async () => {
    await db.setMeta('onboarded', true);
    setOnboarded(true);
  }, []);

  const setVerification = useCallback(
    async (status: VerificationStatus) => {
      if (!currentUser) return;
      await saveUser({ ...currentUser, verification: status });
    },
    [currentUser, saveUser],
  );

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      if (!currentUser) return;
      await saveUser({ ...currentUser, settings: { ...currentUser.settings, ...patch } });
    },
    [currentUser, saveUser],
  );

  /* ---- posts ---- */

  const createPost = useCallback(
    async (input: NewPostInput) => {
      if (!currentUser) throw new Error('Not signed in');
      const post: Post = {
        id: uid(),
        authorId: currentUser.id,
        type: input.type,
        title: input.title.trim(),
        body: input.body.trim(),
        tags: input.tags,
        visibility: input.visibility,
        circleId: input.visibility === 'circle' ? input.circleId : null,
        relatedBy: [],
        seedRelates: 0,
        createdAt: Date.now(),
        hidden: false,
        removed: false,
      };
      await db.put('posts', post);
      setSnap((s) => ({ ...s, posts: [...s.posts, post] }));
      return post;
    },
    [currentUser],
  );

  const deletePost = useCallback(async (postId: string) => {
    await db.remove('posts', postId);
    setSnap((s) => ({
      ...s,
      posts: s.posts.filter((p) => p.id !== postId),
      comments: s.comments.filter((c) => c.postId !== postId),
    }));
  }, []);

  const toggleRelate = useCallback(
    async (postId: string) => {
      if (!currentUser) return;
      const post = snap.posts.find((p) => p.id === postId);
      if (!post) return;
      const has = post.relatedBy.includes(currentUser.id);
      await savePost({
        ...post,
        relatedBy: has
          ? post.relatedBy.filter((id) => id !== currentUser.id)
          : [...post.relatedBy, currentUser.id],
      });
    },
    [currentUser, snap.posts, savePost],
  );

  const toggleSave = useCallback(
    async (postId: string) => {
      if (!currentUser) return;
      const has = currentUser.savedPostIds.includes(postId);
      await saveUser({
        ...currentUser,
        savedPostIds: has
          ? currentUser.savedPostIds.filter((id) => id !== postId)
          : [postId, ...currentUser.savedPostIds],
      });
    },
    [currentUser, saveUser],
  );

  const hidePost = useCallback(
    async (postId: string, hidden: boolean) => {
      const post = snap.posts.find((p) => p.id === postId);
      if (post) await savePost({ ...post, hidden });
    },
    [snap.posts, savePost],
  );

  /* ---- comments ---- */

  const addComment = useCallback(
    async (postId: string, body: string) => {
      if (!currentUser) throw new Error('Not signed in');
      const c: Comment = {
        id: uid(),
        postId,
        authorId: currentUser.id,
        body: body.trim(),
        reactions: {},
        seedReactions: {},
        helpfulVotes: [],
        seedHelpful: 0,
        createdAt: Date.now(),
        removed: false,
      };
      await db.put('comments', c);
      setSnap((s) => ({ ...s, comments: [...s.comments, c] }));
      return c;
    },
    [currentUser],
  );

  const toggleReaction = useCallback(
    async (commentId: string, key: ReactionKey) => {
      if (!currentUser) return;
      const c = snap.comments.find((x) => x.id === commentId);
      if (!c) return;
      const list = c.reactions[key] ?? [];
      const has = list.includes(currentUser.id);
      await saveComment({
        ...c,
        reactions: {
          ...c.reactions,
          [key]: has ? list.filter((id) => id !== currentUser.id) : [...list, currentUser.id],
        },
      });
    },
    [currentUser, snap.comments, saveComment],
  );

  const toggleHelpful = useCallback(
    async (commentId: string) => {
      if (!currentUser) return;
      const c = snap.comments.find((x) => x.id === commentId);
      if (!c) return;
      const has = c.helpfulVotes.includes(currentUser.id);
      await saveComment({
        ...c,
        helpfulVotes: has
          ? c.helpfulVotes.filter((id) => id !== currentUser.id)
          : [...c.helpfulVotes, currentUser.id],
      });
    },
    [currentUser, snap.comments, saveComment],
  );

  /* ---- circles ---- */

  const joinCircle = useCallback(
    async (circleId: string) => {
      if (!currentUser) return;
      const circle = snap.circles.find((c) => c.id === circleId);
      if (!circle || currentUser.joinedCircleIds.includes(circleId)) return;
      await saveCircle({ ...circle, memberIds: [...circle.memberIds, currentUser.id] });
      await saveUser({
        ...currentUser,
        joinedCircleIds: [...currentUser.joinedCircleIds, circleId],
      });
    },
    [currentUser, snap.circles, saveCircle, saveUser],
  );

  const leaveCircle = useCallback(
    async (circleId: string) => {
      if (!currentUser) return;
      const circle = snap.circles.find((c) => c.id === circleId);
      if (circle) {
        await saveCircle({
          ...circle,
          memberIds: circle.memberIds.filter((id) => id !== currentUser.id),
        });
      }
      await saveUser({
        ...currentUser,
        joinedCircleIds: currentUser.joinedCircleIds.filter((id) => id !== circleId),
      });
    },
    [currentUser, snap.circles, saveCircle, saveUser],
  );

  /* ---- journal (private; never joins any public read path) ---- */

  const addJournalEntry = useCallback(
    async (input: { body: string; mood: string | null; tags: string[] }) => {
      if (!currentUser) return;
      const entry: JournalEntry = {
        id: uid(),
        authorId: currentUser.id,
        body: input.body.trim(),
        mood: input.mood,
        tags: input.tags,
        createdAt: Date.now(),
      };
      await db.put('journal', entry);
      setSnap((s) => ({ ...s, journal: [...s.journal, entry] }));
    },
    [currentUser],
  );

  const deleteJournalEntry = useCallback(async (id: string) => {
    await db.remove('journal', id);
    setSnap((s) => ({ ...s, journal: s.journal.filter((e) => e.id !== id) }));
  }, []);

  /* ---- reports & moderation ---- */

  const reportContent = useCallback(
    async (input: {
      targetType: 'post' | 'comment';
      targetId: string;
      reason: string;
      detail: string;
      needsSpecializedReview: boolean;
    }) => {
      if (!currentUser) return;
      const report: Report = {
        id: uid(),
        targetType: input.targetType,
        targetId: input.targetId,
        reporterId: currentUser.id,
        reason: input.reason,
        detail: input.detail.trim(),
        status: 'open',
        needsSpecializedReview: input.needsSpecializedReview,
        createdAt: Date.now(),
        resolvedAt: null,
        resolutionNote: '',
      };
      // PRODUCTION: a report must reach trained human moderators with an SLA,
      // and reports touching abuse or immediate danger need a faster lane and
      // reviewers trained for it. This queue is local and simulated.
      await db.put('reports', report);
      setSnap((s) => ({ ...s, reports: [...s.reports, report] }));
    },
    [currentUser],
  );

  const resolveReport = useCallback(
    async (id: string, status: 'resolved' | 'dismissed', note: string) => {
      const r = snap.reports.find((x) => x.id === id);
      if (!r) return;
      const next: Report = {
        ...r,
        status,
        resolutionNote: note,
        resolvedAt: Date.now(),
      };
      await db.put('reports', next);
      setSnap((s) => ({ ...s, reports: s.reports.map((x) => (x.id === id ? next : x)) }));
    },
    [snap.reports],
  );

  /* ---- feed personalisation ---- */

  const noteTagEngagement = useCallback(
    (tags: string[]) => {
      if (!currentUser || tags.length === 0) return;
      for (const t of tags) {
        pendingTags.current[t] = (pendingTags.current[t] ?? 0) + 1;
      }
      if (flushTimer.current != null) return;
      flushTimer.current = window.setTimeout(() => {
        flushTimer.current = null;
        const batch = pendingTags.current;
        pendingTags.current = {};
        setSnap((s) => {
          const me = s.users.find((u) => u.id === currentUser.id);
          if (!me) return s;
          const engagedTags = { ...me.engagedTags };
          for (const [t, n] of Object.entries(batch)) {
            engagedTags[t] = (engagedTags[t] ?? 0) + n;
          }
          const next = { ...me, engagedTags };
          void db.put('users', next);
          return { ...s, users: s.users.map((u) => (u.id === next.id ? next : u)) };
        });
      }, 900);
    },
    [currentUser],
  );

  /* ---- prototype persona switching ---- */

  const switchPersona = useCallback(async (userId: string) => {
    // PRODUCTION: this control does not exist in a real build. It stands in for
    // signing in as another member so Circle feeds and the moderation queue are
    // demonstrable without creating several accounts.
    await db.setMeta('viewingAs', userId);
    setCurrentUserId(userId);
  }, []);

  const resetEverything = useCallback(async () => {
    await db.wipe();
    setSnap(EMPTY);
    setOwnerId(null);
    setCurrentUserId(null);
    setOnboarded(false);
    window.location.reload();
  }, []);

  const value: StoreValue = {
    ...snap,
    ready,
    ownerId,
    onboarded,
    completeOnboarding,
    currentUser,
    isPersona: currentUserId != null && ownerId != null && currentUserId !== ownerId,
    signUp,
    setVerification,
    updateSettings,
    createPost,
    deletePost,
    toggleRelate,
    toggleSave,
    hidePost,
    addComment,
    toggleReaction,
    toggleHelpful,
    joinCircle,
    leaveCircle,
    addJournalEntry,
    deleteJournalEntry,
    reportContent,
    resolveReport,
    noteTagEngagement,
    switchPersona,
    resetEverything,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/* ---- derived selectors used across screens ---- */

export function relateCount(post: Post): number {
  return post.seedRelates + post.relatedBy.length;
}

export function helpfulCount(c: Comment): number {
  return c.seedHelpful + c.helpfulVotes.length;
}

export function reactionCount(c: Comment, key: ReactionKey): number {
  return (c.seedReactions[key] ?? 0) + (c.reactions[key]?.length ?? 0);
}

export function totalReactions(c: Comment): number {
  const keys: ReactionKey[] = ['heard', 'hard', 'notOverreacting', 'strength', 'withYou'];
  return keys.reduce((n, k) => n + reactionCount(c, k), 0);
}
