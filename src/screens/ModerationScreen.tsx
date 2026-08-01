import { useMemo, useState } from 'react';
import { IconBack, IconEye, IconShield } from '../components/icons';
import { useStore } from '../data/store';
import { useNav } from '../nav';
import { excerpt, plural, timeAgo } from '../lib/format';
import type { Report } from '../data/types';

/* A simulated queue so flagged content demonstrably goes somewhere.
   PRODUCTION: real moderation is people, not a screen — a staffed rota, an SLA
   measured in minutes for danger reports, a separate trained team for the
   abuse-focused Circles, an appeals path for the person moderated, and audit
   logging of every action taken here. */
export function ModerationScreen() {
  const store = useStore();
  const nav = useNav();
  const [show, setShow] = useState<'open' | 'all'>('open');

  const reports = useMemo(
    () =>
      [...store.reports]
        .filter((r) => (show === 'open' ? r.status === 'open' : true))
        .sort((a, b) => {
          if (a.needsSpecializedReview !== b.needsSpecializedReview) {
            return a.needsSpecializedReview ? -1 : 1;
          }
          return b.createdAt - a.createdAt;
        }),
    [store.reports, show],
  );

  const openCount = store.reports.filter((r) => r.status === 'open').length;
  const priorityCount = store.reports.filter(
    (r) => r.status === 'open' && r.needsSpecializedReview,
  ).length;

  const targetOf = (r: Report) => {
    if (r.targetType === 'post') {
      const p = store.posts.find((x) => x.id === r.targetId);
      return p ? { text: p.title || p.body, author: p.authorId, hidden: p.hidden, postId: p.id } : null;
    }
    const c = store.comments.find((x) => x.id === r.targetId);
    const p = c ? store.posts.find((x) => x.id === c.postId) : undefined;
    return c ? { text: c.body, author: c.authorId, hidden: false, postId: p?.id ?? null } : null;
  };

  return (
    <>
      <button type="button" className="btn btn--ghost btn--sm backlink" onClick={() => nav.back()}>
        <IconBack size={16} />
        Back
      </button>

      <header className="modhead">
        <span className="modhead__mark">
          <IconShield size={22} />
        </span>
        <div>
          <h1 className="modhead__title">Moderation queue</h1>
          <p className="modhead__sub">
            {openCount} open {plural(openCount, 'report', 'reports')}
            {priorityCount > 0 ? ` · ${priorityCount} needing specialist review` : ''}
          </p>
        </div>
      </header>

      <div className="modnote">
        <strong>Prototype.</strong> This queue is local and simulated. In a real build these reports
        reach trained humans, with a faster lane and a separately trained team for anything touching
        abuse or immediate danger.
      </div>

      <div className="filterbar" role="group" aria-label="Filter reports">
        <button
          type="button"
          className={show === 'open' ? 'filterbar__btn is-on' : 'filterbar__btn'}
          onClick={() => setShow('open')}
        >
          Open
        </button>
        <button
          type="button"
          className={show === 'all' ? 'filterbar__btn is-on' : 'filterbar__btn'}
          onClick={() => setShow('all')}
        >
          Everything
        </button>
      </div>

      {reports.length === 0 ? (
        <div className="empty">
          <p className="empty__title">
            {show === 'open' ? 'Nothing waiting' : 'No reports yet'}
          </p>
          <p className="empty__body">
            Reports land here the moment a member flags a post or comment. Try the flag icon on any
            post to see it arrive.
          </p>
        </div>
      ) : (
        <ul className="modlist">
          {reports.map((r) => {
            const target = targetOf(r);
            const reporter = store.users.find((u) => u.id === r.reporterId);
            const author = target ? store.users.find((u) => u.id === target.author) : undefined;
            return (
              <li key={r.id} className={r.needsSpecializedReview ? 'modcard modcard--priority' : 'modcard'}>
                <div className="modcard__top">
                  <span className="u-label">{r.targetType}</span>
                  {r.needsSpecializedReview ? (
                    <span className="pill pill--priority">Specialist review</span>
                  ) : null}
                  <span className="post__spacer" />
                  <span className={`pill pill--${r.status}`}>{r.status}</span>
                </div>

                <p className="modcard__reason">{r.reason}</p>
                {r.detail ? <p className="modcard__detail">“{r.detail}”</p> : null}

                <blockquote className="modcard__quote">
                  {target ? excerpt(target.text, 180) : 'This content has been deleted.'}
                </blockquote>

                <p className="u-meta modcard__who">
                  by {author?.displayName ?? 'unknown'} · reported by{' '}
                  {reporter?.displayName ?? 'a member'} · {timeAgo(r.createdAt)}
                </p>

                {r.status === 'open' ? (
                  <div className="modcard__actions">
                    {target?.postId ? (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => nav.go({ name: 'post', id: target.postId! })}
                      >
                        <IconEye size={15} />
                        View in context
                      </button>
                    ) : null}
                    <span className="post__spacer" />
                    <button
                      type="button"
                      className="btn btn--quiet btn--sm"
                      onClick={async () => {
                        await store.resolveReport(r.id, 'dismissed', 'No action needed.');
                        nav.toast('Report dismissed');
                      }}
                    >
                      Dismiss
                    </button>
                    {r.targetType === 'post' && target ? (
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={async () => {
                          await store.hidePost(r.targetId, true);
                          await store.resolveReport(r.id, 'resolved', 'Post hidden pending review.');
                          nav.toast('Post hidden and report resolved');
                        }}
                      >
                        Hide post
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={async () => {
                          await store.resolveReport(r.id, 'resolved', 'Actioned by moderator.');
                          nav.toast('Report resolved');
                        }}
                      >
                        Mark actioned
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="modcard__resolution">
                    {r.resolutionNote} · {r.resolvedAt ? timeAgo(r.resolvedAt) : ''}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
