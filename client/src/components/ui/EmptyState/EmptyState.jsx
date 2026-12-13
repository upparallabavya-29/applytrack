import styles from './EmptyState.module.css';

export function EmptyState({ title, description, action, compact = false }) {
  return (
    <div className={`${styles.empty} ${compact ? styles.compact : ''}`}>
      <svg className={styles.icon} viewBox="0 0 48 48" aria-hidden="true">
        <rect x="8" y="10" width="32" height="30" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M16 20h16M16 27h10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
