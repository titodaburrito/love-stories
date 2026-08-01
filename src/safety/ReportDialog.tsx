import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { useStore } from '../data/store';

export interface ReportTarget {
  type: 'post' | 'comment';
  id: string;
  /** Shown so the reporter can confirm she flagged the right thing. */
  excerpt: string;
}

interface Props {
  target: ReportTarget | null;
  onClose: () => void;
  onDone: () => void;
}

interface Reason {
  key: string;
  label: string;
  detail: string;
  /** Routes to reviewers trained for abuse and danger rather than general queue. */
  specialized: boolean;
}

const REASONS: Reason[] = [
  {
    key: 'danger',
    label: 'I think she may be in danger',
    detail: 'Someone here sounds at risk of being hurt, or of hurting herself.',
    specialized: true,
  },
  {
    key: 'impersonation',
    label: 'This may not be a woman',
    detail:
      'Someone appears to have got into this space who should not be here. This is treated as a safety issue, not a technicality.',
    specialized: true,
  },
  {
    key: 'identifies',
    label: 'This names or identifies someone',
    detail:
      'A specific person outside this space is being named, linked, or made findable.',
    specialized: false,
  },
  {
    key: 'advice-on-vent',
    label: 'Advice on a Vent',
    detail: 'She asked not to be given solutions and was given them anyway.',
    specialized: false,
  },
  {
    key: 'harassment',
    label: 'Cruelty, harassment, or judgement',
    detail: 'Someone is being attacked, mocked, or blamed for what happened to her.',
    specialized: false,
  },
  {
    key: 'spam',
    label: 'Spam or selling something',
    detail: 'Promotion, recruitment, or anything that does not belong here.',
    specialized: false,
  },
  {
    key: 'other',
    label: 'Something else',
    detail: 'Tell us in your own words.',
    specialized: false,
  },
];

export function ReportDialog({ target, onClose, onDone }: Props) {
  const { reportContent } = useStore();
  const [reasonKey, setReasonKey] = useState<string | null>(null);
  const [detail, setDetail] = useState('');
  const [busy, setBusy] = useState(false);

  const reason = REASONS.find((r) => r.key === reasonKey) ?? null;

  const close = () => {
    setReasonKey(null);
    setDetail('');
    onClose();
  };

  const submit = async () => {
    if (!target || !reason) return;
    setBusy(true);
    await reportContent({
      targetType: target.type,
      targetId: target.id,
      reason: reason.label,
      detail,
      needsSpecializedReview: reason.specialized,
    });
    setBusy(false);
    setReasonKey(null);
    setDetail('');
    onDone();
  };

  return (
    <Sheet
      open={target != null}
      title="Report this"
      note="A moderator reads every report. Whoever wrote this is not told who reported it."
      onClose={close}
    >
      {target ? (
        <blockquote className="report__excerpt">
          <span className="u-label">{target.type === 'post' ? 'Post' : 'Comment'}</span>
          <p>{target.excerpt}</p>
        </blockquote>
      ) : null}

      <fieldset className="report__reasons">
        <legend className="u-sr">Reason for reporting</legend>
        {REASONS.map((r) => (
          <label
            key={r.key}
            className={r.key === reasonKey ? 'report__reason is-picked' : 'report__reason'}
          >
            <input
              type="radio"
              name="report-reason"
              value={r.key}
              checked={r.key === reasonKey}
              onChange={() => setReasonKey(r.key)}
            />
            <span className="report__reasontext">
              <span className="report__reasonlabel">
                {r.label}
                {r.specialized ? <span className="report__urgent">Priority review</span> : null}
              </span>
              <span className="report__reasondetail">{r.detail}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="field">
        <label className="field__label" htmlFor="report-detail">
          Anything you want the moderator to know
        </label>
        <textarea
          id="report-detail"
          className="textarea"
          rows={3}
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="Optional."
          style={{ minHeight: 84 }}
        />
      </div>

      <div className="report__actions">
        <button type="button" className="btn btn--ghost" onClick={close}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn--danger"
          disabled={!reason || busy}
          onClick={submit}
        >
          {busy ? 'Sending…' : 'Send report'}
        </button>
      </div>
    </Sheet>
  );
}
