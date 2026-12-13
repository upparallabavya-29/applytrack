import { Link } from '../../../router/Link.jsx';
import { CompanyAvatar } from '../../ui/CompanyAvatar/CompanyAvatar.jsx';
import { StatusBadge } from '../../ui/StatusBadge/StatusBadge.jsx';
import { EmptyState } from '../../ui/EmptyState/EmptyState.jsx';
import styles from './MiniApplicationList.module.css';

export function MiniApplicationList({ applications, emptyTitle, emptyDescription, renderMeta }) {
  if (applications.length === 0) {
    return <EmptyState compact title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className={styles.list}>
      {applications.map((application) => (
        <li key={application.id}>
          <Link to={`/applications/${application.id}`} className={styles.item}>
            <CompanyAvatar name={application.company} size="sm" />
            <span className={styles.main}>
              <span className={styles.company}>{application.company}</span>
              <span className={styles.role}>{application.role}</span>
            </span>
            <span className={styles.side}>
              <StatusBadge status={application.status} />
              <span className={styles.meta}>{renderMeta(application)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
