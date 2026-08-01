import type { PostType } from '../data/types';
import { topicLabel } from '../config/topics';

export const TYPE_META: Record<
  PostType,
  { label: string; promise: string; verb: string; commentNoun: string }
> = {
  story: {
    label: 'Story',
    promise: 'Something that already happened. Not a request for solutions.',
    verb: 'Share a story',
    commentNoun: 'reflections',
  },
  ask: {
    label: 'Ask',
    promise: 'A live situation, asking for advice. Most helpful answers rise.',
    verb: 'Ask for advice',
    commentNoun: 'responses',
  },
  vent: {
    label: 'Vent',
    promise: 'No advice. Support and validation only.',
    verb: 'Vent',
    commentNoun: 'support',
  },
};

export function TypeBadge({ type }: { type: PostType }) {
  return (
    <span className={`typebadge typebadge--${type}`}>
      {TYPE_META[type].label}
      {type === 'vent' ? <span className="typebadge__rider">no advice</span> : null}
    </span>
  );
}

export function TagChip({
  tag,
  onClick,
  active = false,
  size = 'md',
}: {
  tag: string;
  onClick?: () => void;
  active?: boolean;
  size?: 'sm' | 'md';
}) {
  const cls = `tagchip tagchip--${size}${active ? ' is-active' : ''}`;
  if (!onClick) return <span className={cls}>{topicLabel(tag)}</span>;
  return (
    <button type="button" className={cls} onClick={onClick}>
      {topicLabel(tag)}
    </button>
  );
}
