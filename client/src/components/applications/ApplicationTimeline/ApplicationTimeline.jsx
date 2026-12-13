import { STATUS_LABELS } from '../../../constants/application.js';
import { describeDuration, formatDateTime } from '../../../utils/format.js';
import { StatusBadge } from '../../ui/StatusBadge/StatusBadge.jsx';
import styles from './ApplicationTimeline.module.css';

export function ApplicationTimeline({ history = [], createdAt, currentStatus }) {
  const entries = history.length > 0 ? history : [{ status: currentStatus, changedAt: createdAt }];
  const newestFirst = entries.map((entry, index) => ({ ...entry, previous: entries[index - 1] })).reverse();

  return (
    <ol className={styles.timeline}>
      {newestFirst.map((entry, index) => {
        const isFirst = !entry.previous;
        return (
          <li key={`${entry.changedAt}-${entry.status}`} className={styles.item}>
            <span className={`${styles.dot} ${styles[entry.status] ?? ''}`} aria-hidden="true" />
            <div className={styles.body}>
              <p className={styles.title}>
                {isFirst ? 'Added as' : 'Moved to'} <StatusBadge status={entry.status} />
                {index === 0 && <span className={styles.current}>Current</span>}
              </p>
              <p className={styles.meta}>
                <time dateTime={entry.changedAt}>{formatDateTime(entry.changedAt)}</time>
                {!isFirst && (
                  <>
                    {' · '}
                    {describeDuration(entry.previous.changedAt, entry.changedAt)} after{' '}
                    {STATUS_LABELS[entry.previous.status]}
                  </>
                )}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
