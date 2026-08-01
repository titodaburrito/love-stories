import { IconSpark } from '../components/icons';

interface Props {
  /** 'asking' — you are about to request advice.
      'answering' — you are about to give it.
      'reading' — you are reading responses. */
  context: 'asking' | 'answering' | 'reading';
  onFindCare?: () => void;
}

const COPY: Record<Props['context'], string> = {
  asking:
    'The women here can tell you what happened to them. That is genuinely valuable, and it is not the same as care from someone trained for this.',
  answering:
    'Share what you lived through rather than what she should do. Peer experience helps; diagnosis and instructions usually do not.',
  reading:
    'These are peers, not professionals. Take what fits and leave the rest — and if something here worries you, a trained person can help.',
};

/** Appears wherever advice is requested, given, or read. Deliberately gentle:
    this should read as orientation, not a disclaimer someone scrolls past. */
export function NotTherapyNote({ context, onFindCare }: Props) {
  return (
    <div className="nottherapy">
      <span className="nottherapy__mark" aria-hidden="true">
        <IconSpark size={16} />
      </span>
      <p className="nottherapy__text">
        {COPY[context]}
        {onFindCare ? (
          <>
            {' '}
            <button type="button" className="nottherapy__link" onClick={onFindCare}>
              Find professional support
            </button>
          </>
        ) : null}
      </p>
    </div>
  );
}
