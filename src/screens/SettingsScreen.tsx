import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { Sheet } from '../components/Sheet';
import { IconBack, IconCheck, IconShield } from '../components/icons';
import { useStore } from '../data/store';
import { useNav } from '../nav';
import type { UserSettings } from '../data/types';

export function SettingsScreen() {
  const store = useStore();
  const nav = useNav();
  const me = store.currentUser;
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [personaOpen, setPersonaOpen] = useState(false);

  if (!me) return null;

  const toggle = (key: keyof UserSettings, value: boolean) =>
    void store.updateSettings({ [key]: value } as Partial<UserSettings>);

  return (
    <>
      <button type="button" className="btn btn--ghost btn--sm backlink" onClick={() => nav.back()}>
        <IconBack size={16} />
        Back
      </button>

      <h1 className="pagetitle">Settings</h1>

      <section className="setsec">
        <h2 className="setsec__title">Appearance</h2>
        <div className="segrow" role="group" aria-label="Theme">
          {(['system', 'light', 'dark'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={me.settings.theme === t ? 'segbtn is-on' : 'segbtn'}
              onClick={() => void store.updateSettings({ theme: t })}
              aria-pressed={me.settings.theme === t}
            >
              {t === 'system' ? 'Match device' : t}
            </button>
          ))}
        </div>
      </section>

      <section className="setsec">
        <h2 className="setsec__title">Safety</h2>

        <SettingRow
          label="Content warnings on heavy topics"
          sub="Posts tagged with abuse, assault, or grief stay covered until you choose to open them."
          on={me.settings.contentWarnings}
          onChange={(v) => toggle('contentWarnings', v)}
        />
        <SettingRow
          label="Show support resources beside difficult posts"
          sub="A quiet banner with hotline details appears next to posts describing danger or crisis. It never hides the post."
          on={me.settings.supportBanners}
          onChange={(v) => toggle('supportBanners', v)}
        />
        <SettingRow
          label="Suggest Circles after I post"
          sub="When you tag something sensitive, we offer the Circle for it. The match is based only on your tags."
          on={me.settings.circleSuggestions}
          onChange={(v) => toggle('circleSuggestions', v)}
        />

        <div className="verifyrow">
          <span className="verifyrow__mark">
            <IconShield size={18} />
          </span>
          <div className="verifyrow__text">
            <p className="verifyrow__label">
              {me.verification === 'verified' ? 'Verified member' : 'Not verified'}
            </p>
            <p className="verifyrow__sub">
              Verification is what keeps this a women-only space. In this prototype it is simulated —
              no camera, no photo, no ID.
            </p>
          </div>
          {me.verification !== 'verified' ? (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={async () => {
                await store.setVerification('verified');
                nav.toast('Verified');
              }}
            >
              Verify
            </button>
          ) : (
            <IconCheck size={20} />
          )}
        </div>
      </section>

      <section className="setsec">
        <h2 className="setsec__title">Prototype controls</h2>
        <p className="setsec__note">
          These do not exist in a real build. They stand in for signing in as another member so
          members-only Circles and the moderation queue can be seen without creating several
          accounts.
        </p>

        <div className="personarow">
          <Avatar user={me} size={34} />
          <div className="personarow__text">
            <p className="personarow__label">
              Viewing as {me.displayName}
              {store.isPersona ? <span className="pill pill--demo">demo persona</span> : null}
            </p>
            <p className="personarow__sub">
              {me.isModerator ? 'Has moderator access' : 'Standard member'}
            </p>
          </div>
          <button type="button" className="btn btn--quiet btn--sm" onClick={() => setPersonaOpen(true)}>
            Switch
          </button>
        </div>
      </section>

      <section className="setsec">
        <h2 className="setsec__title">Your data</h2>
        <p className="setsec__note">
          Everything you write is stored in this browser and nowhere else. Nothing is uploaded. If
          you share this device, deleting it all takes one tap.
        </p>
        <button type="button" className="btn btn--danger" onClick={() => setConfirmWipe(true)}>
          Delete everything
        </button>
      </section>

      <Sheet
        open={personaOpen}
        title="View as another member"
        note="Prototype only. Switching does not change any data — it changes whose eyes you are looking through."
        onClose={() => setPersonaOpen(false)}
      >
        <ul className="personalist">
          {store.users.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                className={u.id === me.id ? 'personaopt is-on' : 'personaopt'}
                onClick={async () => {
                  await store.switchPersona(u.id);
                  setPersonaOpen(false);
                  nav.toast(`Viewing as ${u.displayName}`);
                }}
              >
                <Avatar user={u} size={32} />
                <span className="personaopt__text">
                  <span className="personaopt__name">
                    {u.displayName}
                    {u.id === store.ownerId ? <span className="pill pill--you">you</span> : null}
                    {u.isModerator ? <span className="pill pill--care">moderator</span> : null}
                  </span>
                  <span className="personaopt__sub">
                    {u.joinedCircleIds.length} Circles · @{u.handle}
                  </span>
                </span>
                {u.id === me.id ? <IconCheck size={18} /> : null}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet
        open={confirmWipe}
        title="Delete everything?"
        note="This removes your account, your posts, your journal, and the sample content. It cannot be undone."
        onClose={() => setConfirmWipe(false)}
      >
        <div className="report__actions">
          <button type="button" className="btn btn--ghost" onClick={() => setConfirmWipe(false)}>
            Keep it
          </button>
          <button type="button" className="btn btn--danger" onClick={() => void store.resetEverything()}>
            Delete everything
          </button>
        </div>
      </Sheet>
    </>
  );
}

function SettingRow({
  label,
  sub,
  on,
  onChange,
}: {
  label: string;
  sub: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="setrow">
      <span className="setrow__text">
        <span className="setrow__label">{label}</span>
        <span className="setrow__sub">{sub}</span>
      </span>
      <input
        type="checkbox"
        className="u-sr"
        checked={on}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className={on ? 'switch is-on' : 'switch'} aria-hidden="true">
        <span className="switch__knob" />
      </span>
    </label>
  );
}
