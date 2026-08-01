import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NavContext, tabForRoute, type NavApi, type Route, type TabName } from './nav';
import { hashToRoute, routeToHash } from './lib/routing';
import { useStore } from './data/store';
import { Onboarding } from './screens/Onboarding';
import { FeedScreen } from './screens/FeedScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { CirclesScreen } from './screens/CirclesScreen';
import { CircleScreen } from './screens/CircleScreen';
import { MySpaceScreen } from './screens/MySpaceScreen';
import { ResourcesScreen } from './screens/ResourcesScreen';
import { PostScreen } from './screens/PostScreen';
import { ComposeScreen } from './screens/ComposeScreen';
import { ModerationScreen } from './screens/ModerationScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { GuidelinesScreen } from './screens/GuidelinesScreen';
import { ReportDialog, type ReportTarget } from './safety/ReportDialog';
import {
  IconBook,
  IconCircles,
  IconCompass,
  IconHome,
  IconLifeRing,
  IconMoon,
  IconSun,
} from './components/icons';

const TABS: { key: TabName; label: string; route: Route; Icon: typeof IconHome }[] = [
  { key: 'feed', label: 'Home', route: { name: 'feed' }, Icon: IconHome },
  { key: 'discover', label: 'Discover', route: { name: 'discover' }, Icon: IconCompass },
  { key: 'circles', label: 'Circles', route: { name: 'circles' }, Icon: IconCircles },
  { key: 'myspace', label: 'My Space', route: { name: 'myspace' }, Icon: IconBook },
  { key: 'resources', label: 'Resources', route: { name: 'resources' }, Icon: IconLifeRing },
];

const TITLES: Partial<Record<Route['name'], string>> = {
  post: 'Post',
  compose: 'Write',
  circle: 'Circle',
  moderation: 'Moderation',
  settings: 'Settings',
  guidelines: 'Guidelines',
};

