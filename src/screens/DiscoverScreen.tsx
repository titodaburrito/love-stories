import { useMemo, useState } from 'react';
import { PostCard } from '../components/PostCard';
import { useNav } from '../nav';
import { useStore } from '../data/store';
import { visibleToViewer } from '../data/db';
import { TOPIC_GROUPS, topicOf } from '../config/topics';
import { IconBack, IconChevron, IconSearch } from '../components/icons';
import { count, plural } from '../lib/format';

export function DiscoverScreen({ tag }: { tag?: string }) {
  const store = useStore();
  const nav = useNav();
  const [query, setQuery] = useState('');

  const visible = useMemo(
    () => visibleToViewer(store.posts, store.currentUser).filter((p) => !p.hidden),
    [store.posts, store.currentUser],
  );

  const countsByTag = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of visible) for (const t of p.tags) m.set(t, (m.get(t) ?? 0) + 1);
    return m;
  }, [visible]);

  if (tag) {
    return <TopicView tag={tag} />;
  }

  const q = query.trim().toLowerCase();
  const groups = TOPIC_GROUPS.map((g) => ({
    ...g,
    topics: q
      ? g.topics.filter(
          (t) => t.label.toLowerCase().includes(q) || t.blurb.toLowerCase().includes(q),
        )
      : g.topics,
  })).filter((g) => g.topics.length > 0);

  return (
    <>
      <section className="feedintro">
        <h1 className="feedintro__title">
          <span className="feedintro__hello">Browse by what happened.</span>
          <span className="feedintro__sub">
            Every post is filed under the experience it is about, so you can read your way in rather
            than scroll.
          </span>
        </h1>
      </section>

      <div className="searchbox">
        <IconSearch size={18} />
        <input
          className="searchbox__input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search topics"
          aria-label="Search topics"
        />
      </div>

      {groups.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No topics match “{query}”</p>
          <p className="empty__body">Try a broader word, like “leaving” or “divorce”.</p>
        </div>
      ) : null}

      <div className="topicgroups">
        {groups.map((g) => (
          <section key={g.id} className="topicgroup">
            <header className="topicgroup__head">
              <h2 className="topicgroup__title">{g.label}</h2>
              <p className="topicgroup__note">{g.note}</p>
            </header>
            <ul className="topiccards">
              {g.topics.map((t) => {
                const n = countsByTag.get(t.slug) ?? 0;
                return (
                  <li key={t.slug}>
                    <button
                      type="button"
                      className={t.heavy ? 'topiccard topiccard--heavy' : 'topiccard'}
                      onClick={() => nav.go({ name: 'discover', tag: t.slug })}
                    >
                      <span className="topiccard__label">{t.label}</span>
                      <span className="topiccard__blurb">{t.blurb}</span>
                      <span className="topiccard__meta">
                        {n} {plural(n, 'post', 'posts')}
                        <IconChevron size={14} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function TopicView({ tag }: { tag: string }) {
  const store = useStore();
  const nav = useNav();
  const topic = topicOf(tag);

  const posts = useMemo(
    () =>
      visibleToViewer(store.posts, store.currentUser)
        .filter((p) => !p.hidden && p.tags.includes(tag))
        .sort((a, b) => b.createdAt - a.createdAt),
    [store.posts, store.currentUser, tag],
  );

  const circles = store.circles.filter((c) => c.tags.includes(tag));
  const following = (store.currentUser?.engagedTags[tag] ?? 0) > 0;

  return (
    <>
      <div className="topichead">
        <button type="button" className="btn btn--ghost btn--sm backlink" onClick={() => nav.go({ name: 'discover' })}>
          <IconBack size={16} />
          All topics
        </button>
        <h1 className="topichead__title">{topic.label}</h1>
        <p className="topichead__blurb">{topic.blurb}</p>
        <div className="topichead__row">
          <span className="u-meta">
            {count(posts.length)} {plural(posts.length, 'post', 'posts')}
          </span>
          <button
            type="button"
            className={following ? 'btn btn--quiet btn--sm' : 'btn btn--primary btn--sm'}
            onClick={() => {
              store.noteTagEngagement([tag]);
              nav.toast(following ? 'Weighted higher in your feed' : `Following ${topic.label.toLowerCase()}`);
            }}
          >
            {following ? 'More of this' : 'Follow topic'}
          </button>
        </div>
      </div>

      {circles.length > 0 ? (
        <section className="topiccircles">
          <p className="u-label">Circles for this</p>
          <ul className="topiccircles__list">
            {circles.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="minicircle"
                  onClick={() => nav.go({ name: 'circle', id: c.id })}
                >
                  <span className="minicircle__name">{c.name}</span>
                  <span className="minicircle__meta">
                    {c.memberIds.length} {plural(c.memberIds.length, 'member', 'members')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {posts.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Nothing filed here yet</p>
          <p className="empty__body">
            If you have something about {topic.label.toLowerCase()}, yours would be the first.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => nav.go({ name: 'compose', tag })}
          >
            Write the first one
          </button>
        </div>
      ) : (
        <ul className="postlist">
          {posts.map((p) => (
            <li key={p.id}>
              <PostCard
                post={p}
                onOpen={(id) => nav.go({ name: 'post', id })}
                onReport={nav.openReport}
                onOpenResources={() => nav.go({ name: 'resources' })}
                onTag={(t) => nav.go({ name: 'discover', tag: t })}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
