import { useMemo, useState } from 'react';
import { PostCard } from '../components/PostCard';
import { useNav } from '../nav';
import { relateCount, useStore } from '../data/store';
import { visibleToViewer } from '../data/db';
import { topicLabel } from '../config/topics';
import type { Post, PostType } from '../data/types';
import { IconPlus } from '../components/icons';
import { TYPE_META } from '../components/PostBits';

const FILTERS: { key: 'all' | PostType; label: string }[] = [
  { key: 'all', label: 'Everything' },
  { key: 'story', label: 'Stories' },
  { key: 'ask', label: 'Asks' },
  { key: 'vent', label: 'Vents' },
];

const DAY = 86_400_000;

export function FeedScreen() {
  const store = useStore();
  const nav = useNav();
  const [filter, setFilter] = useState<'all' | PostType>('all');

  const me = store.currentUser;

  const ranked = useMemo(() => {
    const visible = visibleToViewer(store.posts, me).filter((p) => !p.hidden);
    const tags = me?.engagedTags ?? {};

    const score = (p: Post) => {
      const affinity = p.tags.reduce((n, t) => n + (tags[t] ?? 0), 0);
      const ageDays = (Date.now() - p.createdAt) / DAY;
      const freshness = 12 / (1 + ageDays);
      const resonance = Math.log10(1 + relateCount(p));
      const mine = me && p.authorId === me.id ? 6 : 0;
      return affinity * 2.5 + freshness + resonance + mine;
    };

    const reasonFor = (p: Post): string | undefined => {
      if (me && p.authorId === me.id) return 'Yours';
      const hit = p.tags
        .filter((t) => (tags[t] ?? 0) > 0)
        .sort((a, b) => (tags[b] ?? 0) - (tags[a] ?? 0))[0];
      if (hit) return `Because you follow ${topicLabel(hit).toLowerCase()}`;
      if (p.visibility === 'circle') {
        const c = store.circles.find((x) => x.id === p.circleId);
        return c ? `From ${c.name}` : undefined;
      }
      return undefined;
    };

    return visible
      .filter((p) => filter === 'all' || p.type === filter)
      .map((p) => ({ post: p, reason: reasonFor(p), s: score(p) }))
      .sort((a, b) => b.s - a.s)
      /* Say why once per run. Repeating it on every card turns an explanation
         into wallpaper. */
      .map((row, i, all) => (i > 0 && all[i - 1].reason === row.reason ? { ...row, reason: undefined } : row));
  }, [store.posts, store.circles, me, filter]);

  const firstName = me?.displayName.split(' ')[0] ?? 'there';

  return (
    <>
      <section className="feedintro">
        <h1 className="feedintro__title">
          <span className="feedintro__hello">Hello, {firstName}.</span>
          <span className="feedintro__sub">Here is what women have been sharing.</span>
        </h1>
      </section>

      <div className="filterbar" role="group" aria-label="Filter the feed">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={filter === f.key ? 'filterbar__btn is-on' : 'filterbar__btn'}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filter !== 'all' ? (
        <p className="filterbar__note">{TYPE_META[filter].promise}</p>
      ) : null}

      {ranked.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Nothing here yet</p>
          <p className="empty__body">
            {filter === 'all'
              ? 'Be the first to share something.'
              : `No ${TYPE_META[filter as PostType].label.toLowerCase()}s to show right now.`}
          </p>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => nav.go({ name: 'compose', type: filter === 'all' ? undefined : filter })}
          >
            Write something
          </button>
        </div>
      ) : (
        <ul className="postlist">
          {ranked.map(({ post, reason }) => (
            <li key={post.id}>
              <PostCard
                post={post}
                reason={reason}
                onOpen={(id) => nav.go({ name: 'post', id })}
                onReport={nav.openReport}
                onOpenResources={() => nav.go({ name: 'resources' })}
                onTag={(tag) => nav.go({ name: 'discover', tag })}
              />
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="fab"
        onClick={() => nav.go({ name: 'compose' })}
        aria-label="Write a post"
      >
        <IconPlus size={22} />
        <span className="fab__label">Write</span>
      </button>
    </>
  );
}
