import { useEffect, useRef } from 'react';
import { Link } from '../../../router/Link.jsx';
import { daysFromToday, describeDueDate, formatDate } from '../../../utils/format.js';
import { StatusSelect } from '../../applications/StatusSelect/StatusSelect.jsx';
import { CompanyAvatar } from '../../ui/CompanyAvatar/CompanyAvatar.jsx';
import styles from './BoardCard.module.css';

const CLOSED_STATUSES = ['offer', 'rejected'];

function CardMeta({ application }) {
  const isOpen = !CLOSED_STATUSES.includes(application.status);
  if (application.followUpDate && isOpen) {
    const isOverdue = daysFromToday(application.followUpDate) < 0;
    return (
      <span className={isOverdue ? styles.overdue : undefined}>
        Follow up {describeDueDate(application.followUpDate).toLowerCase()}
      </span>
    );
  }
  if (application.appliedDate) return <span>Applied {formatDate(application.appliedDate)}</span>;
  return <span>Added {formatDate(application.createdAt)}</span>;
}

export function BoardCard({ application, isSaving, restoreFocus = false, onDragStart, onDragEnd, onMove }) {
  const title = `${application.role} at ${application.company}`;
  const selectRef = useRef(null);
  useEffect(() => {
    if (restoreFocus) selectRef.current?.focus();
  }, [restoreFocus]);
  return (
    <article
      className={`${styles.card} ${isSaving ? styles.saving : ''}`}
      draggable={!isSaving}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', application.id);
        onDragStart(application.id);
      }}
      onDragEnd={onDragEnd}
      aria-busy={isSaving || undefined}
    >
      <div className={styles.top}>
        <CompanyAvatar name={application.company} size="sm" />
        <div className={styles.text}>
          <Link to={`/applications/${application.id}`} className={styles.company} draggable={false}>
            {application.company}
            <span className="visually-hidden"> – {application.role}, view details</span>
          </Link>
          <p className={styles.role}>{application.role}</p>
        </div>
      </div>
      <div className={styles.bottom}>
        <span className={styles.meta}>
          <CardMeta application={application} />
        </span>
        <StatusSelect
          value={application.status}
          label={`Move ${title} to`}
          ref={selectRef}
          busy={isSaving}
          onChange={(status) => onMove(application.id, status, { fromMenu: true })}
        />
      </div>
    </article>
  );
}
