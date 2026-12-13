import { Card } from '../../components/ui/Card/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { Link } from '../../router/Link.jsx';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <Card>
      <h1 className="visually-hidden">Page not found</h1>
      <EmptyState
        title="Page not found"
        description="The page you're looking for doesn't exist or has moved."
        action={<Link to="/dashboard">Go to dashboard</Link>}
      />
    </Card>
  );
}
