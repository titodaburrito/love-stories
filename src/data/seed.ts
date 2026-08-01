/* Sample content so the app is populated on first open rather than empty.
   Written to be realistic and respectful: no graphic detail, no named third
   parties, nothing that reads as a callout. Every member below is fictional.

   PRODUCTION: seeding runs once, guarded by a meta flag. A real deployment
   ships with no seed content at all. */

import type { Circle, Comment, Post, User, UserSettings } from './types';

const HOUR = 3600_000;
const DAY = 24 * HOUR;

const now = Date.now();
const ago = (days: number, hours = 0) => now - days * DAY - hours * HOUR;

const defaultSettings: UserSettings = {
  theme: 'system',
  contentWarnings: true,
  supportBanners: true,
  circleSuggestions: true,
};

function member(
  id: string,
  displayName: string,
  handle: string,
  hue: number,
  bio: string,
  joinedCircleIds: string[],
  extra: Partial<User> = {},
): User {
  return {
    id,
    displayName,
    handle,
    hue,
    bio,
    verification: 'verified',
    joinedCircleIds,
    engagedTags: {},
    savedPostIds: [],
    isModerator: false,
    settings: { ...defaultSettings },
    createdAt: ago(300),
    ...extra,
  };
}

export const SEED_USERS: User[] = [
  member('u-nia', 'Nia', 'ninthstreet', 168, 'Circle moderator. Three years out. Still counting.', [
    'c-leaving',
    'c-abuse',
    'c-divorced-moms',
  ], { isModerator: true }),
  member('u-maya', 'Maya', 'quietmorning', 28, 'Learning to like my own company.', [
    'c-first-heartbreak',
    'c-undefined',
  ]),
  member('u-elle', 'Elle', 'papercranes', 300, 'Two kids, one very good dog.', ['c-divorced-moms']),
  member('u-tamsin', 'Tamsin', 'harborlight', 200, 'Nurse. Night shifts. Long thoughts.', [
    'c-abuse',
    'c-leaving',
  ]),
  member('u-jo', 'Jo', 'smallhours', 340, 'Here mostly to listen.', ['c-infidelity']),
  member('u-fern', 'Fern', 'greenhouse', 120, 'Rebuilding, slowly, on purpose.', [
    'c-abuse',
    'c-first-heartbreak',
  ]),
  member('u-adaeze', 'Adaeze', 'sundaystew', 15, 'Married eleven years. Still figuring it out.', [
    'c-infidelity',
  ]),
  member('u-rosa', 'Rosa', 'lemontree', 45, 'Divorced at 52 and honestly, hello.', [
    'c-divorced-moms',
  ]),
  member('u-kit', 'Kit', 'twoshoes', 260, 'Twenty-three and tired of the ambiguity.', [
    'c-undefined',
  ]),
  member('u-bea', 'Bea', 'riverbend', 90, 'I make bread when I cannot sleep.', [
    'c-leaving',
    'c-abuse',
  ]),
  member('u-sam', 'Sam', 'loosethread', 210, 'Grad student. Terrible at endings.', [
    'c-first-heartbreak',
    'c-undefined',
  ]),
  member('u-hallie', 'Hallie', 'mothlight', 320, 'One year no contact today.', ['c-abuse']),
];

