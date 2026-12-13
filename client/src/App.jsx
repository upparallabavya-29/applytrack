import { AppLayout } from './components/layout/AppLayout/AppLayout.jsx';
import { FullPageStatus } from './components/layout/FullPageStatus/FullPageStatus.jsx';
import { useAuth } from './hooks/useAuth.js';
import { ApplicationDetailsPage } from './pages/ApplicationDetailsPage/ApplicationDetailsPage.jsx';
import { ApplicationsPage } from './pages/ApplicationsPage/ApplicationsPage.jsx';
import { BoardPage } from './pages/BoardPage/BoardPage.jsx';
import { DashboardPage } from './pages/DashboardPage/DashboardPage.jsx';
import { LoginPage } from './pages/LoginPage/LoginPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage.jsx';
import { RegisterPage } from './pages/RegisterPage/RegisterPage.jsx';
import { SettingsPage } from './pages/SettingsPage/SettingsPage.jsx';
import { Redirect } from './router/Redirect.jsx';
import { matchRoute } from './router/matchRoute.js';
import { usePathname } from './router/navigation.js';

const PUBLIC_ROUTES = { '/login': LoginPage, '/register': RegisterPage };

const PRIVATE_ROUTES = [
  { pattern: /^\/dashboard$/, page: DashboardPage },
  { pattern: /^\/applications$/, page: ApplicationsPage },
  { pattern: /^\/applications\/(?<id>[a-f\d]{24})$/i, page: ApplicationDetailsPage },
  { pattern: /^\/board$/, page: BoardPage },
  { pattern: /^\/settings$/, page: SettingsPage },
];

export function App() {
  const { status, error, retry } = useAuth();
  const pathname = usePathname();

  if (status === 'loading' || status === 'error') {
    return <FullPageStatus error={status === 'error' ? error : null} onRetry={retry} />;
  }

  if (status === 'guest') {
    const PublicPage = PUBLIC_ROUTES[pathname];
    return PublicPage ? <PublicPage /> : <Redirect to="/login" />;
  }

  if (pathname === '/' || PUBLIC_ROUTES[pathname]) return <Redirect to="/dashboard" />;

  const match = matchRoute(PRIVATE_ROUTES, pathname);
  const PrivatePage = match?.route.page ?? NotFoundPage;
  return (
    <AppLayout>
      <PrivatePage key={pathname} params={match?.params ?? {}} />
    </AppLayout>
  );
}
