import { useMemo } from 'react';
import { useNav } from '../nav';
import { useStore } from '../data/store';
import { topicLabel } from '../config/topics';
import { IconChevron, IconLock, IconShield } from '../components/icons';
import { plural } from '../lib/format';
import type { Circle } from '../data/types';

export function CirclesScreen() {
  const store = useStore();
  const nav = useNav();
  const me = store.currentUser;

  const mine = store.circles.filter((c) => me?.joinedCircleIds.includes(c.id));

  /* Matching is tag-driven and shown as such — no opaque ranking. */
  const suggested = useMemo(() => {
    const tags = me?.engagedTags ?? {};
    return store.circles
      .filter((c) => !me?.joinedCircleIds.includes(c.id))
      .map((c) => ({
        circle: c,
        overlap: c.tags.filter((t) => (tags[t] ?? 0) > 0),
      }))
      .sort((a, b) => b.overlap.length - a.overlap.length);
  }, [store.circles, me]);

  return (
    <>
      <section className="feedintro">
        <h1 className="feedintro__title">
          <span className="feedintro__hello">Circles</span>
          <span className="feedintro__sub">
            Smaller rooms for one specific experience. Posts inside a Circle are visible only to its
            members — this is where the more difficult conversations happen.
          </span>
        </h1>
      </section>

      {mine.length > 0 ? (
        <section className="circlesec">
          <p className="u-label">Yours</p>
          <ul className="circlelist">
            {mine.map((c) => (
              <li key={c.id}>
                <CircleRow circle={c} onOpen={() => nav.go({ name: 'circle', id: c.id })} joined />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="circlesec">
        <p className="u-label">{mine.length > 0 ? 'Others you can join' : 'Open to you'}</p>
        {suggested.length === 0 ? (
          <p className="thread__empty">You are in every Circle there is.</p>
        ) : (
          <ul className="circlelist">
            {suggested.map(({ circle, overlap }) => (
              <li key={circle.id}>
                <CircleRow
                  circle={circle}
                  onOpen={() => nav.go({ name: 'circle', id: circle.id })}
                  match={
                    overlap.length > 0
                      ? `Matches ${overlap.map((t) => topicLabel(t).toLowerCase()).join(', ')}`
                      : undefined
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export function CircleRow({
  circle,
  onOpen,
  joined = false,
  match,
}: {
  circle: Circle;
  onOpen: () => void;
  joined?: boolean;
  match?: string;
}) {
  return (
    <button type="button" className="circlerow" onClick={onOpen}>
      <div className="circlerow__top">
        <h3 className="circlerow__name">{circle.name}</h3>
        {joined ? <span className="pill pill--joined">Joined</span> : null}
        <IconChevron size={16} className="circlerow__chev" />
      </div>
      <p className="circlerow__desc">{circle.description}</p>
      <div className="circlerow__foot">
        <span className="u-meta">
          <IconLock size={12} /> {circle.memberIds.length}{' '}
          {plural(circle.memberIds.length, 'member', 'members')}
        </span>
        {circle.needsSpecializedModeration ? (
          <span className="pill pill--care">
            <IconShield size={12} />
            Specialist moderation
          </span>
        ) : null}
      </div>
      {match ? <p className="circlerow__match">{match}</p> : null}
    </button>
  );
}
