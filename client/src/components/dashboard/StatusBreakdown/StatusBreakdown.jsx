import { APPLICATION_STATUSES } from '../../../constants/application.js';
import styles from './StatusBreakdown.module.css';

export function StatusBreakdown({ byStatus, total }) {
  const largest = Math.max(1, ...Object.values(byStatus));

  return (
    <ul className={styles.list}>
      {APPLICATION_STATUSES.map(({ value, label, description }) => {
        const count = byStatus[value] ?? 0;
        const share = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <li key={value} className={styles.item}>
            <div className={styles.labels}>
              <span className={styles.label} title={description}>
                {label}
              </span>
              <span className={styles.count}>
                {count}
                <span className={styles.share}> · {share}%</span>
              </span>
            </div>
            <div
              className={styles.track}
              role="meter"
              aria-label={`${label} applications`}
              aria-valuenow={count}
              aria-valuemin={0}
              aria-valuemax={total}
            >
              <div className={`${styles.bar} ${styles[value]}`} style={{ width: `${(count / largest) * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
