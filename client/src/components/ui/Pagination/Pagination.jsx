import { formatCount } from '../../../utils/format.js';
import { Button } from '../Button/Button.jsx';
import styles from './Pagination.module.css';

export function Pagination({ page, totalPages, total, limit, onPageChange, disabled = false }) {
  if (totalPages <= 1) return null;
  const first = (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <p className={styles.summary}>
        Showing <strong>{formatCount(first)}</strong>–<strong>{formatCount(last)}</strong> of <strong>{formatCount(total)}</strong>
      </p>
      <div className={styles.controls}>
        <Button variant="secondary" size="sm" onClick={() => onPageChange(page - 1)} disabled={disabled || page <= 1}>
          Previous
        </Button>
        <span className={styles.pageLabel} aria-current="page">
          Page {formatCount(page)} of {formatCount(totalPages)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
