import { useEffect, useMemo, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { TagChip, TYPE_META, TypeBadge } from '../components/PostBits';
import { AskResponses, StoryThread, VentSupport } from '../components/CommentSurfaces';
import { IconBack, IconBookmark, IconEye, IconFlag, IconRelate, IconTrash } from '../components/icons';
import { SupportBanner } from '../safety/SupportBanner';
import { matchPost } from '../safety/crisisMatch';
import { isHeavy, topicLabel } from '../config/topics';
import { relateCount, useStore } from '../data/store';
import { useNav } from '../nav';
import { count, excerpt, longDate, plural, readingTime } from '../lib/format';

export function PostScreen({ id }: { id: string }) {
  const store = useStore();
  const nav = useNav();
  const post = store.posts.find((p) => p.id === id);
  const me = store.currentUser;

  const heavy = post ? isHeavy(post.tags) : false;
  const warn = heavy && (me?.settings.contentWarnings ?? true);
  const [revealed, setRevealed] = useState(!warn);

  useEffect(() => {
    if (post) store.noteTagEngagement(post.tags);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post?.id]);

  const comments = useMemo(
    () => store.comments.filter((c) => c.postId === id && !c.removed),
    [store.comments, id],
  );

  /* A post hidden by a moderator stays reachable to moderators and to its
     author, and to nobody else — including anyone holding a direct link. */
  const hiddenFromMe =
    post != null && post.hidden && !me?.isModerator && me?.id !== post.authorId;

  if (!post || hiddenFromMe) {
    return (
      <div className="empty">
        <p className="empty__title">This post is no longer here</p>
        <p className="empty__body">It may have been taken down by its author or by a moderator.</p>
        <button type="button" className="btn btn--quiet btn--sm" onClick={() => nav.go({ name: 'feed' })}>
          Back to the feed
        </button>
      </div>
    );
  }

  const author = store.users.find((u) => u.id === post.authorId);
  const circle = store.circles.find((c) => c.id === post.circleId);
  const related = me ? post.relatedBy.includes(me.id) : false;
  const saved = me?.savedPostIds.includes(post.id) ?? false;
  const match = me?.settings.supportBanners === false ? null : matchPost(post);
  const isAuthor = me?.id === post.authorId;

  const Surface =
    post.type === 'ask' ? AskResponses : post.type === 'vent' ? VentSupport : StoryThread;

  return (
    <article className={`single single--${post.type}`}>
      <button type="button" className="btn btn--ghost btn--sm backlink" onClick={() => nav.back()}>
        <IconBack size={16} />
        Back
      </button>

      <header className="single__head">
        <div className="single__badges">
          <TypeBadge type={post.type} />
          {circle ? (
            <button type="button" className="pill pill--circle" onClick={() => nav.go({ name: 'circle', id: circle.id })}>
              {circle.name}
            </button>
          ) : null}
        </div>
        <h1 className="single__title">{post.title}</h1>
        <p className="single__promise">{TYPE_META[post.type].promise}</p>

        <div className="single__author">
          <Avatar user={author} size={40} showVerified />
          <div>
            <p className="post__name">
              {author?.displayName ?? 'Member'}
              <span className="post__handle">@{author?.handle ?? 'member'}</span>
            </p>
            <p className="u-meta">
              {longDate(post.createdAt)}
              {post.type === 'story' ? ` · ${readingTime(post.body)}` : ''}
            </p>
          </div>
        </div>
      </header>

      {post.hidden ? (
        <div className="nudge">
          <p className="nudge__title">Hidden by a moderator</p>
          <p className="nudge__body">
            Only you and the moderation team can see this. In a real build this is where the appeal
            path would sit.
          </p>
        </div>
      ) : null}

      {match ? <SupportBanner match={match} onOpenResources={() => nav.go({ name: 'resources' })} /> : null}

      {revealed ? (
        <div className="single__body u-prose">{post.body}</div>
      ) : (
        <div className="post__veil post__veil--single">
          <p className="post__veiltitle">This one is heavy</p>
          <p className="post__veilbody">
            Tagged {post.tags.filter((t) => isHeavy([t])).map(topicLabel).join(', ').toLowerCase()}.
            Nothing here is graphic, but read it when you have room.
          </p>
          <button type="button" className="btn btn--quiet btn--sm" onClick={() => setRevealed(true)}>
            <IconEye size={16} />
            Read it
          </button>
        </div>
      )}

      {revealed ? (
        <ul className="post__tags post__tags--single">
          {post.tags.map((t) => (
            <li key={t}>
              <TagChip tag={t} onClick={() => nav.go({ name: 'discover', tag: t })} />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="single__actions">
        <button
          type="button"
          className={related ? 'relatebtn is-on' : 'relatebtn'}
          onClick={() => void store.toggleRelate(post.id)}
          aria-pressed={related}
        >
          <IconRelate size={20} />
          <span>
            <strong>{count(relateCount(post))}</strong>{' '}
            {plural(relateCount(post), 'woman relates to this', 'women relate to this')}
          </span>
        </button>

        <div className="single__minor">
          <button
            type="button"
            className={saved ? 'iconbtn is-on' : 'iconbtn'}
            onClick={() => void store.toggleSave(post.id)}
            aria-pressed={saved}
            aria-label={saved ? 'Remove from saved' : 'Save this post'}
            title={saved ? 'Saved' : 'Save'}
          >
            <IconBookmark size={19} />
          </button>
          {isAuthor ? (
            <button
              type="button"
              className="iconbtn"
              onClick={async () => {
                await store.deletePost(post.id);
                nav.toast('Post deleted');
                nav.go({ name: 'feed' });
              }}
              aria-label="Delete your post"
              title="Delete"
            >
              <IconTrash size={19} />
            </button>
          ) : (
            <button
              type="button"
              className="iconbtn"
              onClick={() =>
                nav.openReport({ type: 'post', id: post.id, excerpt: excerpt(post.title, 120) })
              }
              aria-label="Report this post"
              title="Report"
            >
              <IconFlag size={19} />
            </button>
          )}
        </div>
      </div>

      {relateCount(post) > 0 ? (
        <p className="single__relateline">
          Not a like. It means this pattern is familiar to {count(relateCount(post))}{' '}
          {plural(relateCount(post), 'woman', 'women')} here.
        </p>
      ) : null}

      <Surface
        post={post}
        comments={comments}
        onReport={nav.openReport}
        onFindCare={() => nav.go({ name: 'resources', focus: 'therapists' })}
      />
    </article>
  );
}
