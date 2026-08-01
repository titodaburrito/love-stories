import { useMemo, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { TagChip } from '../components/PostBits';
import { IconChevron, IconLock, IconSettings, IconShield, IconTrash } from '../components/icons';
import { useStore } from '../data/store';
import { useNav } from '../nav';
import { ALL_TOPICS, topicLabel } from '../config/topics';
import { longDate, plural, timeAgo } from '../lib/format';

type Pane = 'journal' | 'saved' | 'yours';

const MOODS = ['heavy', 'numb', 'angry', 'hopeful', 'tired', 'clear'];

export function MySpaceScreen() {
  const store = useStore();
  const nav = useNav();
  const me = store.currentUser;
  const [pane, setPane] = useState<Pane>('journal');

  const journal = useMemo(
    () =>
      store.journal
        .filter((e) => e.authorId === me?.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    [store.journal, me?.id],
  );

  const saved = useMemo(
    () =>
      (me?.savedPostIds ?? [])
        .map((id) => store.posts.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p) && !p!.removed),
    [me?.savedPostIds, store.posts],
  );

  const mine = useMemo(
    () => store.posts.filter((p) => p.authorId === me?.id).sort((a, b) => b.createdAt - a.createdAt),
    [store.posts, me?.id],
  );

  const openReports = store.reports.filter((r) => r.status === 'open').length;

  const topTags = useMemo(
    () =>
      Object.entries(me?.engagedTags ?? {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([t]) => t),
    [me?.engagedTags],
  );

  if (!me) return null;

  return (
    <>
      <header className="mehead">
        <Avatar user={me} size={56} showVerified />
        <div className="mehead__text">
          <h1 className="mehead__name">{me.displayName}</h1>
          <p className="u-meta">@{me.handle}</p>
          <p className="mehead__since">
            {me.verification === 'verified' ? 'Verified member' : 'Not yet verified'} ·{' '}
            {mine.length} {plural(mine.length, 'post', 'posts')} ·{' '}
            {me.joinedCircleIds.length} {plural(me.joinedCircleIds.length, 'Circle', 'Circles')}
          </p>
        </div>
        <button
          type="button"
          className="iconbtn"
          onClick={() => nav.go({ name: 'settings' })}
          aria-label="Settings"
          title="Settings"
        >
          <IconSettings size={20} />
        </button>
      </header>

      {topTags.length > 0 ? (
        <div className="mehead__tags">
          <p className="u-label">Shaping your feed</p>
          <ul className="post__tags">
            {topTags.map((t) => (
              <li key={t}>
                <TagChip tag={t} size="sm" onClick={() => nav.go({ name: 'discover', tag: t })} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="paneswitch" role="group" aria-label="My Space sections">
        {(
          [
            ['journal', `Journal (${journal.length})`],
            ['saved', `Saved (${saved.length})`],
            ['yours', `Your posts (${mine.length})`],
          ] as [Pane, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={pane === key ? 'paneswitch__btn is-on' : 'paneswitch__btn'}
            onClick={() => setPane(key)}
            aria-pressed={pane === key}
          >
            {label}
          </button>
        ))}
      </div>

      {pane === 'journal' ? <Journal /> : null}

      {pane === 'saved' ? (
        saved.length === 0 ? (
          <div className="empty">
            <p className="empty__title">Nothing saved yet</p>
            <p className="empty__body">
              The bookmark on any post keeps it here so you can come back to it.
            </p>
          </div>
        ) : (
          <ul className="postlist">
            {saved.map((p) => (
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
        )
      ) : null}

      {pane === 'yours' ? (
        mine.length === 0 ? (
          <div className="empty">
            <p className="empty__title">You have not posted yet</p>
            <p className="empty__body">
              Whenever you are ready. A story, a question, or just something you need to say.
            </p>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => nav.go({ name: 'compose' })}
            >
              Write something
            </button>
          </div>
        ) : (
          <ul className="postlist">
            {mine.map((p) => (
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
        )
      ) : null}

      <nav className="melinks">
        <button type="button" className="melink" onClick={() => nav.go({ name: 'guidelines' })}>
          <span className="melink__mark">
            <IconShield size={18} />
          </span>
          <span className="melink__text">
            <span className="melink__label">Community guidelines</span>
            <span className="melink__sub">Who this space is for and how it is moderated</span>
          </span>
          <IconChevron size={16} />
        </button>

        {me.isModerator ? (
          <button type="button" className="melink" onClick={() => nav.go({ name: 'moderation' })}>
            <span className="melink__mark">
              <IconShield size={18} />
            </span>
            <span className="melink__text">
              <span className="melink__label">Moderation queue</span>
              <span className="melink__sub">
                {openReports} open {plural(openReports, 'report', 'reports')}
              </span>
            </span>
            <IconChevron size={16} />
          </button>
        ) : null}

        <button type="button" className="melink" onClick={() => nav.go({ name: 'settings' })}>
          <span className="melink__mark">
            <IconSettings size={18} />
          </span>
          <span className="melink__text">
            <span className="melink__label">Settings</span>
            <span className="melink__sub">Theme, content warnings, support banners, your data</span>
          </span>
          <IconChevron size={16} />
        </button>
      </nav>
    </>
  );
}

/* The journal never joins any public read path — see db.ts. It is stored under
   the author's id and read only here.
   PRODUCTION: on a real backend this needs its own encrypted store, separate
   from post content, so a breach of the social graph does not expose it. */
function Journal() {
  const store = useStore();
  const nav = useNav();
  const me = store.currentUser;
  const [body, setBody] = useState('');
  const [mood, setMood] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [showTags, setShowTags] = useState(false);

  const entries = store.journal
    .filter((e) => e.authorId === me?.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  const save = async () => {
    if (!body.trim()) return;
    await store.addJournalEntry({ body, mood, tags });
    setBody('');
    setMood(null);
    setTags([]);
    setShowTags(false);
    nav.toast('Saved to your journal');
  };

  return (
    <section className="journal">
      <div className="journal__privacy">
        <IconLock size={16} />
        <p>
          <strong>Only you can see this.</strong> Journal entries are never posted, never shown to
          another member, and never appear in any feed or search.
        </p>
      </div>

      <div className="composer">
        <label className="u-sr" htmlFor="j-body">
          Journal entry
        </label>
        <textarea
          id="j-body"
          className="textarea textarea--tall"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Anything. It does not have to be for anyone."
        />

        <div className="journal__moods">
          <span className="u-label">Today feels</span>
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              className={mood === m ? 'moodchip is-on' : 'moodchip'}
              onClick={() => setMood(mood === m ? null : m)}
              aria-pressed={mood === m}
            >
              {m}
            </button>
          ))}
        </div>

        {showTags ? (
          <div className="tagpicker__row journal__tags">
            {ALL_TOPICS.map((t) => {
              const on = tags.includes(t.slug);
              return (
                <button
                  key={t.slug}
                  type="button"
                  className={on ? 'tagchip tagchip--sm is-active' : 'tagchip tagchip--sm'}
                  onClick={() =>
                    setTags((cur) => (on ? cur.filter((x) => x !== t.slug) : [...cur, t.slug]))
                  }
                  aria-pressed={on}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="composer__foot">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowTags((v) => !v)}>
            {showTags ? 'Hide tags' : tags.length > 0 ? `${tags.length} tagged` : 'Add tags'}
          </button>
          <button type="button" className="btn btn--primary btn--sm" disabled={!body.trim()} onClick={save}>
            Save entry
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Your journal is empty</p>
          <p className="empty__body">
            Some women use this before they are ready to post anything publicly. There is no rule
            that you ever have to.
          </p>
        </div>
      ) : (
        <ul className="journal__list">
          {entries.map((e) => (
            <li key={e.id} className="jentry">
              <div className="jentry__head">
                <p className="jentry__date">{longDate(e.createdAt)}</p>
                <span className="u-meta">{timeAgo(e.createdAt)}</span>
                {e.mood ? <span className="moodchip is-on moodchip--static">{e.mood}</span> : null}
                <span className="post__spacer" />
                <button
                  type="button"
                  className="iconbtn iconbtn--sm"
                  onClick={async () => {
                    await store.deleteJournalEntry(e.id);
                    nav.toast('Entry deleted');
                  }}
                  aria-label="Delete this entry"
                  title="Delete"
                >
                  <IconTrash size={15} />
                </button>
              </div>
              <p className="jentry__body u-prose">{e.body}</p>
              {e.tags.length > 0 ? (
                <ul className="post__tags">
                  {e.tags.map((t) => (
                    <li key={t}>
                      <span className="tagchip tagchip--sm">{topicLabel(t)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
