import { useMemo, useState } from 'react';
import { TYPE_META } from '../components/PostBits';
import { Sheet } from '../components/Sheet';
import { IconBack, IconCheck, IconLock } from '../components/icons';
import { NotTherapyNote } from '../safety/NotTherapyNote';
import { SupportBanner } from '../safety/SupportBanner';
import { findsIdentifiers, matchContent } from '../safety/crisisMatch';
import { TOPIC_GROUPS, topicLabel } from '../config/topics';
import { useStore } from '../data/store';
import { useNav } from '../nav';
import type { Circle, PostType, Visibility } from '../data/types';

const TYPES: PostType[] = ['story', 'ask', 'vent'];
const TITLE_MAX = 90;

export function ComposeScreen({
  presetType,
  presetTag,
  presetCircleId,
}: {
  presetType?: PostType;
  presetTag?: string;
  presetCircleId?: string;
}) {
  const store = useStore();
  const nav = useNav();

  const [type, setType] = useState<PostType | null>(presetType ?? null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState<string[]>(presetTag ? [presetTag] : []);
  const [visibility, setVisibility] = useState<Visibility>(presetCircleId ? 'circle' : 'public');
  const [circleId, setCircleId] = useState<string | null>(presetCircleId ?? null);
  const [suggestion, setSuggestion] = useState<Circle | null>(null);
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const myCircles = store.circles.filter((c) => store.currentUser?.joinedCircleIds.includes(c.id));
  const match = useMemo(() => matchContent(`${title}\n${body}`, tags), [title, body, tags]);
  const identifiers = useMemo(() => findsIdentifiers(`${title}\n${body}`), [title, body]);

  const ready =
    type != null &&
    title.trim().length >= 4 &&
    body.trim().length >= 20 &&
    tags.length > 0 &&
    (visibility === 'public' || circleId != null);

  const publish = async () => {
    if (!type || !ready) return;
    const post = await store.createPost({
      type,
      title,
      body,
      tags,
      visibility,
      circleId,
    });

    // A post that identifies someone is not blocked — it is routed for review.
    // Silencing a survivor over a false positive is the worse failure here.
    if (identifiers.length > 0) {
      await store.reportContent({
        targetType: 'post',
        targetId: post.id,
        reason: 'This names or identifies someone',
        detail: `Automatic check flagged: ${identifiers.join(', ')}.`,
        needsSpecializedReview: false,
      });
    }

    store.noteTagEngagement(tags);
    setPublishedId(post.id);

    /* Tag-driven, transparent circle suggestion — no hidden ranking. */
    const wantsSuggestion = store.currentUser?.settings.circleSuggestions ?? true;
    const candidate =
      wantsSuggestion && visibility === 'public'
        ? store.circles.find(
            (c) =>
              c.tags.some((t) => tags.includes(t)) &&
              !store.currentUser?.joinedCircleIds.includes(c.id),
          )
        : undefined;

    if (candidate) {
      setSuggestion(candidate);
    } else {
      nav.replace({ name: 'post', id: post.id });
      nav.toast('Posted');
    }
  };

  return (
    <div className="compose">
      <button type="button" className="btn btn--ghost btn--sm backlink" onClick={() => nav.back()}>
        <IconBack size={16} />
        Cancel
      </button>

      <h1 className="compose__title">
        {type ? TYPE_META[type].verb : 'What are you here to do?'}
      </h1>

      <section className="typepick">
        <p className="u-label">This matters — it decides how women can reply</p>
        <div className="typepick__grid">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={type === t ? `typepick__opt typepick__opt--${t} is-on` : `typepick__opt typepick__opt--${t}`}
              onClick={() => setType(t)}
              aria-pressed={type === t}
            >
              <span className="typepick__label">{TYPE_META[t].label}</span>
              <span className="typepick__promise">{TYPE_META[t].promise}</span>
              {type === t ? (
                <span className="typepick__tick">
                  <IconCheck size={14} />
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </section>

      {type ? (
        <>
          {type === 'ask' ? <NotTherapyNote context="asking" onFindCare={() => nav.go({ name: 'resources', focus: 'therapists' })} /> : null}

          <div className="field">
            <label className="field__label" htmlFor="c-title">
              {type === 'ask' ? 'What do you want to ask?' : 'Give it a title'}
            </label>
            <input
              id="c-title"
              className="input"
              value={title}
              maxLength={TITLE_MAX}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'story'
                  ? 'The spreadsheet I kept for two years'
                  : type === 'ask'
                    ? 'How do I tell a new person about the last one?'
                    : 'I do not want to be reasonable today'
              }
            />
            <p className="counter">
              {title.length}/{TITLE_MAX}
            </p>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="c-body">
              {type === 'story'
                ? 'Tell it in your own time'
                : type === 'ask'
                  ? 'The situation, and what you actually want to know'
                  : 'Say it however it comes out'}
            </label>
            <textarea
              id="c-body"
              className="textarea textarea--tall"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                type === 'vent'
                  ? 'No one will try to fix this. It does not have to be tidy.'
                  : 'Write about your own experience.'
              }
            />
            <p className="field__hint">
              Write about what happened to you. Please do not include anyone else’s name, photo,
              workplace, or social profile — this space is not for identifying people.
            </p>
          </div>

          {identifiers.length > 0 ? (
            <div className="nudge">
              <p className="nudge__title">This looks like it identifies someone</p>
              <p className="nudge__body">
                We spotted {identifiers.join(' and ')}. You can still post — nothing is blocked — but
                a moderator will take a look. Your story works without him being findable.
              </p>
            </div>
          ) : null}

          <section className="field">
            <p className="field__label">Tag it — this is how women find you</p>
            <div className="tagpicker">
              {TOPIC_GROUPS.map((g) => (
                <div key={g.id} className="tagpicker__group">
                  <p className="tagpicker__grouplabel">{g.label}</p>
                  <div className="tagpicker__row">
                    {g.topics.map((t) => {
                      const on = tags.includes(t.slug);
                      return (
                        <button
                          key={t.slug}
                          type="button"
                          className={on ? 'tagchip tagchip--sm is-active' : 'tagchip tagchip--sm'}
                          onClick={() =>
                            setTags((cur) =>
                              on ? cur.filter((x) => x !== t.slug) : [...cur, t.slug],
                            )
                          }
                          aria-pressed={on}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            {tags.length === 0 ? <p className="field__hint">Pick at least one.</p> : null}
          </section>

          {match ? (
            <SupportBanner match={match} variant="compose" onOpenResources={() => nav.go({ name: 'resources' })} />
          ) : null}

          <section className="field">
            <p className="field__label">Who can see this</p>
            <div className="visibility">
              <button
                type="button"
                className={visibility === 'public' ? 'visopt is-on' : 'visopt'}
                onClick={() => setVisibility('public')}
                aria-pressed={visibility === 'public'}
              >
                <span className="visopt__label">Everyone here</span>
                <span className="visopt__sub">Visible to all verified members.</span>
              </button>
              <button
                type="button"
                className={visibility === 'circle' ? 'visopt is-on' : 'visopt'}
                onClick={() => setVisibility('circle')}
                aria-pressed={visibility === 'circle'}
                disabled={myCircles.length === 0}
              >
                <span className="visopt__label">
                  <IconLock size={14} /> One Circle only
                </span>
                <span className="visopt__sub">
                  {myCircles.length === 0
                    ? 'Join a Circle first to use this.'
                    : 'Members of that Circle, and nobody else.'}
                </span>
              </button>
            </div>

            {visibility === 'circle' && myCircles.length > 0 ? (
              <div className="circlepick">
                {myCircles.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={circleId === c.id ? 'circlepick__opt is-on' : 'circlepick__opt'}
                    onClick={() => setCircleId(c.id)}
                    aria-pressed={circleId === c.id}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          <div className="compose__submit">
            <p className="field__hint">
              {ready
                ? 'You can delete this at any time.'
                : 'A title, a few sentences, and at least one tag.'}
            </p>
            <button type="button" className="btn btn--primary" disabled={!ready} onClick={publish}>
              Post {type ? TYPE_META[type].label.toLowerCase() : ''}
            </button>
          </div>
        </>
      ) : null}

      <Sheet
        open={suggestion != null}
        title="There are women here who have been through this"
        note={
          suggestion
            ? `Suggested because you tagged ${suggestion.tags
                .filter((t) => tags.includes(t))
                .map((t) => topicLabel(t).toLowerCase())
                .join(', ')}.`
            : undefined
        }
        onClose={() => {
          const id = publishedId;
          setSuggestion(null);
          if (id) nav.replace({ name: 'post', id });
        }}
      >
        {suggestion ? (
          <div className="suggest">
            <h3 className="suggest__name">{suggestion.name}</h3>
            <p className="suggest__desc">{suggestion.description}</p>
            <p className="suggest__charter">{suggestion.charter}</p>
            <div className="suggest__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  const id = publishedId;
                  setSuggestion(null);
                  if (id) nav.replace({ name: 'post', id });
                }}
              >
                Not now
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={async () => {
                  await store.joinCircle(suggestion.id);
                  const id = publishedId;
                  setSuggestion(null);
                  nav.toast(`You are in ${suggestion.name}`);
                  if (id) nav.replace({ name: 'post', id });
                }}
              >
                Join {suggestion.name}
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
