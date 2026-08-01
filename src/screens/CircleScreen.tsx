import { useMemo } from 'react';
import { PostCard } from '../components/PostCard';
import { Avatar } from '../components/Avatar';
import { useNav } from '../nav';
import { useStore } from '../data/store';
import { topicLabel } from '../config/topics';
import { IconBack, IconLock, IconPlus, IconShield } from '../components/icons';
import { plural } from '../lib/format';
import { RESOURCES } from '../config/resources';

export function CircleScreen({ id }: { id: string }) {
  const store = useStore();
  const nav = useNav();
  const circle = store.circles.find((c) => c.id === id);
  const me = store.currentUser;
  const joined = me?.joinedCircleIds.includes(id) ?? false;

  const posts = useMemo(
    () =>
      store.posts
        .filter((p) => p.circleId === id && !p.removed && !p.hidden)
        .sort((a, b) => b.createdAt - a.createdAt),
    [store.posts, id],
  );

  if (!circle) {
    return (
      <div className="empty">
        <p className="empty__title">This Circle is gone</p>
        <button type="button" className="btn btn--quiet btn--sm" onClick={() => nav.go({ name: 'circles' })}>
          Back to Circles
        </button>
      </div>
    );
  }

  const members = circle.memberIds
    .map((mid) => store.users.find((u) => u.id === mid))
    .filter(Boolean)
    .slice(0, 6);

  const hotline = RESOURCES.find((r) => r.id === 'ndvh');

  return (
    <>
      <button type="button" className="btn btn--ghost btn--sm backlink" onClick={() => nav.go({ name: 'circles' })}>
        <IconBack size={16} />
        Circles
      </button>

      <header className="circlehead">
        <h1 className="circlehead__name">{circle.name}</h1>
        <p className="circlehead__desc">{circle.description}</p>

        <div className="circlehead__charter">
          <p className="u-label">House rule</p>
          <p className="circlehead__charterline">{circle.charter}</p>
        </div>

        <ul className="circlehead__tags">
          {circle.tags.map((t) => (
            <li key={t}>
              <button type="button" className="tagchip tagchip--sm" onClick={() => nav.go({ name: 'discover', tag: t })}>
                {topicLabel(t)}
              </button>
            </li>
          ))}
        </ul>

        <div className="circlehead__members">
          <div className="avatarstack">
            {members.map((m) => (
              <Avatar key={m!.id} user={m} size={26} />
            ))}
          </div>
          <span className="u-meta">
            {circle.memberIds.length} {plural(circle.memberIds.length, 'member', 'members')}
          </span>
        </div>

        {circle.needsSpecializedModeration ? (
          <div className="specialnote">
            <span className="specialnote__mark">
              <IconShield size={16} />
            </span>
            <p>
              This Circle is reviewed by moderators trained in domestic abuse rather than the general
              team. Reports from here are prioritised.
              {hotline ? (
                <>
                  {' '}
                  Support is available any hour on{' '}
                  <a href={hotline.contactHref}>{hotline.contact}</a>.
                </>
              ) : null}
            </p>
          </div>
        ) : null}

        <div className="circlehead__actions">
          {joined ? (
            <>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => nav.go({ name: 'compose', circleId: circle.id })}
              >
                <IconPlus size={18} />
                Post here
              </button>
              <button
                type="button"
                className="btn btn--quiet"
                onClick={async () => {
                  await store.leaveCircle(circle.id);
                  nav.toast(`Left ${circle.name}`);
                }}
              >
                Leave
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn--primary btn--wide"
              onClick={async () => {
                await store.joinCircle(circle.id);
                nav.toast(`You are in ${circle.name}`);
              }}
            >
              Join this Circle
            </button>
          )}
        </div>
      </header>

      {joined ? (
        posts.length === 0 ? (
          <div className="empty">
            <p className="empty__title">Quiet in here</p>
            <p className="empty__body">Nothing has been posted yet. You could start it.</p>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => nav.go({ name: 'compose', circleId: circle.id })}
            >
              Write the first post
            </button>
          </div>
        ) : (
          <ul className="postlist">
            {posts.map((p) => (
              <li key={p.id}>
                <PostCard
                  post={p}
                  onOpen={(pid) => nav.go({ name: 'post', id: pid })}
                  onReport={nav.openReport}
                  onOpenResources={() => nav.go({ name: 'resources' })}
                  onTag={(t) => nav.go({ name: 'discover', tag: t })}
                />
              </li>
            ))}
          </ul>
        )
      ) : (
        <div className="locked">
          <span className="locked__mark">
            <IconLock size={22} />
          </span>
          <p className="locked__title">
            {posts.length} {plural(posts.length, 'post is', 'posts are')} members-only
          </p>
          <p className="locked__body">
            What women write in here is not visible from the open timeline, and it is not visible to
            you until you join. That is the point of a Circle.
          </p>
        </div>
      )}
    </>
  );
}
