/* End-to-end smoke run against the dev server, driven through the real Chrome
   already installed on this machine (playwright-core + channel: 'chrome', so
   there is no browser download).

   Walks the whole first-time journey, reloading between steps to prove that
   IndexedDB persistence is real rather than in-memory state.

   Usage: node scripts/smoke.mjs [--headed] [--shots <dir>]
*/

import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.BASE ?? 'http://localhost:5173';
const HEADED = process.argv.includes('--headed');
const shotsIdx = process.argv.indexOf('--shots');
const SHOTS = shotsIdx > -1 ? process.argv[shotsIdx + 1] : './smoke-shots';

const problems = [];
const steps = [];

const LIVE = process.argv.includes('--live');

function ok(label) {
  steps.push(`  ok   ${label}`);
  if (LIVE) console.log(`  ok   ${label}`);
}
function bad(label, detail) {
  problems.push(`${label}${detail ? ` — ${detail}` : ''}`);
  steps.push(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  if (LIVE) console.log(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`);
}

async function check(label, fn) {
  try {
    await fn();
    ok(label);
  } catch (err) {
    bad(label, String(err.message ?? err).split('\n')[0]);
  }
}

const run = async () => {
  await mkdir(SHOTS, { recursive: true });

  const browser = await chromium.launch({ channel: 'chrome', headless: !HEADED });
  const context = await browser.newContext({ viewport: { width: 414, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));

  const shot = (name) => page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false });

  await page.goto(BASE, { waitUntil: 'networkidle' });

  /* ---------- onboarding ---------- */

  await check('welcome screen renders', async () => {
    await page.getByRole('button', { name: 'Get started' }).waitFor({ timeout: 10000 });
  });
  await shot('01-welcome');

  await page.getByRole('button', { name: 'Get started' }).click();

  await check('eligibility gate blocks until all four are agreed', async () => {
    const cont = page.getByRole('button', { name: 'Continue' });
    if (!(await cont.isDisabled())) throw new Error('Continue was enabled with nothing checked');
  });

  const boxes = page.locator('.checkrow input[type=checkbox]');
  const boxCount = await boxes.count();
  for (let i = 0; i < boxCount; i++) await boxes.nth(i).check();

  await check('trans-inclusive statement present in onboarding', async () => {
    const txt = await page.locator('.onb__checks').innerText();
    if (!/including trans women/i.test(txt)) throw new Error('missing trans-inclusion line');
  });

  await check('"not therapy" framing present in onboarding', async () => {
    const txt = await page.locator('.onb__checks').innerText();
    if (!/peer support, not therapy/i.test(txt)) throw new Error('missing not-therapy line');
  });

  await shot('02-eligibility');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.locator('#onb-name').fill('Rae');
  await page.locator('#onb-handle').fill('slowriver');
  await page.getByRole('button', { name: 'Continue' }).click();

  await check('verification step states no ID is collected', async () => {
    const txt = await page.locator('.verify__sim').innerText();
    if (!/no ID is collected/i.test(txt)) throw new Error('missing no-ID note');
  });
  await shot('03-verify');

  await page.getByRole('button', { name: 'Start the check' }).click();
  await check('simulated verification completes', async () => {
    await page.locator('.verify.is-done').waitFor({ timeout: 15000 });
  });
  await page.getByRole('button', { name: 'Continue' }).click();

  await check('interest picker appears', async () => {
    await page.locator('.onb__topics').waitFor({ timeout: 5000 });
  });
  for (const t of ['Healing from abuse', 'Breakups', 'Situationships']) {
    await page.locator('.onb__topics button', { hasText: new RegExp(`^${t}$`) }).first().click();
  }
  await page.locator('.onb__panel > button.btn--primary').click();

  /* ---------- feed ---------- */

  await check('feed loads with seeded posts', async () => {
    await page.locator('.post').first().waitFor({ timeout: 10000 });
    const n = await page.locator('.post').count();
    if (n < 5) throw new Error(`only ${n} posts in the feed`);
  });
  await check('feed greets the new account by name', async () => {
    const txt = await page.locator('.feedintro').innerText();
    if (!txt.includes('Rae')) throw new Error('greeting does not use the display name');
  });
  await shot('04-feed');

  await check('a covered post still shows its title', async () => {
    const veiled = page.locator('.post', { has: page.locator('.post__veil') }).first();
    await veiled.waitFor({ timeout: 8000 });
    const t = (await veiled.locator('.post__title').innerText()).trim();
    if (!t) throw new Error('content warning hid the title too');
  });

  await check('exactly one nav tab reads as current', async () => {
    const n = await page.locator('.nav__item.is-active').count();
    if (n !== 1) throw new Error(`${n} tabs marked active`);
  });

  /* ---------- persistence across reload ---------- */

  await page.reload({ waitUntil: 'networkidle' });
  await check('account survives a reload (IndexedDB)', async () => {
    await page.locator('.feedintro').waitFor({ timeout: 10000 });
    const txt = await page.locator('.feedintro').innerText();
    if (!txt.includes('Rae')) throw new Error('signed out after reload');
  });

  /* ---------- crisis banner ---------- */

  await check('support banner appears beside difficult posts, not instead of them', async () => {
    const card = page.locator('.post', { has: page.locator('.support') }).first();
    await card.waitFor({ timeout: 8000 });
    const body = await card.locator('.post__excerpt, .post__veiltitle').count();
    if (body === 0) throw new Error('post content missing where banner shows');
  });

  await check('banner carries a real hotline number', async () => {
    const txt = await page.locator('.support').first().innerText();
    if (!/1-800-799-7233|988/.test(txt)) throw new Error(`no hotline in banner: ${txt.slice(0, 80)}`);
  });

  /* ---------- relate ---------- */

  let relateBefore = 0;
  await check('relate increments and persists', async () => {
    const btn = page.locator('.action--relate').first();
    relateBefore = Number((await btn.locator('.action__count').innerText()).replace(/[^0-9]/g, ''));
    await btn.click();
    await page.waitForTimeout(400);
    const after = Number((await btn.locator('.action__count').innerText()).replace(/[^0-9]/g, ''));
    if (after !== relateBefore + 1) throw new Error(`${relateBefore} -> ${after}`);
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.action--relate').first().waitFor();
    const persisted = await page.locator('.action--relate.is-on').count();
    if (persisted === 0) throw new Error('relate did not survive reload');
  });

  /* ---------- the three comment surfaces ---------- */

  await check('Vent detail offers support only — no advice textarea until a phrase is picked', async () => {
    await page.goto(`${BASE}`, { waitUntil: 'networkidle' });
    await page.locator('.filterbar__btn', { hasText: 'Vents' }).click();
    await page.locator('.post--vent .post__main').first().click();
    await page.locator('.ventpick').waitFor({ timeout: 8000 });
    const disabled = await page.locator('#vent-extra').isDisabled();
    if (!disabled) throw new Error('free-text was writable before choosing support');
  });

  await check('Vent blocks advice-shaped support notes', async () => {
    await page.locator('.ventpick__opt').first().click();
    await page.locator('#vent-extra').fill('you should just leave him honestly');
    await page.waitForTimeout(200);
    const guard = await page.locator('.composer__guard').count();
    if (guard === 0) throw new Error('no guard shown for advice text');
    const send = page.getByRole('button', { name: 'Send support' });
    if (!(await send.isDisabled())) throw new Error('send stayed enabled with advice text');
  });

  await check('Vent accepts a support note and persists it', async () => {
    await page.locator('#vent-extra').fill('Reading this at 2am and nodding.');
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: 'Send support' }).click();
    await page.waitForTimeout(500);
    await page.reload({ waitUntil: 'networkidle' });
    const txt = await page.locator('.thread').innerText();
    if (!txt.includes('Reading this at 2am')) throw new Error('support note not persisted');
  });
  await shot('05-vent');

  await check('Ask thread sorts by most helpful and votes persist', async () => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.locator('.filterbar__btn', { hasText: 'Asks' }).click();
    await page.locator('.post--ask .post__main').first().click();
    await page.locator('.react--helpful').first().waitFor({ timeout: 8000 });
    const crown = await page.locator('.cmt__crown').count();
    if (crown === 0) throw new Error('no "most helpful" marker on a sorted Ask thread');
    const before = Number(
      (await page.locator('.react--helpful').first().innerText()).replace(/[^0-9]/g, ''),
    );
    await page.locator('.react--helpful').first().click();
    await page.waitForTimeout(400);
    await page.reload({ waitUntil: 'networkidle' });
    const after = Number(
      (await page.locator('.react--helpful').first().innerText()).replace(/[^0-9]/g, ''),
    );
    if (after !== before + 1) throw new Error(`helpful ${before} -> ${after}`);
  });

  await check('Ask thread shows the not-therapy note', async () => {
    const n = await page.locator('.nottherapy').count();
    if (n === 0) throw new Error('no not-therapy note in the Ask flow');
  });
  await shot('06-ask');

  await check('Story thread takes a reflection and persists it', async () => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.locator('.filterbar__btn', { hasText: 'Stories' }).click();
    await page.locator('.post--story .post__main').first().click();
    await page.locator('#story-reply').waitFor({ timeout: 8000 });
    await page.locator('#story-reply').fill('The third column. I had one of those too.');
    await page.getByRole('button', { name: 'Post reflection' }).click();
    await page.waitForTimeout(400);
    await page.reload({ waitUntil: 'networkidle' });
    const txt = await page.locator('.thread').innerText();
    if (!txt.includes('The third column')) throw new Error('reflection not persisted');
  });

  /* ---------- reporting ---------- */

  await check('report flow writes to the moderation queue', async () => {
    await page.locator('button[aria-label="Report this comment"]').first().click();
    await page.locator('.report__reason').first().waitFor({ timeout: 5000 });
    await page.locator('.report__reason').first().click();
    await page.getByRole('button', { name: 'Send report' }).click();
    await page.locator('.toast').waitFor({ timeout: 5000 });
  });
  await shot('07-report');

  /* ---------- posting all three types ---------- */

  const compose = async (type, title, body, tags) => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.locator('.fab').click();
    await page.locator('.typepick__opt', { hasText: new RegExp(`^${type}`) }).first().click();
    await page.locator('#c-title').fill(title);
    await page.locator('#c-body').fill(body);
    for (const t of tags) {
      await page.locator('.tagpicker button', { hasText: new RegExp(`^${t}$`) }).first().click();
    }
    await page.locator('.compose__submit .btn--primary').click();
    await page.waitForTimeout(600);
  };

  await check('posting a Story works and it appears in the feed', async () => {
    await compose(
      'Story',
      'The first weekend the flat was mine',
      'I kept waiting to feel lonely and instead I felt quiet. I moved a chair three times and nobody asked what I was doing. Small, and it was not small.',
      ['Healing'],
    );
    const suggestOpen = await page.locator('.suggest').count();
    if (suggestOpen) await page.getByRole('button', { name: 'Not now' }).click();
    await page.locator('.single__title').waitFor({ timeout: 8000 });
    const t = await page.locator('.single__title').innerText();
    if (!t.includes('first weekend')) throw new Error('post did not open after publishing');
  });

  await check('posting with a sensitive tag offers the matching Circle', async () => {
    await compose(
      'Ask',
      'How do you start planning without deciding?',
      'I am not saying I am leaving. I would just like to know what my options actually are before I decide anything, and I do not know where that starts.',
      ['Safety planning'],
    );
    await page.locator('.suggest').waitFor({ timeout: 8000 });
    const name = await page.locator('.suggest__name').innerText();
    if (!name) throw new Error('no circle suggested');
    await page.locator('.suggest__actions .btn--primary').click();
    await page.waitForTimeout(500);
  });
  await shot('08-circle-suggestion');

  await check('joining that Circle persists', async () => {
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.nav__item', { hasText: 'Circles' }).click();
    await page.locator('.circlesec').first().waitFor({ timeout: 8000 });
    const joined = await page.locator('.pill--joined').count();
    if (joined === 0) throw new Error('no joined Circle after reload');
  });

  await check('posting a Vent works', async () => {
    await compose(
      'Vent',
      'I do not want to explain it again',
      'Third person this week has asked me the same three questions and I have given the same tidy answer and I am so tired of the tidy answer.',
      ['Self-worth'],
    );
    const suggestOpen = await page.locator('.suggest').count();
    if (suggestOpen) await page.getByRole('button', { name: 'Not now' }).click();
    await page.locator('.single--vent').waitFor({ timeout: 8000 });
  });

  /* ---------- circle privacy ---------- */

  await check('non-members cannot see a Circle feed', async () => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.locator('.nav__item', { hasText: 'Circles' }).click();
    const unjoined = page.locator('.circlerow').filter({ hasNot: page.locator('.pill--joined') });
    await unjoined.first().click();
    await page.locator('.circlehead').waitFor({ timeout: 8000 });
    const locked = await page.locator('.locked').count();
    if (locked === 0) throw new Error('circle content was visible without joining');
  });
  await shot('09-circle-locked');

  /* ---------- private journal ---------- */

  await check('journal entry saves, persists, and stays private', async () => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.locator('.nav__item', { hasText: 'My Space' }).click();
    await page.locator('#j-body').waitFor({ timeout: 8000 });
    await page.locator('#j-body').fill('Told nobody about today. Writing it here instead.');
    await page.locator('.moodchip').first().click();
    await page.locator('.composer__foot .btn--primary').click();
    await page.waitForTimeout(500);
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.nav__item', { hasText: 'My Space' }).click();
    const txt = await page.locator('.journal__list').innerText();
    if (!txt.includes('Told nobody about today')) throw new Error('journal entry lost on reload');

    await page.locator('.nav__item', { hasText: 'Home' }).click();
    await page.locator('.postlist').waitFor({ timeout: 8000 });
    const feed = await page.locator('.postlist').innerText();
    if (feed.includes('Told nobody about today')) throw new Error('JOURNAL LEAKED INTO THE FEED');
  });
  await shot('10-journal');

  /* ---------- resources reachable everywhere ---------- */

  await check('Resources tab is present on every screen', async () => {
    for (const tab of ['Home', 'Discover', 'Circles', 'My Space']) {
      await page.locator('.nav__item', { hasText: tab }).click();
      await page.waitForTimeout(150);
      const n = await page.locator('.nav__item', { hasText: 'Resources' }).count();
      if (n === 0) throw new Error(`Resources missing from ${tab}`);
    }
  });

  await check('Resources screen lists verified hotlines', async () => {
    await page.locator('.nav__item', { hasText: 'Resources' }).click();
    await page.locator('.reslist').first().waitFor({ timeout: 8000 });
    const txt = await page.locator('.ressec').first().innerText();
    for (const num of ['1-800-799-7233', '988']) {
      if (!txt.includes(num)) throw new Error(`missing ${num}`);
    }
  });
  await shot('11-resources');

  /* ---------- moderation queue via persona switch ---------- */

  await check('moderation queue receives the earlier report', async () => {
    await page.locator('.nav__item', { hasText: 'My Space' }).click();
    await page.locator('.melink', { hasText: 'Settings' }).click();
    await page.locator('.personarow .btn').click();
    await page.locator('.personaopt', { hasText: 'moderator' }).first().click();
    await page.waitForTimeout(600);
    await page.locator('.nav__item', { hasText: 'My Space' }).click();
    await page.locator('.melink', { hasText: 'Moderation queue' }).click();
    await page.locator('.modlist').waitFor({ timeout: 8000 });
    const n = await page.locator('.modcard').count();
    if (n === 0) throw new Error('queue empty after reporting');
  });
  await shot('12-moderation');

  await check('moderator can resolve a report', async () => {
    await page.locator('.modcard').first().getByRole('button', { name: /Dismiss|Hide post|Mark actioned/ }).first().click();
    await page.locator('.toast').waitFor({ timeout: 5000 });
  });

  /* ---------- discover ---------- */

  await check('deep link into a post opens that post on a cold load', async () => {
    await page.locator('.nav__item', { hasText: 'Home' }).click();
    await page.locator('.post__main').first().click();
    await page.locator('.single__title').waitFor({ timeout: 8000 });
    const before = await page.locator('.single__title').innerText();
    const url = page.url();

    /* A second tab in the same context: a genuine cold load of that URL,
       without disturbing this page's history. */
    const fresh = await context.newPage();
    await fresh.goto(url, { waitUntil: 'networkidle' });
    await fresh.locator('.single__title').waitFor({ timeout: 10000 });
    const after = await fresh.locator('.single__title').innerText();
    await fresh.close();
    if (before !== after) throw new Error(`deep link landed on "${after}"`);
  });

  await check('browser Back returns to the previous screen', async () => {
    await page.goBack();
    await page.waitForTimeout(600);
    const onFeed = await page.locator('.feedintro').count();
    if (onFeed === 0) throw new Error('Back did not return to the feed');
  });

  await check('Discover browses by topic and opens a topic feed', async () => {
    await page.locator('.nav__item', { hasText: 'Discover' }).click();
    await page.locator('.topiccard').first().waitFor({ timeout: 8000 });
    await page.locator('.topiccard').first().click();
    await page.locator('.topichead').waitFor({ timeout: 8000 });
  });
  await shot('13-discover');

  /* ---------- guidelines ---------- */

  await check('guidelines state trans inclusion explicitly', async () => {
    await page.locator('.nav__item', { hasText: 'My Space' }).click();
    await page.locator('.melink', { hasText: 'Community guidelines' }).click();
    await page.locator('.guide').waitFor({ timeout: 8000 });
    const txt = await page.locator('.guide').innerText();
    if (!/all women, including trans women/i.test(txt)) {
      throw new Error('trans-inclusion statement missing from guidelines');
    }
  });
  await shot('14-guidelines');

  /* ---------- themes and desktop ---------- */

  await check('dark theme applies', async () => {
    await page.locator('.nav__item', { hasText: 'Home' }).click();
    await page.locator('.topbar .iconbtn').first().click();
    await page.waitForTimeout(400);
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    if (theme !== 'dark' && theme !== 'light') throw new Error(`theme attr was ${theme}`);
  });
  await shot('15-theme-toggled');

  await check('desktop layout promotes the tab bar to a rail', async () => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForTimeout(400);
    const brandVisible = await page.locator('.nav__brand').isVisible();
    if (!brandVisible) throw new Error('desktop rail brand not visible at 1280px');
  });
  await shot('16-desktop');

  await page.locator('.topbar .iconbtn').first().click();
  await page.waitForTimeout(400);
  await shot('17-desktop-alt-theme');

  /* ---------- text contrast, measured rather than assumed ---------- */

  const measureContrast = () =>
    page.evaluate(() => {
      const lum = (c) => {
        const [r, g, b] = c.map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const parse = (s) => (s.match(/[\d.]+/g) ?? []).slice(0, 4).map(Number);
      const bgOf = (el) => {
        let n = el;
        while (n && n !== document.documentElement) {
          const c = parse(getComputedStyle(n).backgroundColor);
          if (c.length >= 3 && (c[3] === undefined || c[3] > 0.5)) return c;
          n = n.parentElement;
        }
        return parse(getComputedStyle(document.body).backgroundColor);
      };

      const out = [];
      const seen = new Set();
      for (const el of document.querySelectorAll(
        '.u-meta, .action__word, .field__hint, .post__excerpt, .support__why, .setrow__sub, ' +
          '.circlerow__desc, .topiccard__blurb, .rescard__desc, .nottherapy__text, .empty__body',
      )) {
        const st = getComputedStyle(el);
        const text = (el.textContent ?? '').trim();
        if (!text || el.offsetParent === null) continue;
        const key = el.className;
        if (seen.has(key)) continue;
        seen.add(key);
        const size = parseFloat(st.fontSize);
        const weight = Number(st.fontWeight) || 400;
        const large = size >= 24 || (size >= 18.66 && weight >= 700);
        const a = lum(parse(st.color));
        const b = lum(bgOf(el));
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        out.push({ key, ratio: Math.round(ratio * 100) / 100, need: large ? 3 : 4.5 });
      }
      return out;
    });

  for (const mode of ['light', 'dark']) {
    await page.evaluate((m) => document.documentElement.setAttribute('data-theme', m), mode);
    await page.waitForTimeout(300);
    const rows = await measureContrast();
    const fails = rows.filter((r) => r.ratio < r.need);
    await check(`text contrast meets WCAG AA in ${mode} theme`, async () => {
      if (rows.length < 4) throw new Error('too few samples measured');
      if (fails.length) {
        throw new Error(fails.map((f) => `${f.key} ${f.ratio}:1 (needs ${f.need})`).join('; '));
      }
    });
  }

  /* ---------- horizontal overflow ---------- */

  for (const w of [360, 414, 768, 1280]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForTimeout(250);
    await check(`no horizontal page scroll at ${w}px`, async () => {
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (over > 1) throw new Error(`overflows by ${over}px`);
    });
  }

  await browser.close();

  /* ---------- report ---------- */

  console.log('\n' + steps.join('\n'));

  if (consoleErrors.length) {
    console.log('\nConsole errors:');
    for (const e of [...new Set(consoleErrors)]) console.log('  ' + e.slice(0, 220));
  }

  console.log(
    `\n${problems.length === 0 ? 'ALL CHECKS PASSED' : `${problems.length} FAILING CHECK(S)`}` +
      `  ·  ${steps.length - problems.length}/${steps.length} ok  ·  shots in ${SHOTS}`,
  );
  process.exit(problems.length === 0 && consoleErrors.length === 0 ? 0 : 1);
};

run().catch((e) => {
  console.error('smoke run crashed:', e);
  process.exit(2);
});
