# Love Stories

A women-only peer support platform for relationship experiences — sharing what happened, asking for advice, venting without being fixed, and finding support after abuse.

This is a working prototype. It runs entirely on your machine with no backend, and every action persists.

```bash
npm install
npm run dev      # http://localhost:5173
```

| script | what it does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` | typecheck + production bundle |
| `npm run typecheck` | types only |
| `npm run smoke` | drives the whole app in real Chrome and reports pass/fail |

`npm run smoke` needs the dev server running. It uses `playwright-core` against the Chrome already installed on the machine, so there is no browser download.

## How it is built

- **Vite + React + TypeScript**, no UI framework, no router dependency.
- **IndexedDB** for everything — posts, comments, circles, journal entries, relate counts, reports. It survives reloads and works offline. `src/data/db.ts` is the only module that touches storage, so swapping it for a real API is a one-file change.
- **Routes are in the URL hash**, so reloading keeps your place, Back works, and any screen can be linked to.

```
src/
  config/resources.ts   every hotline, the crisis keyword/tag map, therapist directory
  config/topics.ts      the tag taxonomy that drives feed, Discover, and Circle matching
  data/db.ts            IndexedDB adapter — the backend seam
  data/store.tsx        all state and mutations
  safety/               crisis matcher, support banner, not-therapy note, reporting
  screens/              one file per screen
```

## The three post types

The type you pick at creation decides how women are allowed to reply. That is the core idea, and it is enforced structurally rather than by asking nicely.

- **Story** — past tense, told to be witnessed. Replies are reflections and support reactions.
- **Ask** — a live situation wanting advice. Replies are ranked responses with community "helpful" votes.
- **Vent** — no advice at all. The reply box only takes validation, and advice-shaped text is caught before it can be sent.

**Relate** replaces likes: *"317 women relate to this."* It measures how common a pattern is, not approval.

## Safety

- Crisis resources surface **beside** flagged content and can never hide, gate, or delay it (`src/safety/crisisMatch.ts`).
- **Resources is a permanent tab**, reachable from every screen, and no account is needed to reach a hotline.
- "This isn't therapy" framing appears in onboarding and wherever advice is asked for, given, or read.
- **Simulated women-only verification** — no camera, no photo, no ID. `VerifyStep` in `src/screens/Onboarding.tsx` is the seam where a real liveness provider drops in.
- Every post and comment can be reported. Reports about danger or impersonation are routed to a priority lane; Circles about abuse are marked as needing moderators trained for it.
- **Leave quickly** sits in the top bar on every screen and replaces the page with a weather site.
- No photo uploads of anyone, no person-tagging, and no callout or partner-rating mechanics — deliberately absent, not unbuilt.

Hotline numbers were verified against each organisation's own contact page in July 2026 and all live in `src/config/resources.ts`.

## What a real launch would still need

Search the source for `PRODUCTION:` — every one marks a place where this prototype stands in for something a live service must actually have. The big ones:

- A **server**. Storing survivor content locally is fine for a prototype and unacceptable for launch; a shared device is a realistic threat model.
- **Real identity verification**, owned server-side. A client-set verified flag is trivially forged.
- **Human moderators** — a staffed rota, minutes-not-days response on danger reports, a separately trained team for the abuse Circles, and an appeals path.
- **Regional resources.** Everything here is US-only; showing a US hotline to someone abroad is worse than showing none.

## Prototype-only controls

Settings → *Prototype controls* lets you view as another member. It exists so Circle feeds and the moderation queue are demonstrable without creating several accounts, and it does not exist in a real build. Nia is the moderator.

Settings → *Delete everything* wipes the database, including the sample content.
