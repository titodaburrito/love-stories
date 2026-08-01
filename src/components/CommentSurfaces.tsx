import { useMemo, useState } from 'react';
import { Avatar } from './Avatar';
import { IconCheck, IconFlag } from './icons';
import { NotTherapyNote } from '../safety/NotTherapyNote';
import {
  helpfulCount,
  reactionCount,
  totalReactions,
  useStore,
} from '../data/store';
import type { Comment, Post, ReactionKey } from '../data/types';
import { count, excerpt, plural, timeAgo } from '../lib/format';
import type { ReportTarget } from '../safety/ReportDialog';

export const REACTIONS: { key: ReactionKey; label: string; short: string }[] = [
  { key: 'heard', label: 'I hear you', short: 'heard you' },
  { key: 'notOverreacting', label: 'You are not overreacting', short: 'not overreacting' },
  { key: 'hard', label: 'That is genuinely hard', short: 'that’s hard' },
  { key: 'withYou', label: 'I have been here too', short: 'been here too' },
  { key: 'strength', label: 'Sending you strength', short: 'sending strength' },
];

interface SurfaceProps {
  post: Post;
  comments: Comment[];
  onReport: (t: ReportTarget) => void;
  onFindCare: () => void;
}

/* ---------- shared pieces ---------- */

function CommentHead({ comment, onReport }: { comment: Comment; onReport: (t: ReportTarget) => void }) {
  const { users } = useStore();
  const author = users.find((u) => u.id === comment.authorId);
  return (
    <div className="cmt__head">
      <Avatar user={author} size={28} />
      <p className="cmt__name">{author?.displayName ?? 'Member'}</p>
      <span className="u-meta">{timeAgo(comment.createdAt)}</span>
      <span className="post__spacer" />
      <button
        type="button"
        className="iconbtn iconbtn--sm"
        onClick={() => onReport({ type: 'comment', id: comment.id, excerpt: excerpt(comment.body, 120) })}
        aria-label="Report this comment"
        title="Report"
      >
        <IconFlag size={15} />
      </button>
    </div>
  );
}

