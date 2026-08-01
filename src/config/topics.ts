/* The tag taxonomy. Tags are the connective tissue of the app: they rank the
   feed, fill Discover, decide which Circles get suggested, and drive the crisis
   matcher in resources.ts. Adding a tag here makes it available everywhere. */

export interface Topic {
  slug: string;
  label: string;
  blurb: string;
  /** Heavy tags get a content warning that the reader opts through. */
  heavy: boolean;
}

export interface TopicGroup {
  id: string;
  label: string;
  note: string;
  topics: Topic[];
}

export const TOPIC_GROUPS: TopicGroup[] = [
  {
    id: 'dating',
    label: 'Dating & the early part',
    note: 'Working out what something is, and whether it is good for you.',
    topics: [
      {
        slug: 'dating-advice',
        label: 'Dating',
        blurb: 'Meeting people, early dates, and reading the signs.',
        heavy: false,
      },
      {
        slug: 'situationship',
        label: 'Situationships',
        blurb: 'Undefined, in-between, and the ache of not knowing.',
        heavy: false,
      },
      {
        slug: 'boundaries',
        label: 'Boundaries',
        blurb: 'Naming what you need and holding the line.',
        heavy: false,
      },
      {
        slug: 'first-heartbreak',
        label: 'First heartbreak',
        blurb: 'The one that taught you what this feels like.',
        heavy: false,
      },
    ],
  },
  {
    id: 'longhaul',
    label: 'The long haul',
    note: 'Years in, with everything that accumulates.',
    topics: [
      {
        slug: 'marriage',
        label: 'Marriage',
        blurb: 'The daily work, the drift, the repair.',
        heavy: false,
      },
      {
        slug: 'infidelity',
        label: 'Infidelity',
        blurb: 'Being cheated on, deciding what comes next.',
        heavy: true,
      },
      {
        slug: 'co-parenting',
        label: 'Co-parenting',
        blurb: 'Raising children with someone you are no longer with.',
        heavy: false,
      },
      {
        slug: 'in-laws',
        label: 'Family & in-laws',
        blurb: 'When the relationship includes more people than two.',
        heavy: false,
      },
    ],
  },
  {
    id: 'endings',
    label: 'Endings',
    note: 'Leaving, being left, and the long tail afterwards.',
    topics: [
      {
        slug: 'breakups',
        label: 'Breakups',
        blurb: 'The end itself and the weeks that follow.',
        heavy: false,
      },
      {
        slug: 'divorce',
        label: 'Divorce',
        blurb: 'Untangling a shared life, legally and otherwise.',
        heavy: false,
      },
      {
        slug: 'no-contact',
        label: 'No contact',
        blurb: 'Holding distance when part of you does not want to.',
        heavy: false,
      },
      {
        slug: 'grief',
        label: 'Grief',
        blurb: 'Mourning a person, or the future you had planned.',
        heavy: true,
      },
    ],
  },
  {
    id: 'harm',
    label: 'When it turned harmful',
    note: 'Moderated with extra care. Support resources appear alongside these.',
    topics: [
      {
        slug: 'healing-from-abuse',
        label: 'Healing from abuse',
        blurb: 'Recovery, in whatever order it actually happens.',
        heavy: true,
      },
      {
        slug: 'controlling-partner',
        label: 'Controlling partner',
        blurb: 'Monitoring, isolation, and the slow narrowing of a life.',
        heavy: true,
      },
      {
        slug: 'emotional-abuse',
        label: 'Emotional abuse',
        blurb: 'The harm that leaves no mark anyone else can see.',
        heavy: true,
      },
      {
        slug: 'financial-abuse',
        label: 'Financial control',
        blurb: 'Money used as a leash.',
        heavy: true,
      },
      {
        slug: 'leaving-him',
        label: 'Leaving',
        blurb: 'Planning, attempting, or having made it out.',
        heavy: true,
      },
      {
        slug: 'safety-planning',
        label: 'Safety planning',
        blurb: 'Practical steps for staying safer, staying or going.',
        heavy: true,
      },
      {
        slug: 'afraid',
        label: 'Afraid',
        blurb: 'For when fear is the main thing you feel.',
        heavy: true,
      },
      {
        slug: 'sexual-assault',
        label: 'Sexual assault',
        blurb: 'Including assault by a partner or spouse.',
        heavy: true,
      },
      {
        slug: 'coercion',
        label: 'Coercion',
        blurb: 'Pressure that made consent impossible.',
        heavy: true,
      },
    ],
  },
  {
    id: 'self',
    label: 'You, separately',
    note: 'The parts that are about you rather than about him.',
    topics: [
      {
        slug: 'self-worth',
        label: 'Self-worth',
        blurb: 'Rebuilding how you see yourself.',
        heavy: false,
      },
      {
        slug: 'healing',
        label: 'Healing',
        blurb: 'The slow, unglamorous middle of getting better.',
        heavy: false,
      },
      {
        slug: 'therapy',
        label: 'Therapy',
        blurb: 'Finding it, affording it, sticking with it.',
        heavy: false,
      },
      {
        slug: 'friendship',
        label: 'Friendship',
        blurb: 'The people who stayed, and the ones who did not.',
        heavy: false,
      },
      {
        slug: 'hopeless',
        label: 'Feeling hopeless',
        blurb: 'When it is hard to picture things being different.',
        heavy: true,
      },
    ],
  },
];

export const ALL_TOPICS: Topic[] = TOPIC_GROUPS.flatMap((g) => g.topics);

const TOPIC_BY_SLUG = new Map(ALL_TOPICS.map((t) => [t.slug, t]));

export function topicOf(slug: string): Topic {
  return (
    TOPIC_BY_SLUG.get(slug) ?? {
      slug,
      label: slug.replace(/-/g, ' '),
      blurb: '',
      heavy: false,
    }
  );
}

export function topicLabel(slug: string): string {
  return topicOf(slug).label;
}

export function isHeavy(tags: string[]): boolean {
  return tags.some((t) => topicOf(t).heavy);
}

export function groupOfTopic(slug: string): TopicGroup | undefined {
  return TOPIC_GROUPS.find((g) => g.topics.some((t) => t.slug === slug));
}
