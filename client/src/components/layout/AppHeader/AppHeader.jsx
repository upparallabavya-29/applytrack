import { useAuth } from '../../../hooks/useAuth.js';
import { Link } from '../../../router/Link.jsx';
import { usePathname } from '../../../router/navigation.js';
import { getInitials } from '../../../utils/format.js';
import { Button } from '../../ui/Button/Button.jsx';
import { Logo } from '../Logo/Logo.jsx';
import styles from './AppHeader.module.css';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/applications', label: 'Applications' },
  { to: '/board', label: 'Board' },
];

export function AppHeader() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/dashboard" className={styles.brand} aria-label="ApplyTrack home">
          <Logo />
        </Link>

        <nav className={styles.nav} aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.account}>
          <Link
            to="/settings"
            className={`${styles.profile} ${pathname === '/settings' ? styles.profileActive : ''}`}
            aria-current={pathname === '/settings' ? 'page' : undefined}
          >
            <span className={styles.avatar} aria-hidden="true">
              {getInitials(user?.name)}
            </span>
            <span className={styles.userText}>
              <span className={styles.userName}>{user?.name}</span>
              <span className={styles.userEmail}>{user?.email}</span>
            </span>
            <span className="visually-hidden">Account settings</span>
          </Link>
          <Button variant="ghost" size="sm" className={styles.logout} onClick={logout}>
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}
