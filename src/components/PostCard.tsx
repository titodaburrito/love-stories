import { useState } from 'react';
import { Avatar } from './Avatar';
import { TagChip, TYPE_META, TypeBadge } from './PostBits';
import { IconBookmark, IconEye, IconFlag, IconRelate, IconReply } from './icons';
import { isHeavy, topicLabel } from '../config/topics';
import { matchPost } from '../safety/crisisMatch';
import { SupportBanner } from '../safety/SupportBanner';
import { relateCount, useStore } from '../data/store';
import type { Post } from '../data/types';
import { count, excerpt, plural, readingTime, timeAgo } from '../lib/format';
import type { ReportTarget } from '../safety/ReportDialog';

interface Props {
  post: Post;
  onOpen: (postId: string) => void;
  onReport: (t: ReportTarget) => void;
  onOpenResources: () => void;
  onTag?: (tag: string) => void;
  /** Explains why this post is in the feed, e.g. "Because you follow healing". */
  reason?: string;
}

export function PostCard({ post, onOpen, onReport, onOpenResources, onTag, reason }: Props) {
  const { users, comments, currentUser, toggleRelate, toggleSave, noteTagEngagement } = useStore();
  const author = users.find((u) => u.id === post.authorId);
  const replies = comments.filter((c) => c.postId === post.id && !c.removed).length;
  const related = currentUser ? post.relatedBy.includes(currentUser.id) : false;
  const saved = currentUser?.savedPostIds.includes(post.id) ?? false;

  const heavy = isHeavy(post.tags);
  const warn = heavy && (currentUser?.settings.contentWarnings ?? true);
  const [revealed, setRevealed] = useState(!warn);

  const match = currentUser?.settings.supportBanners === false ? null : matchPost(post);

  const open = () => {
    noteTagEngagement(post.tags);
    onOpen(post.id);
  };

  return (
    <article className={`post post--${post.type}`}>
      <header className="post__head">
        <Avatar user={author} size={34} showVerified />
        <div className="post__who">
          <p className="post__name">
            {author?.displayName ?? 'Member'}
            <span className="post__handle">@{author?.handle ?? 'member'}</span>
          </p>
          <p className="u-meta">
            {timeAgo(post.createdAt)}
            {post.type === 'story' ? ` · ${readingTime(post.body)}` : ''}
          </p>
        </div>
        <TypeBadge type={post.type} />
      </header>

      {reason ? <p className="post__reason">{reason}</p> : null}

      {/* The title always shows: a covered card should still read as a real
          post, and these titles are never graphic. Only the body waits.
          The button sits inside the heading rather than around it, so the
          heading stays navigable to a screen reader and the markup stays valid. */}
      <div className="post__main">
        <h3 className="post__title">
          <button type="button" className="post__titlebtn" onClick={open}>
            {post.title}
          </button>
        </h3>
        {revealed ? (
          <p className="post__excerpt">{excerpt(post.body, post.type === 'vent' ? 260 : 200)}</p>
        ) : null}
      </div>

      {!revealed ? (
        <div className="post__veil">
          <p className="post__veilbody">
            Covered because it is tagged{' '}
            {post.tags.filter((t) => isHeavy([t])).map(topicLabel).join(', ').toLowerCase()}. Open it
            when you have room for it.
          </p>
          <button type="button" className="btn btn--quiet btn--sm" onClick={() => setRevealed(true)}>
            <IconEye size={16} />
            Show this post
          </button>
        </div>
      ) : null}

      {revealed && post.tags.length > 0 ? (
        <ul className="post__tags">
          {post.tags.map((t) => (
            <li key={t}>
              <TagChip tag={t} size="sm" onClick={onTag ? () => onTag(t) : undefined} />
            </li>
          ))}
        </ul>
      ) : null}

      {revealed && match ? (
        <SupportBanner match={match} onOpenResources={onOpenResources} />
      ) : null}

      <footer className="post__actions">
        <button
          type="button"
          className={related ? 'action action--relate is-on' : 'action action--relate'}
          onClick={() => void toggleRelate(post.id)}
          aria-pressed={related}
        >
          <IconRelate size={18} />
          <span className="action__count">{count(relateCount(post))}</span>
          <span className="action__word">
            {plural(relateCount(post), 'woman relates', 'women relate')}
          </span>
        </button>

        <button type="button" className="action" onClick={open}>
          <IconReply size={17} />
          <span className="action__count">{replies}</span>
          <span className="action__word">{TYPE_META[post.type].commentNoun}</span>
        </button>

        <span className="post__spacer" />

        <button
          type="button"
          className={saved ? 'iconbtn is-on' : 'iconbtn'}
          onClick={() => void toggleSave(post.id)}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from saved' : 'Save this post'}
          title={saved ? 'Saved' : 'Save'}
        >
          <IconBookmark size={18} />
        </button>
        <button
          type="button"
          className="iconbtn"
          onClick={() =>
            onReport({ type: 'post', id: post.id, excerpt: excerpt(post.title || post.body, 120) })
          }
          aria-label="Report this post"
          title="Report"
        >
          <IconFlag size={18} />
        </button>
      </footer>
    </article>
  );
}
