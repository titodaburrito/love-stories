/* Routes are mirrored into the URL hash so a reload keeps your place, the
   browser Back button works, and a screen can be linked to. Hash rather than
   pathname because this ships as a static bundle with no server rewrites. */

import type { Route } from '../nav';
import type { PostType } from '../data/types';

export function routeToHash(r: Route): string {
  switch (r.name) {
    case 'feed':
      return '#/';
    case 'discover':
      return r.tag ? `#/topic/${encodeURIComponent(r.tag)}` : '#/discover';
    case 'circles':
      return '#/circles';
    case 'circle':
      return `#/circle/${encodeURIComponent(r.id)}`;
    case 'myspace':
      return '#/me';
    case 'resources':
      return r.focus ? '#/resources/therapists' : '#/resources';
    case 'post':
      return `#/post/${encodeURIComponent(r.id)}`;
    case 'compose': {
      const q = new URLSearchParams();
      if (r.type) q.set('type', r.type);
      if (r.tag) q.set('tag', r.tag);
      if (r.circleId) q.set('circle', r.circleId);
      const s = q.toString();
      return s ? `#/write?${s}` : '#/write';
    }
    case 'moderation':
      return '#/moderation';
    case 'settings':
      return '#/settings';
    case 'guidelines':
      return '#/guidelines';
  }
}

const POST_TYPES: PostType[] = ['story', 'ask', 'vent'];

export function hashToRoute(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '');
  const [path, search] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);

  if (parts.length === 0) return { name: 'feed' };

  switch (parts[0]) {
    case 'discover':
      return { name: 'discover' };
    case 'topic':
      return parts[1] ? { name: 'discover', tag: parts[1] } : { name: 'discover' };
    case 'circles':
      return { name: 'circles' };
    case 'circle':
      return parts[1] ? { name: 'circle', id: parts[1] } : { name: 'circles' };
    case 'me':
      return { name: 'myspace' };
    case 'resources':
      return parts[1] === 'therapists'
        ? { name: 'resources', focus: 'therapists' }
        : { name: 'resources' };
    case 'post':
      return parts[1] ? { name: 'post', id: parts[1] } : { name: 'feed' };
    case 'write': {
      const q = new URLSearchParams(search ?? '');
      const t = q.get('type');
      return {
        name: 'compose',
        type: t && POST_TYPES.includes(t as PostType) ? (t as PostType) : undefined,
        tag: q.get('tag') ?? undefined,
        circleId: q.get('circle') ?? undefined,
      };
    }
    case 'moderation':
      return { name: 'moderation' };
    case 'settings':
      return { name: 'settings' };
    case 'guidelines':
      return { name: 'guidelines' };
    default:
      return { name: 'feed' };
  }
}
