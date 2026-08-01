import { initials } from '../lib/format';
import type { User } from '../data/types';
import { IconShield } from './icons';

/* Generated monogram only. There is deliberately no photo upload anywhere in
   this app — not for yourself and certainly not for anyone else. */
export function Avatar({
  user,
  size = 36,
  showVerified = false,
}: {
  user: User | undefined;
  size?: number;
  showVerified?: boolean;
}) {
  const hue = user?.hue ?? 0;
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      <span
        className="avatar__disc"
        style={{
          background: `oklch(0.86 0.06 ${hue})`,
          color: `oklch(0.34 0.09 ${hue})`,
          fontSize: Math.round(size * 0.36),
        }}
        aria-hidden="true"
      >
        {initials(user?.displayName ?? '')}
      </span>
      {showVerified && user?.verification === 'verified' ? (
        <span className="avatar__badge" title="Verified member">
          <IconShield size={Math.round(size * 0.34)} />
        </span>
      ) : null}
    </span>
  );
}
