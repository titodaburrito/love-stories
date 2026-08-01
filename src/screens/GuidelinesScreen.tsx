import { IconBack } from '../components/icons';
import { useNav } from '../nav';
import { RESOURCES } from '../config/resources';

export function GuidelinesScreen() {
  const nav = useNav();
  const ndvh = RESOURCES.find((r) => r.id === 'ndvh');

  return (
    <article className="guide">
      <button type="button" className="btn btn--ghost btn--sm backlink" onClick={() => nav.back()}>
        <IconBack size={16} />
        Back
      </button>

      <h1 className="pagetitle">Community guidelines</h1>
      <p className="guide__lede">
        Short, and meant to be read. Every rule here exists because of something that goes wrong in
        spaces like this one.
      </p>

      <section className="guide__sec">
        <h2 className="guide__h">Who this space is for</h2>
        <p>
          Love Stories is for women, 18 and over. <strong>Women means all women, including trans
          women.</strong> That is a deliberate decision and it is not a debate we host here.
          Arguing that some women do not belong is itself a reason to be removed.
        </p>
        <p>
          The space is women-only because that is what makes it possible to say the difficult thing.
          Verification exists for the same reason — an abusive partner getting into a survivor space
          is a realistic risk, not a hypothetical one, so being checked is a safety feature rather
          than a hurdle.
        </p>
      </section>

      <section className="guide__sec">
        <h2 className="guide__h">Write about your own life</h2>
        <p>
          This is a place to work through your experience, not to expose anyone. Do not post another
          person’s name, photo, workplace, address, phone number, or social profile. There is no
          feature here for rating, reviewing, or warning others about a specific individual, and
          there will not be one.
        </p>
        <p>
          If a post appears to identify someone, a moderator looks at it. It is not deleted
          automatically — being wrongly silenced when you are trying to describe what happened to you
          is its own harm.
        </p>
      </section>

      <section className="guide__sec">
        <h2 className="guide__h">Respect what she asked for</h2>
        <ul className="guide__list">
          <li>
            <strong>Story</strong> — she is telling you what happened. Witness it. Do not turn it
            into a problem to solve.
          </li>
          <li>
            <strong>Ask</strong> — she wants advice. Say what you did and how it went, rather than
            what she must do.
          </li>
          <li>
            <strong>Vent</strong> — no advice, at all. The reply box only takes support, and that is
            deliberate. Giving advice anyway is reportable.
          </li>
        </ul>
      </section>

      <section className="guide__sec">
        <h2 className="guide__h">This is not therapy</h2>
        <p>
          Peer experience is genuinely valuable and it is not clinical care. Nobody here can diagnose
          you, and nobody should try. If something you read worries you about a woman here, report
          it rather than handling it alone — and the Resources tab is one tap away from every screen
          in the app.
        </p>
      </section>

      <section className="guide__sec">
        <h2 className="guide__h">Never acceptable</h2>
        <ul className="guide__list">
          <li>Telling a woman that what happened to her was her fault.</li>
          <li>Pressuring anyone to leave, to stay, to report, or to forgive.</li>
          <li>Sharing anything from a Circle outside it. What is written there stays there.</li>
          <li>Screenshotting or reposting another member’s words elsewhere.</li>
          <li>Recruiting, selling, or promoting anything.</li>
        </ul>
      </section>

      <section className="guide__sec">
        <h2 className="guide__h">How moderation works</h2>
        <p>
          Every post and comment can be reported, and every report is read. Reports about danger or
          about someone getting into this space who should not be here are prioritised. The Circles
          about abuse are reviewed by moderators trained for that specifically, not by the general
          team.
        </p>
        <p className="guide__aside">
          Prototype note: moderation here is simulated so you can see where flagged content goes. A
          real launch needs staffed human review, an appeals path, and clear response times.
        </p>
      </section>

      <section className="guide__sec">
        <h2 className="guide__h">If you are in danger</h2>
        <p>
          Call 911 if you are in immediate danger.
          {ndvh ? (
            <>
              {' '}
              The {ndvh.name} is free and confidential, {ndvh.hours.toLowerCase()}, on{' '}
              <a href={ndvh.contactHref}>{ndvh.contact}</a>. You do not have to be planning to leave
              to call.
            </>
          ) : null}
        </p>
        <button
          type="button"
          className="btn btn--care"
          onClick={() => nav.go({ name: 'resources' })}
        >
          Open Resources
        </button>
      </section>
    </article>
  );
}