export const SEED_CIRCLES: Circle[] = [
  {
    id: 'c-leaving',
    name: 'Leaving a controlling relationship',
    description:
      'For women planning to leave, in the middle of leaving, or in the raw first months after. Practical and unhurried — nobody here will tell you to hurry up.',
    charter:
      'No one is pushed to leave, and no one is judged for staying, going back, or changing their mind.',
    tags: ['controlling-partner', 'leaving-him', 'safety-planning', 'afraid', 'financial-abuse'],
    memberIds: ['u-nia', 'u-tamsin', 'u-bea'],
    needsSpecializedModeration: true,
    createdAt: ago(420),
  },
  {
    id: 'c-abuse',
    name: 'Healing from abuse',
    description:
      'After. For the long, non-linear work of recovery — the nightmares, the second-guessing, the good days you feel guilty about.',
    charter: 'You set the pace. Nobody asks for details you did not offer.',
    tags: ['healing-from-abuse', 'emotional-abuse', 'sexual-assault', 'coercion', 'therapy'],
    memberIds: ['u-nia', 'u-tamsin', 'u-fern', 'u-bea', 'u-hallie'],
    needsSpecializedModeration: true,
    createdAt: ago(400),
  },
  {
    id: 'c-divorced-moms',
    name: 'Divorced moms',
    description:
      'Custody weeks, school pickups, and building a household that is entirely yours. Logistics and feelings, both welcome.',
    charter: 'Vent about the co-parenting, not about the children.',
    tags: ['divorce', 'co-parenting', 'marriage'],
    memberIds: ['u-nia', 'u-elle', 'u-rosa'],
    needsSpecializedModeration: false,
    createdAt: ago(360),
  },
  {
    id: 'c-infidelity',
    name: 'Recovering from infidelity',
    description:
      'For women deciding whether to stay, or rebuilding after they did, or leaving and grieving anyway. All three belong here.',
    charter: 'No verdicts on anyone else’s decision. Staying is not weakness; leaving is not cruelty.',
    tags: ['infidelity', 'marriage', 'grief'],
    memberIds: ['u-jo', 'u-adaeze'],
    needsSpecializedModeration: false,
    createdAt: ago(280),
  },
  {
    id: 'c-first-heartbreak',
    name: 'First heartbreak',
    description:
      'The first one that really hurt, at whatever age it arrived. A gentle place to be dramatic about it.',
    charter: 'Nobody says “you are young, you will get over it.”',
    tags: ['first-heartbreak', 'breakups', 'self-worth'],
    memberIds: ['u-maya', 'u-fern', 'u-sam'],
    needsSpecializedModeration: false,
    createdAt: ago(240),
  },
  {
    id: 'c-undefined',
    name: 'The undefined',
    description:
      'Situationships, almost-relationships, and the particular exhaustion of not knowing where you stand.',
    charter: 'We take ambiguity seriously here. It counts as a real thing to grieve.',
    tags: ['situationship', 'dating-advice', 'boundaries'],
    memberIds: ['u-maya', 'u-kit', 'u-sam'],
    needsSpecializedModeration: false,
    createdAt: ago(180),
  },
];

function post(p: Omit<Post, 'hidden' | 'removed'>): Post {
  return { ...p, hidden: false, removed: false };
}

