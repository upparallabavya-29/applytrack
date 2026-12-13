import { APPLICATION_STATUSES, SORT_OPTIONS } from '../../../constants/application.js';
import styles from './ApplicationFilters.module.css';

const STATUS_FILTERS = [{ value: 'all', label: 'All statuses' }, ...APPLICATION_STATUSES];

export function ApplicationFilters({ search, status, sort, searchRef, onSearchChange, onStatusChange, onSortChange }) {
  return (
    <div className={styles.filters} role="search">
      <label className={styles.search}>
        <span className="visually-hidden">Search applications</span>
        <svg className={styles.searchIcon} viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          ref={searchRef}
          type="search"
          className={styles.input}
          placeholder="Search company, role or location"
          value={search}
          maxLength={100}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <label className={styles.selectWrap}>
        <span className="visually-hidden">Filter by status</span>
        <select className={styles.select} value={status} onChange={(event) => onStatusChange(event.target.value)}>
          {STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.selectWrap}>
        <span className="visually-hidden">Sort by</span>
        <select className={styles.select} value={sort} onChange={(event) => onSortChange(event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
