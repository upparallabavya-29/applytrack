import { STATUS_LABELS } from '../../../constants/application.js';
import styles from './StatusBadge.module.css';

export function StatusBadge({ status }) {
  return <span className={`${styles.badge} ${styles[status] ?? ''}`}>{STATUS_LABELS[status] ?? status}</span>;
}
