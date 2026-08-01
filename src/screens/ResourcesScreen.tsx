import { useEffect, useMemo, useRef, useState } from 'react';
import { FINDING_CARE, RESOURCES, THERAPISTS } from '../config/resources';
import { IconLifeRing, IconLink, IconLock, IconPhone } from '../components/icons';
import { NotTherapyNote } from '../safety/NotTherapyNote';

const ALL_FOCUS = Array.from(new Set(THERAPISTS.flatMap((t) => t.focus))).sort();

export function ResourcesScreen({ focus }: { focus?: 'therapists' }) {
  const [pick, setPick] = useState<string | null>(null);
  const therapistRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (focus === 'therapists') {
      therapistRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focus]);

  const therapists = useMemo(
    () => (pick ? THERAPISTS.filter((t) => t.focus.includes(pick)) : THERAPISTS),
    [pick],
  );

  const hotlines = RESOURCES.filter((r) => r.kind === 'hotline');
  const tools = RESOURCES.filter((r) => r.kind !== 'hotline');

  return (
    <>
      <section className="feedintro">
        <h1 className="feedintro__title">
          <span className="feedintro__hello">Resources</span>
          <span className="feedintro__sub">
            Always here, in every part of the app. You do not need to be in crisis to use any of it,
            and you do not have to be ready to leave to call.
          </span>
        </h1>
      </section>

      <div className="emergency">
        <span className="emergency__mark">
          <IconLifeRing size={20} />
        </span>
        <div>
          <p className="emergency__title">If you are in immediate danger, call 911.</p>
          <p className="emergency__body">
            Everything below is confidential and free. Advocates are used to calls that start with
            “I’m not sure this counts.”
          </p>
        </div>
      </div>

      <section className="ressec">
        <h2 className="ressec__title">People you can talk to now</h2>
        <ul className="reslist">
          {hotlines.map((r) => (
            <li key={r.id} className="rescard">
              <div className="rescard__top">
                <h3 className="rescard__name">{r.name}</h3>
                <span className="pill pill--hours">{r.hours}</span>
              </div>
              <p className="rescard__desc">{r.description}</p>
              <div className="rescard__actions">
                <a className="btn btn--care btn--sm" href={r.contactHref}>
                  <IconPhone size={16} />
                  {r.contact}
                </a>
                {r.secondary ? <p className="rescard__secondary">{r.secondary}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="ressec">
        <h2 className="ressec__title">Practical help</h2>
        <ul className="reslist">
          {tools.map((r) => (
            <li key={r.id} className="rescard rescard--tool">
              <div className="rescard__top">
                <h3 className="rescard__name">{r.name}</h3>
              </div>
              <p className="rescard__desc">{r.description}</p>
              <a className="btn btn--quiet btn--sm" href={r.contactHref} target="_blank" rel="noreferrer">
                <IconLink size={15} />
                {r.contact}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="ressec" ref={therapistRef}>
        <h2 className="ressec__title">Therapists</h2>
        <NotTherapyNote context="reading" />
        <p className="ressec__note">
          Sample directory for this prototype — every practitioner listed here is fictional. A real
          directory would verify licensure with state boards before showing anyone.
        </p>

        <div className="focusfilter" role="group" aria-label="Filter therapists by focus">
          <button
            type="button"
            className={pick === null ? 'filterbar__btn is-on' : 'filterbar__btn'}
            onClick={() => setPick(null)}
          >
            All
          </button>
          {ALL_FOCUS.map((f) => (
            <button
              key={f}
              type="button"
              className={pick === f ? 'filterbar__btn is-on' : 'filterbar__btn'}
              onClick={() => setPick(pick === f ? null : f)}
            >
              {f}
            </button>
          ))}
        </div>

        {therapists.length === 0 ? (
          <p className="thread__empty">Nobody in this sample directory works on that. Try “All”.</p>
        ) : (
          <ul className="reslist">
            {therapists.map((t) => (
              <li key={t.id} className="thcard">
                <div className="thcard__top">
                  <div>
                    <h3 className="thcard__name">{t.name}</h3>
                    <p className="u-meta">{t.credentials}</p>
                  </div>
                  {t.sliding ? <span className="pill pill--care">Sliding scale</span> : null}
                </div>
                <p className="thcard__note">{t.note}</p>
                <ul className="thcard__focus">
                  {t.focus.map((f) => (
                    <li key={f} className="tagchip tagchip--sm">
                      {f}
                    </li>
                  ))}
                </ul>
                <p className="thcard__meta">
                  {t.modality} · {t.location}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="ressec">
        <h2 className="ressec__title">Other ways to find care</h2>
        <ul className="reslist">
          {FINDING_CARE.map((f) => (
            <li key={f.id} className="rescard rescard--tool">
              <h3 className="rescard__name">{f.name}</h3>
              <p className="rescard__desc">{f.detail}</p>
              <a className="btn btn--quiet btn--sm" href={f.href} target="_blank" rel="noreferrer">
                <IconLink size={15} />
                Open
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="ressec">
        <h2 className="ressec__title">Covering your tracks</h2>
        <div className="privacycard">
          <span className="privacycard__mark">
            <IconLock size={18} />
          </span>
          <div>
            <p className="privacycard__line">
              If someone else uses your device, an abuser can see where you have been. A private or
              incognito window, a device he does not have access to, or a library computer are all
              safer than clearing history — a suddenly empty history can itself draw attention.
            </p>
            <p className="privacycard__line">
              The <strong>Leave quickly</strong> button at the top of every screen closes this app
              and opens a weather page instead.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