export function App() {
  const store = useStore();
  const [stack, setStack] = useState<Route[]>(() => [hashToRoute(window.location.hash)]);
  const [report, setReport] = useState<ReportTarget | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const scrollTop = useRef<HTMLDivElement>(null);

  const route = stack[stack.length - 1];

  /* Theme: the stored preference wins over the OS in both directions. */
  useEffect(() => {
    const pref = store.currentUser?.settings.theme ?? 'system';
    const root = document.documentElement;
    if (pref === 'system') {
      root.removeAttribute('data-theme');
      try {
        localStorage.removeItem('ls.theme');
      } catch {
        /* pre-paint mirror only; storage being unavailable is not fatal */
      }
    } else {
      root.setAttribute('data-theme', pref);
      try {
        localStorage.setItem('ls.theme', pref);
      } catch {
        /* see above */
      }
    }
  }, [store.currentUser?.settings.theme]);

  /* Push the current route into the URL, and follow the browser's Back button
     back down the stack when the hash changes underneath us. */
  useEffect(() => {
    const want = routeToHash(route);
    if (window.location.hash !== want) window.history.pushState(null, '', want);
  }, [route]);

  useEffect(() => {
    const onPop = () => {
      const incoming = window.location.hash;
      setStack((s) => {
        if (s.length > 1 && routeToHash(s[s.length - 2]) === incoming) return s.slice(0, -1);
        return [hashToRoute(incoming)];
      });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const toast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const go = useCallback((next: Route) => {
    setStack((s) => {
      const isTab = TABS.some((t) => t.route.name === next.name) && next.name !== 'discover';
      const isRootDiscover = next.name === 'discover' && next.tag == null;
      return isTab || isRootDiscover ? [next] : [...s, next];
    });
    scrollTop.current?.scrollTo?.({ top: 0 });
    window.scrollTo({ top: 0 });
  }, []);

  const replace = useCallback((next: Route) => {
    window.history.replaceState(null, '', routeToHash(next));
    setStack((s) => [...s.slice(0, -1), next]);
    window.scrollTo({ top: 0 });
  }, []);

  const back = useCallback(() => {
    /* Deep-linked straight to this screen? There is nothing of ours to go back
       to, so land on the feed rather than leaving the app. */
    setStack((s) => {
      if (s.length > 1) {
        window.history.back();
        return s;
      }
      return [{ name: 'feed' }];
    });
  }, []);

  const nav: NavApi = useMemo(
    () => ({
      route,
      tab: tabForRoute(route),
      canBack: stack.length > 1,
      go,
      replace,
      back,
      openReport: setReport,
      toast,
    }),
    [route, stack.length, go, replace, back, toast],
  );

  if (!store.ready) {
    return (
      <div className="boot">
        <p className="wordmark">
          Love <span className="wordmark__glow">Stories</span>
        </p>
      </div>
    );
  }

  if (!store.currentUser || !store.onboarded) {
    return (
      <NavContext.Provider value={nav}>
        {route.name === 'guidelines' ? (
          <div className="shell">
            <main className="shell__main">
              <div className="shell__body shell__body--plain">
                <GuidelinesScreen />
              </div>
            </main>
          </div>
        ) : (
          <Onboarding onOpenGuidelines={() => go({ name: 'guidelines' })} />
        )}
      </NavContext.Provider>
    );
  }

  return (
    <NavContext.Provider value={nav}>
      <div className="shell" ref={scrollTop}>
        <Nav tab={nav.tab} onGo={go} />

        <main className="shell__main">
          <TopBar title={TITLES[route.name]} />
          <div className="shell__body">
            <Screen route={route} />
          </div>
        </main>
      </div>

      <ReportDialog
        target={report}
        onClose={() => setReport(null)}
        onDone={() => {
          setReport(null);
          toast('Report sent to a moderator');
        }}
      />

      {toastMsg ? (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      ) : null}
    </NavContext.Provider>
  );
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'feed':
      return <FeedScreen />;
    case 'discover':
      return <DiscoverScreen tag={route.tag} />;
    case 'circles':
      return <CirclesScreen />;
    case 'circle':
      return <CircleScreen id={route.id} />;
    case 'myspace':
      return <MySpaceScreen />;
    case 'resources':
      return <ResourcesScreen focus={route.focus} />;
    case 'post':
      return <PostScreen id={route.id} />;
    case 'compose':
      return (
        <ComposeScreen
          presetType={route.type}
          presetTag={route.tag}
          presetCircleId={route.circleId}
        />
      );
    case 'moderation':
      return <ModerationScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'guidelines':
      return <GuidelinesScreen />;
  }
}

function TopBar({ title }: { title?: string }) {
  const store = useStore();
  const theme = store.currentUser?.settings.theme ?? 'system';
  const resolved =
    theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme;

  return (
    <div className="topbar">
      <div className="topbar__inner">
        {/* On desktop the rail already carries the wordmark, so the bar only
            speaks up when it has a page name to give. */}
        <p className={title ? 'wordmark' : 'wordmark wordmark--echo'}>
          {title ? (
            <>
              {title}
              <span className="topbar__of"> · Love Stories</span>
            </>
          ) : (
            <>
              Love <span className="wordmark__glow">Stories</span>
            </>
          )}
        </p>
        <span className="topbar__spacer" />

        <button
          type="button"
          className="iconbtn"
          onClick={() => void store.updateSettings({ theme: resolved === 'dark' ? 'light' : 'dark' })}
          aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title="Theme"
        >
          {resolved === 'dark' ? <IconSun size={19} /> : <IconMoon size={19} />}
        </button>

        {/* A standard safety affordance on domestic-abuse services: one tap
            replaces this page with something innocuous. Uses replace() so the
            app does not sit one Back press away in history. */}
        <button
          type="button"
          className="quickexit"
          onClick={() => window.location.replace('https://weather.com')}
        >
          Leave quickly
        </button>
      </div>
    </div>
  );
}

function Nav({ tab, onGo }: { tab: TabName; onGo: (r: Route) => void }) {
  const store = useStore();
  return (
    <nav className="nav" aria-label="Main">
      <p className="nav__brand wordmark">
        Love <span className="wordmark__glow">Stories</span>
      </p>
      {TABS.map(({ key, label, route, Icon }) => (
        <button
          key={key}
          type="button"
          className={tab === key ? 'nav__item is-active' : 'nav__item'}
          onClick={() => onGo(route)}
          aria-current={tab === key ? 'page' : undefined}
        >
          <Icon size={22} />
          <span className="nav__label">{label}</span>
        </button>
      ))}
      {store.isPersona ? (
        <p className="nav__persona">Viewing as {store.currentUser?.displayName}</p>
      ) : null}
    </nav>
  );
}
