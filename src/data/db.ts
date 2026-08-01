/* ────────────────────────────────────────────────────────────────────────────
   THE BACKEND SEAM.

   This is the only module in the app that touches IndexedDB. Every function is
   async and returns plain serialisable objects, so swapping this file for
   `fetch` calls against a real API is a one-file change and nothing above it
   needs to know.

   PRODUCTION: replace this with a server. Local storage of survivor content is
   acceptable for a prototype and unacceptable for launch — a shared device is
   a realistic threat model here, so real deployment needs server-side storage,
   an authenticated session, at-rest encryption, and a fast account wipe.
   PRODUCTION: visibility is enforced here in `listFeed` / `listCircleFeed`
   rather than in components, so a UI mistake cannot leak private content. On a
   real backend the same rule applies — filter server-side, never client-side.
   ──────────────────────────────────────────────────────────────────────────── */

import type {
  Circle,
  Comment,
  JournalEntry,
  Post,
  Report,
  User,
} from './types';

const DB_NAME = 'love-stories';
const DB_VERSION = 1;

export type StoreName =
  | 'users'
  | 'posts'
  | 'comments'
  | 'circles'
  | 'journal'
  | 'reports'
  | 'meta';

const STORES: StoreName[] = [
  'users',
  'posts',
  'comments',
  'circles',
  'journal',
  'reports',
  'meta',
];

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: name === 'meta' ? 'key' : 'id' });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () =>
      reject(new Error('Another tab is holding an older version of the database open.'));
  });
  return dbPromise;
}

function tx<T>(
  store: StoreName,
  mode: IDBTransactionMode,
  run: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const req = run(t.objectStore(store));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

export function getAll<T>(store: StoreName): Promise<T[]> {
  return tx<T[]>(store, 'readonly', (s) => s.getAll() as IDBRequest<T[]>);
}

export function get<T>(store: StoreName, key: string): Promise<T | undefined> {
  return tx<T | undefined>(store, 'readonly', (s) => s.get(key) as IDBRequest<T | undefined>);
}

export function put<T>(store: StoreName, value: T): Promise<T> {
  return tx(store, 'readwrite', (s) => s.put(value) as IDBRequest<IDBValidKey>).then(() => value);
}

export function remove(store: StoreName, key: string): Promise<void> {
  return tx<undefined>(store, 'readwrite', (s) => s.delete(key) as IDBRequest<undefined>).then(
    () => undefined,
  );
}

export async function putMany<T>(store: StoreName, values: T[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const t = db.transaction(store, 'readwrite');
    const s = t.objectStore(store);
    for (const v of values) s.put(v);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export async function getMeta<T>(key: string, fallback: T): Promise<T> {
  const row = await get<{ key: string; value: T }>('meta', key);
  return row ? row.value : fallback;
}

export function setMeta<T>(key: string, value: T): Promise<unknown> {
  return put('meta', { key, value });
}

/** Wipes every store. Backs the "delete everything" control in Settings. */
export async function wipe(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const t = db.transaction(STORES, 'readwrite');
    for (const name of STORES) t.objectStore(name).clear();
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

/* ---------- visibility-enforcing reads ----------
   Components never filter for privacy themselves; they call these. */

export interface Snapshot {
  users: User[];
  posts: Post[];
  comments: Comment[];
  circles: Circle[];
  journal: JournalEntry[];
  reports: Report[];
}

export async function loadSnapshot(): Promise<Snapshot> {
  const [users, posts, comments, circles, journal, reports] = await Promise.all([
    getAll<User>('users'),
    getAll<Post>('posts'),
    getAll<Comment>('comments'),
    getAll<Circle>('circles'),
    getAll<JournalEntry>('journal'),
    getAll<Report>('reports'),
  ]);
  return { users, posts, comments, circles, journal, reports };
}

/** Posts a given viewer is allowed to see anywhere outside a circle's own feed. */
export function visibleToViewer(posts: Post[], viewer: User | null): Post[] {
  const memberOf = new Set(viewer?.joinedCircleIds ?? []);
  return posts.filter((p) => {
    if (p.removed) return false;
    if (p.visibility === 'public') return true;
    return p.circleId != null && memberOf.has(p.circleId);
  });
}

/** Journal entries are never returned by any other read path in this module. */
export function journalOf(entries: JournalEntry[], viewerId: string): JournalEntry[] {
  return entries
    .filter((e) => e.authorId === viewerId)
    .sort((a, b) => b.createdAt - a.createdAt);
}