function ReactionRow({ comment }: { comment: Comment }) {
  const { currentUser, toggleReaction } = useStore();
  const shown = REACTIONS.filter(
    (r) => reactionCount(comment, r.key) > 0 || comment.reactions[r.key]?.length,
  );
  const pool = shown.length > 0 ? shown : REACTIONS.slice(0, 2);
  return (
    <div className="cmt__reacts">
      {pool.map((r) => {
        const mine = currentUser ? (comment.reactions[r.key] ?? []).includes(currentUser.id) : false;
        const n = reactionCount(comment, r.key);
        return (
          <button
            key={r.key}
            type="button"
            className={mine ? 'react is-on' : 'react'}
            onClick={() => void toggleReaction(comment.id, r.key)}
            aria-pressed={mine}
            title={r.label}
          >
            {r.short}
            {n > 0 ? <span className="react__n">{count(n)}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

function EmptyThread({ line }: { line: string }) {
  return <p className="thread__empty">{line}</p>;
}

/* ---------- Story: supportive reflections, no solution framing ---------- */

export function StoryThread({ post, comments, onReport }: SurfaceProps) {
  const { addComment, currentUser } = useStore();
  const [draft, setDraft] = useState('');
  const ordered = useMemo(
    () => [...comments].sort((a, b) => a.createdAt - b.createdAt),
    [comments],
  );

  const submit = async () => {
    if (!draft.trim()) return;
    await addComment(post.id, draft);
    setDraft('');
  };

  return (
    <section className="thread">
      <header className="thread__head">
        <h2 className="thread__title">
          {ordered.length} {plural(ordered.length, 'reflection', 'reflections')}
        </h2>
        <p className="thread__note">She is telling you what happened. You do not need to fix it.</p>
      </header>

      {ordered.length === 0 ? (
        <EmptyThread line="No one has responded yet. Being the first to say you read it counts for a lot." />
      ) : (
        <ul className="thread__list">
          {ordered.map((c) => (
            <li key={c.id} className="cmt">
              <CommentHead comment={c} onReport={onReport} />
              <p className="cmt__body u-prose">{c.body}</p>
              <ReactionRow comment={c} />
            </li>
          ))}
        </ul>
      )}

      <div className="composer composer--inline">
        <label className="u-sr" htmlFor="story-reply">
          Leave something supportive
        </label>
        <textarea
          id="story-reply"
          className="textarea"
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tell her what landed, or what you recognised."
          style={{ minHeight: 88 }}
          disabled={!currentUser}
        />
        <div className="composer__foot">
          <p className="field__hint">Reflections, not fixes.</p>
          <button type="button" className="btn btn--primary btn--sm" disabled={!draft.trim()} onClick={submit}>
            Post reflection
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Ask: structured responses, community-sorted by helpfulness ---------- */

export function AskResponses({ post, comments, onReport, onFindCare }: SurfaceProps) {
  const { addComment, currentUser, toggleHelpful } = useStore();
  const [draft, setDraft] = useState('');
  const [sort, setSort] = useState<'helpful' | 'newest'>('helpful');

  const ordered = useMemo(() => {
    const list = [...comments];
    return sort === 'helpful'
      ? list.sort((a, b) => helpfulCount(b) - helpfulCount(a) || a.createdAt - b.createdAt)
      : list.sort((a, b) => b.createdAt - a.createdAt);
  }, [comments, sort]);

  const submit = async () => {
    if (!draft.trim()) return;
    await addComment(post.id, draft);
    setDraft('');
    setSort('newest');
  };

  return (
    <section className="thread">
      <header className="thread__head">
        <h2 className="thread__title">
          {ordered.length} {plural(ordered.length, 'response', 'responses')}
        </h2>
        <div className="thread__sort" role="group" aria-label="Sort responses">
          <button
            type="button"
            className={sort === 'helpful' ? 'segbtn is-on' : 'segbtn'}
            onClick={() => setSort('helpful')}
          >
            Most helpful
          </button>
          <button
            type="button"
            className={sort === 'newest' ? 'segbtn is-on' : 'segbtn'}
            onClick={() => setSort('newest')}
          >
            Newest
          </button>
        </div>
      </header>

      <NotTherapyNote context="reading" onFindCare={onFindCare} />

      {ordered.length === 0 ? (
        <EmptyThread line="No responses yet. If you have been somewhere like this, she would want to hear it." />
      ) : (
        <ol className="thread__list thread__list--ranked">
          {ordered.map((c, i) => {
            const mine = currentUser ? c.helpfulVotes.includes(currentUser.id) : false;
            const top = sort === 'helpful' && i === 0 && helpfulCount(c) > 0;
            return (
              <li key={c.id} className={top ? 'cmt cmt--top' : 'cmt'}>
                {top ? <p className="cmt__crown">Most helpful</p> : null}
                <CommentHead comment={c} onReport={onReport} />
                <p className="cmt__body u-prose">{c.body}</p>
                <div className="cmt__reacts">
                  <button
                    type="button"
                    className={mine ? 'react react--helpful is-on' : 'react react--helpful'}
                    onClick={() => void toggleHelpful(c.id)}
                    aria-pressed={mine}
                  >
                    <IconCheck size={14} />
                    helpful
                    <span className="react__n">{count(helpfulCount(c))}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="composer composer--inline">
        <NotTherapyNote context="answering" />
        <label className="u-sr" htmlFor="ask-reply">
          Write a response
        </label>
        <textarea
          id="ask-reply"
          className="textarea"
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="What did you do, and how did it turn out?"
          style={{ minHeight: 100 }}
          disabled={!currentUser}
        />
        <div className="composer__foot">
          <p className="field__hint">Responses are sorted by what other women found helpful.</p>
          <button type="button" className="btn btn--primary btn--sm" disabled={!draft.trim()} onClick={submit}>
            Post response
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Vent: support only. Advice is structurally unavailable. ---------- */

const ADVICE_TELLS = [
  'you should',
  'you shouldn',
  'you need to',
  'you have to',
  'you ought',
  'have you tried',
  'why don’t you',
  "why don't you",
  'why not just',
  'if i were you',
  'my advice',
  'just leave',
  'just dump',
  'you must',
  'all you need',
  'the answer is',
];

function adviceTell(text: string): string | null {
  const hay = text.toLowerCase();
  return ADVICE_TELLS.find((p) => hay.includes(p)) ?? null;
}

const VENT_LIMIT = 140;

export function VentSupport({ post, comments, onReport }: SurfaceProps) {
  const { addComment, currentUser } = useStore();
  const [picked, setPicked] = useState<ReactionKey | null>(null);
  const [extra, setExtra] = useState('');

  const ordered = useMemo(
    () => [...comments].sort((a, b) => b.createdAt - a.createdAt),
    [comments],
  );

  const tell = adviceTell(extra);
  const tooLong = extra.length > VENT_LIMIT;
  const canSend = picked != null && !tell && !tooLong;

  const submit = async () => {
    if (!picked) return;
    const phrase = REACTIONS.find((r) => r.key === picked)!.label;
    const body = extra.trim() ? `${phrase} — ${extra.trim()}` : phrase;
    await addComment(post.id, body);
    setPicked(null);
    setExtra('');
  };

  return (
    <section className="thread">
      <header className="thread__head">
        <h2 className="thread__title">
          {ordered.length} {plural(ordered.length, 'note of support', 'notes of support')}
        </h2>
        <p className="thread__note">
          She asked not to be given solutions. This thread only takes support — the advice box is not
          here on purpose.
        </p>
      </header>

      {ordered.length === 0 ? (
        <EmptyThread line="Be the first to tell her you read it." />
      ) : (
        <ul className="thread__list thread__list--soft">
          {ordered.map((c) => (
            <li key={c.id} className="cmt cmt--support">
              <CommentHead comment={c} onReport={onReport} />
              <p className="cmt__body u-prose">{c.body}</p>
              {totalReactions(c) > 0 ? <ReactionRow comment={c} /> : null}
            </li>
          ))}
        </ul>
      )}

      <div className="composer composer--inline">
        <p className="field__label">Send support</p>
        <div className="ventpick">
          {REACTIONS.map((r) => (
            <button
              key={r.key}
              type="button"
              className={picked === r.key ? 'ventpick__opt is-on' : 'ventpick__opt'}
              onClick={() => setPicked(picked === r.key ? null : r.key)}
              aria-pressed={picked === r.key}
              disabled={!currentUser}
            >
              {r.label}
            </button>
          ))}
        </div>

        <label className="u-sr" htmlFor="vent-extra">
          Add a short note
        </label>
        <textarea
          id="vent-extra"
          className="textarea textarea--short"
          rows={2}
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          placeholder="Optional. A sentence, in your own words."
          style={{ minHeight: 62 }}
          disabled={!currentUser || picked == null}
        />

        <div className="composer__foot">
          {tell ? (
            <p className="composer__guard">
              “{tell}” reads as advice. She asked for support instead — try saying what you felt
              reading it.
            </p>
          ) : (
            <p className={tooLong ? 'counter is-over' : 'counter'}>
              {extra.length}/{VENT_LIMIT}
            </p>
          )}
          <button type="button" className="btn btn--care btn--sm" disabled={!canSend} onClick={submit}>
            Send support
          </button>
        </div>
      </div>
    </section>
  );
}
