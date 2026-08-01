import { useEffect, useState } from 'react';
import { useStore } from '../data/store';
import { ALL_TOPICS, TOPIC_GROUPS } from '../config/topics';
import { IconCheck, IconLock, IconShield } from '../components/icons';
import { NotTherapyNote } from '../safety/NotTherapyNote';

type Step = 'welcome' | 'eligibility' | 'identity' | 'verify' | 'interests';

export function Onboarding({ onOpenGuidelines }: { onOpenGuidelines: () => void }) {
  const { signUp, setVerification, noteTagEngagement, completeOnboarding, currentUser } = useStore();
  /* If the tab was reloaded after the account was created but before onboarding
     finished, resume rather than creating a second account. */
  const [step, setStep] = useState<Step>(() =>
    currentUser ? (currentUser.verification === 'verified' ? 'interests' : 'verify') : 'welcome',
  );

  const [is18, setIs18] = useState(false);
  const [isWoman, setIsWoman] = useState(false);
  const [getsPeerLimits, setGetsPeerLimits] = useState(false);
  const [agrees, setAgrees] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [picked, setPicked] = useState<string[]>([]);

  const eligible = is18 && isWoman && getsPeerLimits && agrees;
  const nameOk = displayName.trim().length >= 2 && handle.trim().length >= 3;

  const finishIdentity = async () => {
    await signUp({ displayName, handle });
    setStep('verify');
  };

  const finishVerify = async () => {
    await setVerification('verified');
    setStep('interests');
  };

  const finish = async () => {
    noteTagEngagement(picked.length > 0 ? picked : ['healing']);
    await completeOnboarding();
  };

  return (
    <div className="onb">
      <div className="onb__inner">
        {step === 'welcome' ? (
          <section className="onb__panel anim-rise">
            <p className="onb__eyebrow">A women-only space</p>
            <h1 className="onb__display">
              Love <span className="onb__displayalt">Stories</span>
            </h1>
            <p className="onb__lede">
              Somewhere to put the things you have been carrying about a relationship — the story of
              what happened, the question you cannot ask your friends again, or the feeling you just
              need to say out loud.
            </p>
            <ul className="onb__promises">
              <li>
                <span className="onb__pmark">
                  <IconLock size={16} />
                </span>
                <span>
                  <strong>Pseudonymous by default.</strong> Choose any name. Nothing here asks for
                  your real one.
                </span>
              </li>
              <li>
                <span className="onb__pmark">
                  <IconShield size={16} />
                </span>
                <span>
                  <strong>Women only, and checked.</strong> Verification exists because survivor
                  spaces get infiltrated. It is a safety feature, not a formality.
                </span>
              </li>
              <li>
                <span className="onb__pmark">
                  <IconCheck size={16} />
                </span>
                <span>
                  <strong>You choose what you are asking for.</strong> A story to be witnessed, an
                  ask for advice, or a vent where nobody is allowed to fix it.
                </span>
              </li>
            </ul>
            <button type="button" className="btn btn--primary btn--wide" onClick={() => setStep('eligibility')}>
              Get started
            </button>
            <p className="onb__foot">
              If you are in immediate danger, call 911. The Resources tab is always available inside,
              and you never need an account to reach a hotline.
            </p>
          </section>
        ) : null}

        {step === 'eligibility' ? (
          <section className="onb__panel anim-rise">
            <p className="onb__eyebrow">Step 1 of 4</p>
            <h1 className="onb__title">Before you come in</h1>
            <p className="onb__lede">Four things to agree to. Each one is here for a reason.</p>

            <div className="onb__checks">
              <label className={is18 ? 'checkrow is-on' : 'checkrow'}>
                <input type="checkbox" checked={is18} onChange={(e) => setIs18(e.target.checked)} />
                <span>
                  <strong>I am 18 or older.</strong>
                  <span className="checkrow__sub">
                    Under 18? love is respect supports young people specifically — 1-866-331-9474.
                  </span>
                </span>
              </label>

              <label className={isWoman ? 'checkrow is-on' : 'checkrow'}>
                <input
                  type="checkbox"
                  checked={isWoman}
                  onChange={(e) => setIsWoman(e.target.checked)}
                />
                <span>
                  <strong>I am a woman.</strong>
                  <span className="checkrow__sub">
                    This space is for all women, including trans women. That is deliberate and it is
                    not up for debate here.
                  </span>
                </span>
              </label>

              <label className={getsPeerLimits ? 'checkrow is-on' : 'checkrow'}>
                <input
                  type="checkbox"
                  checked={getsPeerLimits}
                  onChange={(e) => setGetsPeerLimits(e.target.checked)}
                />
                <span>
                  <strong>I understand this is peer support, not therapy.</strong>
                  <span className="checkrow__sub">
                    The women here can tell you what happened to them. That is not the same as care
                    from someone trained for this.
                  </span>
                </span>
              </label>

              <label className={agrees ? 'checkrow is-on' : 'checkrow'}>
                <input
                  type="checkbox"
                  checked={agrees}
                  onChange={(e) => setAgrees(e.target.checked)}
                />
                <span>
                  <strong>I will not name or identify anyone.</strong>
                  <span className="checkrow__sub">
                    Write about your own experience. No names, photos, links, or workplaces of other
                    people —{' '}
                    <button type="button" className="onb__inlinelink" onClick={onOpenGuidelines}>
                      read the full guidelines
                    </button>
                    .
                  </span>
                </span>
              </label>
            </div>

            <div className="onb__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setStep('welcome')}>
                Back
              </button>
              <button
                type="button"
                className="btn btn--primary"
                disabled={!eligible}
                onClick={() => setStep('identity')}
              >
                Continue
              </button>
            </div>
          </section>
        ) : null}

        {step === 'identity' ? (
          <section className="onb__panel anim-rise">
            <p className="onb__eyebrow">Step 2 of 4</p>
            <h1 className="onb__title">Pick a name to be known by</h1>
            <p className="onb__lede">
              Most women here do not use their real name. Choose something you would be comfortable
              seeing on a post about the hardest thing you have been through.
            </p>

            <div className="onb__form">
              <div className="field">
                <label className="field__label" htmlFor="onb-name">
                  Display name
                </label>
                <input
                  id="onb-name"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Fern"
                  autoComplete="off"
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="onb-handle">
                  Handle
                </label>
                <div className="inputgroup">
                  <span className="inputgroup__prefix">@</span>
                  <input
                    id="onb-handle"
                    className="input"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value.replace(/[^a-zA-Z0-9._]/g, ''))}
                    placeholder="greenhouse"
                    autoComplete="off"
                  />
                </div>
                <p className="field__hint">Letters, numbers, dots and underscores.</p>
              </div>
            </div>

            <div className="onb__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setStep('eligibility')}>
                Back
              </button>
              <button
                type="button"
                className="btn btn--primary"
                disabled={!nameOk}
                onClick={() => void finishIdentity()}
              >
                Continue
              </button>
            </div>
          </section>
        ) : null}

        {step === 'verify' ? <VerifyStep onDone={() => void finishVerify()} /> : null}

        {step === 'interests' ? (
          <section className="onb__panel anim-rise">
            <p className="onb__eyebrow">Step 4 of 4</p>
            <h1 className="onb__title">What brings you here?</h1>
            <p className="onb__lede">
              Pick anything that fits. This shapes your feed and which Circles get suggested — and
              you can change it whenever you like.
            </p>

            <div className="onb__topics">
              {TOPIC_GROUPS.map((g) => (
                <div key={g.id} className="onb__topicgroup">
                  <p className="u-label">{g.label}</p>
                  <div className="onb__topicrow">
                    {g.topics.map((t) => {
                      const on = picked.includes(t.slug);
                      return (
                        <button
                          key={t.slug}
                          type="button"
                          className={on ? 'tagchip is-active' : 'tagchip'}
                          onClick={() =>
                            setPicked((p) =>
                              on ? p.filter((x) => x !== t.slug) : [...p, t.slug],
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

            <NotTherapyNote context="asking" />

            <button type="button" className="btn btn--primary btn--wide" onClick={() => void finish()}>
              {picked.length > 0
                ? `Go in with ${picked.length} ${picked.length === 1 ? 'topic' : 'topics'}`
                : 'Go in'}
            </button>
            <p className="onb__foot">
              {ALL_TOPICS.length} topics available. You can follow more from Discover at any time.
            </p>
          </section>
        ) : null}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Simulated verification.

   PRODUCTION: this component is the integration seam. A real build replaces the
   body of `run()` with a hosted liveness/selfie flow — Persona, Veriff, or
   similar — started from the server, with the result written to the user record
   server-side. Its props stay the same: it takes nothing and calls onDone once
   the provider returns a pass.

   PRODUCTION: no image, video, or government ID is captured here, and none
   should be retained in a real build either. A survivor space that stores
   identity documents becomes a target. Verify, keep the pass/fail, discard the
   artefact.
   ──────────────────────────────────────────────────────────────────────────── */

const VERIFY_STAGES = [
  'Setting up a private check',
  'Confirming a live person is present',
  'Discarding the capture',
];

function VerifyStep({ onDone }: { onDone: () => void }) {
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState(-1);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (stage >= VERIFY_STAGES.length - 1) {
      const t = window.setTimeout(() => setDone(true), 700);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setStage((s) => s + 1), 900);
    return () => window.clearTimeout(t);
  }, [running, stage]);

  const run = () => {
    setRunning(true);
    setStage(0);
  };

  return (
    <section className="onb__panel anim-rise">
      <p className="onb__eyebrow">Step 3 of 4</p>
      <h1 className="onb__title">A quick check that you are a woman</h1>
      <p className="onb__lede">
        Abusive partners do try to get into spaces like this one. A short liveness check is what
        keeps that from being easy — it takes a few seconds and nothing is kept.
      </p>

      <div className={done ? 'verify is-done' : 'verify'}>
        <div className="verify__stage" aria-hidden="true">
          <span className="verify__ring verify__ring--1" />
          <span className="verify__ring verify__ring--2" />
          <span className="verify__core">
            {done ? <IconCheck size={30} /> : <IconShield size={28} />}
          </span>
        </div>

        <div className="verify__status" aria-live="polite">
          {!running ? (
            <p className="verify__idle">Ready when you are.</p>
          ) : done ? (
            <p className="verify__ok">Verified. Nothing was stored.</p>
          ) : (
            <ol className="verify__steps">
              {VERIFY_STAGES.map((s, i) => (
                <li key={s} className={i < stage ? 'is-done' : i === stage ? 'is-now' : ''}>
                  {i < stage ? <IconCheck size={14} /> : <span className="verify__dot" />}
                  {s}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <p className="verify__sim">
        <strong>Prototype note:</strong> this is a simulation. No camera opens, no photo is taken,
        and no ID is collected. In a real build this step would hand off to a liveness provider and
        keep only the pass result.
      </p>

      {!running ? (
        <button type="button" className="btn btn--primary btn--wide" onClick={run}>
          Start the check
        </button>
      ) : (
        <button type="button" className="btn btn--primary btn--wide" disabled={!done} onClick={onDone}>
          {done ? 'Continue' : 'Checking…'}
        </button>
      )}
    </section>
  );
}
