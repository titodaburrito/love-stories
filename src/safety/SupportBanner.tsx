import { useState } from 'react';
import type { CrisisMatch } from './crisisMatch';
import { IconChevron, IconLifeRing, IconX } from '../components/icons';
import { topicLabel } from '../config/topics';

interface Props {
  match: CrisisMatch;
  /** 'inline' sits inside a post card; 'compose' sits under the editor. */
  variant?: 'inline' | 'compose';
  onOpenResources?: () => void;
  dismissible?: boolean;
}

/* Styled as care, never as alarm: the teal token, a soft ground, no red, no
   warning triangle, no siren language. It appears BESIDE content and can never
   replace, blur, or gate it — see crisisMatch.ts. */
export function SupportBanner({
  match,
  variant = 'inline',
  onOpenResources,
  dismissible = true,
}: Props) {
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  if (dismissed) return null;

  const front = match.resources[0];
  const rest = match.resources.slice(1);

  return (
    <aside className={`support support--${variant}`} aria-label="Support resources">
      <div className="support__top">
        <span className="support__mark" aria-hidden="true">
          <IconLifeRing size={18} />
        </span>
        <div className="support__text">
          <p className="support__title">{match.title}</p>
          <p className="support__body">{match.body}</p>
        </div>
        {dismissible ? (
          <button
            type="button"
            className="support__close"
            onClick={() => setDismissed(true)}
            aria-label="Hide this support note"
          >
            <IconX size={16} />
          </button>
        ) : null}
      </div>

      {front ? (
        <div className="support__primary">
          <div className="support__primarytext">
            <p className="support__rname">{front.name}</p>
            <p className="support__rhours">{front.hours}</p>
          </div>
          <a className="btn btn--care btn--sm" href={front.contactHref}>
            {front.contact}
          </a>
        </div>
      ) : null}

      {front?.secondary ? <p className="support__secondary">{front.secondary}</p> : null}

      {rest.length > 0 ? (
        <>
          <button
            type="button"
            className="support__more"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
          >
            <IconChevron size={14} className={expanded ? 'support__caret is-open' : 'support__caret'} />
            {expanded ? 'Fewer options' : `${rest.length} more ${rest.length === 1 ? 'option' : 'options'}`}
          </button>
          {expanded ? (
            <ul className="support__list">
              {rest.map((r) => (
                <li key={r.id} className="support__listitem">
                  <div>
                    <p className="support__rname">{r.name}</p>
                    <p className="support__rhours">{r.description}</p>
                  </div>
                  <a className="btn btn--quiet btn--sm" href={r.contactHref}>
                    {r.contact}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}

      <div className="support__foot">
        {match.matchedTags.length > 0 ? (
          <p className="support__why">
            Shown because this post is tagged{' '}
            {match.matchedTags.map((t) => topicLabel(t).toLowerCase()).join(', ')}.
          </p>
        ) : (
          <p className="support__why">Shown because of what this post describes.</p>
        )}
        {onOpenResources ? (
          <button type="button" className="support__link" onClick={onOpenResources}>
            All resources
          </button>
        ) : null}
      </div>
    </aside>
  );
}
