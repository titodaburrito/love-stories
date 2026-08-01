import { createContext, useContext } from 'react';
import type { PostType } from './data/types';
import type { ReportTarget } from './safety/ReportDialog';

export type Route =
  | { name: 'feed' }
  | { name: 'discover'; tag?: string }
  | { name: 'circles' }
  | { name: 'circle'; id: string }
  | { name: 'myspace' }
  | { name: 'resources'; focus?: 'therapists' }
  | { name: 'post'; id: string }
  | { name: 'compose'; type?: PostType; tag?: string; circleId?: string }
  | { name: 'moderation' }
  | { name: 'settings' }
  | { name: 'guidelines' };

export type TabName = 'feed' | 'discover' | 'circles' | 'myspace' | 'resources';

export interface NavApi {
  route: Route;
  tab: TabName;
  canBack: boolean;
  go(route: Route): void;
  replace(route: Route): void;
  back(): void;
  openReport(target: ReportTarget): void;
  toast(message: string): void;
}

export const NavContext = createContext<NavApi | null>(null);

export function useNav(): NavApi {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error('useNav must be used inside NavContext');
  return ctx;
}

const TAB_OF: Record<Route['name'], TabName> = {
  feed: 'feed',
  discover: 'discover',
  circles: 'circles',
  circle: 'circles',
  myspace: 'myspace',
  resources: 'resources',
  post: 'feed',
  compose: 'feed',
  moderation: 'myspace',
  settings: 'myspace',
  guidelines: 'myspace',
};

export function tabForRoute(route: Route): TabName {
  return TAB_OF[route.name];
}