export const SEED_POSTS: Post[] = [
  post({
    id: 'p-1',
    authorId: 'u-hallie',
    type: 'story',
    title: 'One year of no contact, and the thing nobody warned me about',
    body: `A year ago today I changed my number. I had rehearsed it for months — I had a list, actually, of everything I would do in the first week, and I did all of it, and then it was Tuesday and I had nothing left to organise.

What nobody warned me about is the boredom. Not peace, exactly. Boredom. My whole nervous system had been running a full-time job of tracking someone else’s mood, and when that job ended I had all this attention and nowhere to put it. I cleaned things that were already clean. I reorganised a cupboard twice in one day.

It took about four months for that to turn into something else. I started noticing I had opinions again — small ones, about what I wanted for dinner, what music I liked when nobody was going to comment on it. That sounds tiny written down. It did not feel tiny.

I am not going to pretend the anniversary feels triumphant. I cried this morning. But I made the coffee the way I like it, which is too strong, and nobody sighed about it.`,
    tags: ['healing-from-abuse', 'no-contact', 'healing'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-nia', 'u-tamsin', 'u-fern', 'u-bea'],
    seedRelates: 312,
    createdAt: ago(0, 5),
  }),
  post({
    id: 'p-2',
    authorId: 'u-kit',
    type: 'ask',
    title: 'How do I ask what we are without blowing it up?',
    body: `Seven months of seeing each other two or three times a week. He introduced me to his sister. We have a shared grocery list. But every time I get near the actual question I chicken out, because things are genuinely nice and I don’t want to be the one who ruins nice.

I know the answer is probably “just ask.” What I actually want to know is how you asked. Like the literal sentence. Did you do it in person? Did you have a number in your head for what answer you’d accept?

I keep telling myself I’m being chill and I am not being chill, I am being scared.`,
    tags: ['situationship', 'boundaries', 'dating-advice'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-maya', 'u-sam'],
    seedRelates: 148,
    createdAt: ago(0, 11),
  }),
  post({
    id: 'p-3',
    authorId: 'u-bea',
    type: 'vent',
    title: 'I do not want to be reasonable today',
    body: `Everyone keeps telling me how well I am doing. I have a job and an apartment and a therapist and I am doing all of the things on the list.

I am so tired of the list. I am tired of being the person who handled it. For one day I would like to not be resilient. I would like to be furious that I lost four years and my savings and my relationship with my brother, and I would like nobody to follow that with a silver lining.

That’s it. That’s the whole thing.`,
    tags: ['healing-from-abuse', 'financial-abuse', 'healing'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-nia', 'u-hallie', 'u-fern', 'u-tamsin'],
    seedRelates: 486,
    createdAt: ago(1, 2),
  }),
  post({
    id: 'p-4',
    authorId: 'u-adaeze',
    type: 'ask',
    title: 'We are eight months into repair and I still check his phone',
    body: `We did the disclosure, we did the couples work, he changed jobs, he has been consistent in every way I asked for. On paper this is the good version of this story.

And I still wake up at 2am and look at his phone, and every time I find nothing, and every time I feel worse — not relieved, worse. Like I have become someone I don’t recognise and that is somehow also mine to fix.

Has anyone come out the other side of the checking? Did it stop on its own or did you have to do something specific? I don’t want to still be doing this in a year.`,
    tags: ['infidelity', 'marriage', 'therapy'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-jo', 'u-rosa'],
    seedRelates: 203,
    createdAt: ago(1, 9),
  }),
  post({
    id: 'p-5',
    authorId: 'u-tamsin',
    type: 'story',
    title: 'The spreadsheet I kept for two years',
    body: `I want to describe something I have never told anyone in person, because I think there are women here who have their own version of it.

I kept a spreadsheet. Dates in one column, what happened in the next, and a third column where I wrote down what I thought I had done to cause it. That third column is the part that gets me now. Every single row had something in it. I was never once unable to find a reason it was my fault.

A friend saw it open on my laptop and did not react the way I expected. She did not argue with the third column. She just said, “you have two years of evidence here and none of it is about you.” I closed the laptop and was angry at her for a week.

I opened it again the following month, and read it start to finish as if a stranger had written it, and that was the day something moved. I called an advocate the next morning. Not to leave — I wasn’t ready — just to say it out loud to someone whose job it was to hear it.

If you have a spreadsheet, or a notes app, or a folder of screenshots: it is not paranoia. Mine was the thing that eventually told me the truth.`,
    tags: ['emotional-abuse', 'controlling-partner', 'healing-from-abuse'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-nia', 'u-bea', 'u-hallie', 'u-fern'],
    seedRelates: 674,
    createdAt: ago(2, 4),
  }),
  post({
    id: 'p-6',
    authorId: 'u-maya',
    type: 'story',
    title: 'He was not a villain and it still took me a year',
    body: `Part of what made my first real breakup so confusing is that there was no crime. He was kind. He remembered my sister’s birthday. We just wanted different decades of our lives to look different, and one day that stopped being a thing we could postpone.

I kept waiting for the story to give me a reason to be angry, because angry seemed like it would be faster. It never came. I had to grieve someone I still liked, which turns out to be its own slow category.

The thing that finally helped was giving up on understanding it. I stopped trying to build the version of events where it made sense and just let it be a sad thing that happened. Somewhere in month eleven I noticed I had gone a whole weekend without composing an imaginary conversation with him.`,
    tags: ['first-heartbreak', 'breakups', 'grief'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-sam', 'u-fern', 'u-kit'],
    seedRelates: 259,
    createdAt: ago(3, 1),
  }),
  post({
    id: 'p-7',
    authorId: 'u-elle',
    type: 'ask',
    title: 'Co-parenting with someone who is charming to everyone but me',
    body: `At handovers he is warm and funny and the kids' teachers adore him. In writing, he is reasonable. In person alone with me, he is contemptuous in a way that is impossible to screenshot.

I’ve started to doubt my own read of it, which I understand is the point. What I need is practical: how do you structure the actual logistics so you interact less? People have mentioned apps for this. I don’t want advice about my feelings right now, I want to know what has actually reduced contact for you.`,
    tags: ['co-parenting', 'divorce', 'emotional-abuse'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-rosa', 'u-nia'],
    seedRelates: 176,
    createdAt: ago(3, 8),
  }),
  post({
    id: 'p-8',
    authorId: 'u-sam',
    type: 'vent',
    title: 'She replied “haha yeah” to a paragraph',
    body: `I wrote four sentences about how I actually felt. Four. I edited them for an hour.

“haha yeah”

I am not even sad, I am embarrassed, and being embarrassed about caring is somehow the worst possible flavour of this. I don’t want to be talked out of it. I just needed to put it somewhere that isn’t the group chat where everyone will tell me she’s not worth it.`,
    tags: ['situationship', 'self-worth'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-kit', 'u-maya'],
    seedRelates: 391,
    createdAt: ago(4, 3),
  }),
  post({
    id: 'p-9',
    authorId: 'u-rosa',
    type: 'story',
    title: 'Divorced at fifty-two, and the apartment is very quiet',
    body: `Twenty-six years. Two adult children who handled it better than I did. He was not cruel; we were just two people who had stopped being curious about each other around 2011 and did not notice until the house was empty.

I want to say something to the women in their twenties reading this, because I read your posts and I recognise all of it. The thing I would tell my younger self is not “leave sooner.” It’s that the small daily feeling of not being asked any questions is data. I dismissed it for over a decade as being unserious compared to the real problems.

The apartment is quiet. I have a specific chair I like. I take myself to the cinema on Wednesdays and it turns out I have opinions about films. Fifty-two is not the end of anything.`,
    tags: ['divorce', 'marriage', 'self-worth'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-elle', 'u-nia', 'u-adaeze'],
    seedRelates: 528,
    createdAt: ago(5, 2),
  }),
  post({
    id: 'p-10',
    authorId: 'u-fern',
    type: 'ask',
    title: 'How do you tell a new person about the last one?',
    body: `Three dates in with someone who seems genuinely lovely. It is going to come up — why I moved cities, why I don’t drive at night, why I flinch at a raised hand even when it’s reaching for a shelf.

I don’t want to lead with it and make it the headline. I also don’t want to build something on a version of me that skips four years. For those of you who dated after: when did you say something, and how much did you say?`,
    tags: ['healing-from-abuse', 'dating-advice', 'boundaries'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-hallie', 'u-tamsin', 'u-bea'],
    seedRelates: 244,
    createdAt: ago(6, 6),
  }),
  post({
    id: 'p-11',
    authorId: 'u-jo',
    type: 'vent',
    title: 'Everyone has an opinion about what I should do',
    body: `My mother thinks I should leave. My best friend thinks I should leave. My other friend thinks I should stay for the kids. My sister sent me an article.

Not one of them has asked me what I want. I am not sure I know, and I cannot find out with six people talking. I am putting this here because you all seem to understand that not knowing is a legitimate place to be for a while.`,
    tags: ['infidelity', 'marriage'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-adaeze'],
    seedRelates: 217,
    createdAt: ago(7, 4),
  }),
  post({
    id: 'p-12',
    authorId: 'u-nia',
    type: 'story',
    title: 'What I wish I had known about the paperwork',
    body: `Nobody tells you that leaving is substantially an administrative task. I want to write down the practical parts, because when I was in it I was searching for exactly this post and could not find it.

I did not know that an advocate would help me plan without ever asking me to commit to a date. I thought calling meant I was signing up for something. It doesn’t. You can call and just ask questions.

I did not know that the legal information was free and state-specific and written in plain English. I lost weeks assuming I needed money I did not have before I could even find out what my options were.

And I did not know how much of it is boring. Copies of documents. A separate email address. A friend’s address for post. It felt undramatic and slow and that was, in the end, the safest way for it to go.`,
    tags: ['leaving-him', 'safety-planning', 'controlling-partner'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-tamsin', 'u-bea', 'u-hallie', 'u-fern'],
    seedRelates: 803,
    createdAt: ago(9, 3),
  }),
  post({
    id: 'p-13',
    authorId: 'u-tamsin',
    type: 'ask',
    title: 'Circle only: how do you handle the first birthday after?',
    body: `His birthday is next week and I have no idea what to do with myself. Last year I spent six weeks planning it.

I am not going to contact him. I know that. I just don’t know what to do with the day. Did any of you make a plan in advance, or is it better to let it be an ordinary Thursday?`,
    tags: ['leaving-him', 'no-contact', 'healing'],
    visibility: 'circle',
    circleId: 'c-leaving',
    relatedBy: ['u-bea', 'u-nia'],
    seedRelates: 34,
    createdAt: ago(2, 7),
  }),
  post({
    id: 'p-14',
    authorId: 'u-bea',
    type: 'story',
    title: 'Circle only: the sourdough is a coping mechanism and I am at peace with that',
    body: `Fourteen months out. I bake at 3am when the dreams wake me up. My neighbours have benefited enormously from my unresolved trauma.

Honestly though — having a thing that takes exactly as long as it takes, that cannot be hurried, that turns out fine even when I am not fine, has done more for me than most of the advice I was given. Slow, repetitive, mine.

If you are in the early part and someone tells you to find a hobby and you want to throw something at them: I understand. It sounded insulting to me too. It turns out they meant this.`,
    tags: ['healing', 'healing-from-abuse'],
    visibility: 'circle',
    circleId: 'c-abuse',
    relatedBy: ['u-hallie', 'u-fern', 'u-nia'],
    seedRelates: 51,
    createdAt: ago(4, 5),
  }),
  post({
    id: 'p-15',
    authorId: 'u-maya',
    type: 'vent',
    title: 'I saw them together and I was fine and then I was not',
    body: `Grocery store. Frozen aisle. I said hello like a normal person and I asked about his job and I walked away and I got to my car before it hit me.

I sat there for twenty minutes. I am not going to reread this. I just wanted it to exist somewhere outside my head.`,
    tags: ['breakups', 'first-heartbreak'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-sam', 'u-fern', 'u-kit'],
    seedRelates: 428,
    createdAt: ago(8, 2),
  }),
  post({
    id: 'p-16',
    authorId: 'u-hallie',
    type: 'ask',
    title: 'Therapy is not working and I feel like I am failing at recovery too',
    body: `Six months in with someone who is perfectly nice and I dread every session. I leave feeling like I performed being a survivor correctly and got nowhere.

Is it me? Is it a fit problem? How did you tell whether to push through the uncomfortable part or find someone else? I hate the idea of starting over and telling it all again from the beginning.`,
    tags: ['therapy', 'healing-from-abuse', 'healing'],
    visibility: 'public',
    circleId: null,
    relatedBy: ['u-fern', 'u-tamsin'],
    seedRelates: 337,
    createdAt: ago(11, 1),
  }),
];

function comment(c: Partial<Comment> & Pick<Comment, 'id' | 'postId' | 'authorId' | 'body' | 'createdAt'>): Comment {
  return {
    reactions: {},
    seedReactions: {},
    helpfulVotes: [],
    seedHelpful: 0,
    removed: false,
    ...c,
  };
}

export const SEED_COMMENTS: Comment[] = [
  comment({
    id: 'k-1',
    postId: 'p-1',
    authorId: 'u-nia',
    body: 'The boredom. Nobody says this out loud and it is so exactly right. I spent my first spring out reorganising a linen cupboard I did not care about. Congratulations on your year.',
    seedReactions: { heard: 84, withYou: 41 },
    createdAt: ago(0, 3),
  }),
  comment({
    id: 'k-2',
    postId: 'p-1',
    authorId: 'u-fern',
    body: 'Having opinions about coffee again is not a small thing. I remember the first meal I cooked entirely to my own taste and how strange it felt to not brace.',
    seedReactions: { heard: 52 },
    createdAt: ago(0, 2),
  }),
  comment({
    id: 'k-3',
    postId: 'p-1',
    authorId: 'u-bea',
    body: 'Crying on the anniversary is allowed. It is a real date and it marks a real thing. Glad you are here.',
    seedReactions: { withYou: 63, hard: 12 },
    createdAt: ago(0, 1),
  }),

  comment({
    id: 'k-4',
    postId: 'p-2',
    authorId: 'u-maya',
    body: 'I said it walking, side by side, because eye contact would have finished me. The sentence was: “I want to know if we are heading somewhere, and I would rather know than keep guessing.” He answered in about four seconds and it was fine. The seven months of not asking cost me more than the asking did.',
    seedHelpful: 96,
    seedReactions: { heard: 11 },
    createdAt: ago(0, 9),
  }),
  comment({
    id: 'k-5',
    postId: 'p-2',
    authorId: 'u-rosa',
    body: 'Decide your own answer first. Not to issue an ultimatum — just so you are not working it out live in front of him while your stomach is doing somersaults. Write down what you want. Then ask.',
    seedHelpful: 141,
    createdAt: ago(0, 8),
  }),
  comment({
    id: 'k-6',
    postId: 'p-2',
    authorId: 'u-sam',
    body: 'Gently: “I don’t want to ruin nice” is doing a lot of work there. Nice that cannot survive one honest question was going to be expensive later.',
    seedHelpful: 88,
    createdAt: ago(0, 6),
  }),
  comment({
    id: 'k-7',
    postId: 'p-2',
    authorId: 'u-elle',
    body: 'In person, early in the evening, not at the end of a night out. And do not do it over text — the wait for the reply is unbearable and you will read tone into everything.',
    seedHelpful: 54,
    createdAt: ago(0, 4),
  }),

  comment({
    id: 'k-8',
    postId: 'p-3',
    authorId: 'u-hallie',
    body: 'Furious with you. No silver lining offered.',
    seedReactions: { withYou: 210, notOverreacting: 88 },
    createdAt: ago(1, 1),
  }),
  comment({
    id: 'k-9',
    postId: 'p-3',
    authorId: 'u-nia',
    body: 'You lost four years and your savings and a relationship that mattered to you. That is a real list of real losses. You are allowed to be angry about all of it for as long as you are angry about it.',
    seedReactions: { heard: 176, notOverreacting: 94 },
    createdAt: ago(1),
  }),
  comment({
    id: 'k-10',
    postId: 'p-3',
    authorId: 'u-tamsin',
    body: 'The resilience compliments are exhausting. I hear you.',
    seedReactions: { heard: 121 },
    createdAt: ago(0, 20),
  }),

  comment({
    id: 'k-11',
    postId: 'p-4',
    authorId: 'u-jo',
    body: 'Mine stopped, but not on its own and not because he did anything more. My therapist had me set one window — Sunday evening, fifteen minutes, permitted. Having permission somehow drained it. By month three I was forgetting to use the window.',
    seedHelpful: 187,
    createdAt: ago(1, 7),
  }),
  comment({
    id: 'k-12',
    postId: 'p-4',
    authorId: 'u-rosa',
    body: 'The 2am checking is your body still doing its job from before. It is not a character flaw and it is not evidence you have failed at forgiving. It is a habit built under threat, and it unlearns on its own timeline.',
    seedHelpful: 152,
    createdAt: ago(1, 5),
  }),
  comment({
    id: 'k-13',
    postId: 'p-4',
    authorId: 'u-adaeze',
    body: 'Worth saying to whoever you are working with that the checking is the thing you want to work on, specifically. I spent months in couples sessions about the affair when the thing wrecking me was what happened at 2am.',
    seedHelpful: 79,
    createdAt: ago(1, 2),
  }),

  comment({
    id: 'k-14',
    postId: 'p-5',
    authorId: 'u-bea',
    body: 'Mine was a notes app. Hundreds of entries. I read it back last year and could not believe how hard I worked to make each one my fault. Thank you for writing this.',
    seedReactions: { heard: 214, withYou: 96 },
    createdAt: ago(2, 2),
  }),
  comment({
    id: 'k-15',
    postId: 'p-5',
    authorId: 'u-hallie',
    body: 'The third column. I felt that in my whole body. Being angry at your friend for a week is such an honest detail — I did exactly the same to mine.',
    seedReactions: { heard: 158 },
    createdAt: ago(2, 1),
  }),
  comment({
    id: 'k-16',
    postId: 'p-5',
    authorId: 'u-nia',
    body: 'Calling an advocate without being ready to leave is the part I most want women to hear. You do not have to have a plan to be allowed to ask questions.',
    seedReactions: { heard: 133, withYou: 71 },
    createdAt: ago(1, 18),
  }),

  comment({
    id: 'k-17',
    postId: 'p-6',
    authorId: 'u-sam',
    body: 'Grieving someone you still like is such a specific ache. Nobody validates it because there is no bad guy to point at.',
    seedReactions: { heard: 92 },
    createdAt: ago(2, 20),
  }),
  comment({
    id: 'k-18',
    postId: 'p-6',
    authorId: 'u-fern',
    body: 'The imaginary conversations. I had a whole rotation of them. Noticing you had skipped a weekend is a genuine milestone.',
    seedReactions: { heard: 61, withYou: 23 },
    createdAt: ago(2, 14),
  }),

  comment({
    id: 'k-19',
    postId: 'p-7',
    authorId: 'u-nia',
    body: 'Everything in writing, on one channel, and nothing else. A shared parenting app if you can both be made to use one — the record it keeps is the point, and it removes the alone-in-a-doorway conversations entirely.',
    seedHelpful: 168,
    createdAt: ago(3, 5),
  }),
  comment({
    id: 'k-20',
    postId: 'p-7',
    authorId: 'u-rosa',
    body: 'Handovers at a neutral place — school, a relative, anywhere with other adults. Ours moved to the school office and the difference in his manner was immediate and very clarifying.',
    seedHelpful: 124,
    createdAt: ago(3, 3),
  }),
  comment({
    id: 'k-21',
    postId: 'p-7',
    authorId: 'u-elle',
    body: 'Also: keep replies to logistics only, short, and never same-day if you can help it. It is boring and it works.',
    seedHelpful: 71,
    createdAt: ago(2, 22),
  }),

  comment({
    id: 'k-22',
    postId: 'p-8',
    authorId: 'u-kit',
    body: 'Four edited sentences deserved better than that. Not talking you out of anything.',
    seedReactions: { notOverreacting: 187, withYou: 64 },
    createdAt: ago(4, 1),
  }),
  comment({
    id: 'k-23',
    postId: 'p-8',
    authorId: 'u-maya',
    body: 'Being embarrassed about having cared is the worst part, and it is not a fair thing to feel. I hear you.',
    seedReactions: { heard: 143 },
    createdAt: ago(3, 20),
  }),

  comment({
    id: 'k-24',
    postId: 'p-9',
    authorId: 'u-elle',
    body: '“Not being asked any questions is data.” I am going to be thinking about that all week.',
    seedReactions: { heard: 189, withYou: 44 },
    createdAt: ago(5),
  }),
  comment({
    id: 'k-25',
    postId: 'p-9',
    authorId: 'u-maya',
    body: 'I am twenty-six and I did read this and I did recognise it. Thank you for writing to us.',
    seedReactions: { heard: 97 },
    createdAt: ago(4, 16),
  }),
  comment({
    id: 'k-26',
    postId: 'p-9',
    authorId: 'u-adaeze',
    body: 'The Wednesday cinema habit is the most hopeful sentence I have read this month.',
    seedReactions: { withYou: 76 },
    createdAt: ago(4, 10),
  }),

  comment({
    id: 'k-27',
    postId: 'p-10',
    authorId: 'u-hallie',
    body: 'I gave a one-line version around date four: “my last relationship was not a safe one, and sometimes that shows up in small ways.” That was all. He asked one gentle question and then let me lead. The full account came months later and only because I wanted to tell it.',
    seedHelpful: 231,
    createdAt: ago(6, 4),
  }),
  comment({
    id: 'k-28',
    postId: 'p-10',
    authorId: 'u-nia',
    body: 'How he handles the one-line version tells you nearly everything you need to know about whether he gets the full one. It is a test you are allowed to run.',
    seedHelpful: 194,
    createdAt: ago(6, 1),
  }),
  comment({
    id: 'k-29',
    postId: 'p-10',
    authorId: 'u-tamsin',
    body: 'You are not skipping four years by not leading with it. Nobody leads with the hardest thing. You are choosing the order, which is yours to choose.',
    seedHelpful: 108,
    createdAt: ago(5, 18),
  }),

  comment({
    id: 'k-30',
    postId: 'p-11',
    authorId: 'u-adaeze',
    body: 'Not knowing is a legitimate place to be. Nobody here is going to hand you a verdict.',
    seedReactions: { heard: 118, notOverreacting: 52 },
    createdAt: ago(7, 2),
  }),
  comment({
    id: 'k-31',
    postId: 'p-11',
    authorId: 'u-jo',
    body: 'Six people talking and none of them asking. That is so much noise to think through.',
    seedReactions: { hard: 74 },
    createdAt: ago(6, 20),
  }),

  comment({
    id: 'k-32',
    postId: 'p-12',
    authorId: 'u-bea',
    body: 'The separate email address was the single most useful thing anyone told me. I set one up eight months before I left and it changed what felt possible.',
    seedReactions: { heard: 142 },
    createdAt: ago(9),
  }),
  comment({
    id: 'k-33',
    postId: 'p-12',
    authorId: 'u-tamsin',
    body: 'Undramatic and slow. I needed to read that. I keep picturing it as one enormous night and that picture is part of what has kept me still.',
    seedReactions: { heard: 96, withYou: 58 },
    createdAt: ago(8, 14),
  }),

  comment({
    id: 'k-34',
    postId: 'p-13',
    authorId: 'u-bea',
    body: 'I made a plan. Two friends, a long walk, and a film in the evening so there was no unstructured hour. The plan mattered more than what was in it.',
    seedHelpful: 12,
    createdAt: ago(2, 5),
  }),
  comment({
    id: 'k-35',
    postId: 'p-13',
    authorId: 'u-nia',
    body: 'Both work. What did not work for me was deciding in advance that it would be an ordinary Thursday and then being ambushed at 4pm. Give it a shape, even a small one.',
    seedHelpful: 19,
    createdAt: ago(2, 3),
  }),

  comment({
    id: 'k-36',
    postId: 'p-14',
    authorId: 'u-hallie',
    body: 'Slow, repetitive, mine. Saving this one.',
    seedReactions: { heard: 22 },
    createdAt: ago(4, 2),
  }),

  comment({
    id: 'k-37',
    postId: 'p-15',
    authorId: 'u-sam',
    body: 'Twenty minutes in a car park is a completely reasonable response to the frozen aisle. Not rereading it is allowed too.',
    seedReactions: { notOverreacting: 164, withYou: 71 },
    createdAt: ago(8),
  }),
  comment({
    id: 'k-38',
    postId: 'p-15',
    authorId: 'u-fern',
    body: 'You were fine and then you were not. That is how it goes. It exists here now.',
    seedReactions: { heard: 108 },
    createdAt: ago(7, 18),
  }),

  comment({
    id: 'k-39',
    postId: 'p-16',
    authorId: 'u-fern',
    body: 'Fit is real and it is not failure. What told me was noticing I was managing her reaction — softening things so she would not be uncomfortable. The moment I said that out loud to a new therapist she said “that is exactly what we should work on,” and it was different from then on.',
    seedHelpful: 246,
    createdAt: ago(10, 20),
  }),
  comment({
    id: 'k-40',
    postId: 'p-16',
    authorId: 'u-nia',
    body: 'Ask directly whether she has trained specifically in trauma. Plenty of good general therapists have not, and it is a fair question to put to someone before you spend another six months.',
    seedHelpful: 203,
    createdAt: ago(10, 14),
  }),
  comment({
    id: 'k-41',
    postId: 'p-16',
    authorId: 'u-tamsin',
    body: 'You do not always have to start from the beginning. I wrote two pages and emailed them ahead so I never had to narrate it cold again.',
    seedHelpful: 137,
    createdAt: ago(10, 2),
  }),
];
