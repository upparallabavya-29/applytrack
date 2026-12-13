import { useEffect, useRef } from 'react';
import { usePathname } from '../../../router/navigation.js';
import { AppHeader } from '../AppHeader/AppHeader.jsx';
import styles from './AppLayout.module.css';

export function AppLayout({ children }) {
  const pathname = usePathname();
  const mainRef = useRef(null);
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return undefined;
    let lastFocused = null;
    const rememberFocus = (event) => {
      lastFocused = event.target;
    };
    const observer = new MutationObserver(() => {
      if (lastFocused && !lastFocused.isConnected && document.activeElement === document.body) {
        lastFocused = null;
        main.focus({ preventScroll: true });
      }
    });
    document.addEventListener('focusin', rememberFocus);
    observer.observe(main, { childList: true, subtree: true });
    return () => {
      document.removeEventListener('focusin', rememberFocus);
      observer.disconnect();
    };
  }, []);

  return (
    <div className={styles.shell}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <AppHeader />
      <main id="main-content" ref={mainRef} className={styles.main} tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
