import { formatCount } from '../../../utils/format.js';
import { Icon } from '../../ui/Icon/Icon.jsx';
import styles from './StatCard.module.css';

export function StatCard({ label, value, hint, tone = 'default', icon }) {
  return (
    <div className={[styles.card, styles[tone]].filter(Boolean).join(' ')}>
      <div className={styles.top}>
        <p className={styles.label}>{label}</p>
        {icon && (
          <span className={styles.icon}>
            <Icon name={icon} size={18} />
          </span>
        )}
      </div>
      <p className={styles.value}>{typeof value === 'number' ? formatCount(value) : value}</p>
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}
