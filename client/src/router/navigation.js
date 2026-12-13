import { useSyncExternalStore } from 'react';

const NAVIGATION_EVENT = 'applytrack:navigate';

function subscribe(onChange) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(NAVIGATION_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(NAVIGATION_EVENT, onChange);
  };
}

export function navigate(to, { replace = false } = {}) {
  if (to === window.location.pathname + window.location.search) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', to);
  window.dispatchEvent(new Event(NAVIGATION_EVENT));
  if (!replace) window.scrollTo(0, 0);
}

export function usePathname() {
  return useSyncExternalStore(subscribe, () => window.location.pathname);
}
