import { JOB_TYPE_LABELS } from '../../../constants/application.js';
import { describeDueDate, daysFromToday, formatDate, formatSalaryRange } from '../../../utils/format.js';
import { Button } from '../../ui/Button/Button.jsx';
import { CompanyAvatar } from '../../ui/CompanyAvatar/CompanyAvatar.jsx';
import { Link } from '../../../router/Link.jsx';
import { StatusSelect } from '../StatusSelect/StatusSelect.jsx';
import styles from './ApplicationList.module.css';

const CLOSED_STATUSES = ['offer', 'rejected'];

function FollowUp({ application }) {
  if (!application.followUpDate) return <span className={styles.muted}>—</span>;
  const days = daysFromToday(application.followUpDate);
  const isOpen = !CLOSED_STATUSES.includes(application.status);
  const isOverdue = isOpen && days < 0;
  return (
    <span className={isOverdue ? styles.overdue : undefined} title={formatDate(application.followUpDate)}>
      {isOpen ? describeDueDate(application.followUpDate) : formatDate(application.followUpDate)}
      {isOverdue && <span className="visually-hidden"> (overdue)</span>}
    </span>
  );
}

export function ApplicationList({ applications, updatingIds = [], onEdit, onDelete, onStatusChange }) {
  return (
    <div className={styles.list}>
      <div className={styles.headerRow} aria-hidden="true">
        <span>Company &amp; role</span>
        <span>Status</span>
        <span>Applied</span>
        <span>Follow-up</span>
        <span>Salary</span>
        <span className={styles.actionsHeading}>Actions</span>
      </div>

      <ul className={styles.items}>
        {applications.map((application) => {
          const title = `${application.role} at ${application.company}`;
          return (
            <li key={application.id} className={styles.row}>
              <div className={styles.primary}>
                <CompanyAvatar name={application.company} />
                <div className={styles.primaryText}>
                  <p className={styles.company}>
                    <Link to={`/applications/${application.id}`} className={styles.companyLink}>
                      {application.company}
                      <span className="visually-hidden"> – {application.role}, view details</span>
                    </Link>
                  </p>
                  <p className={styles.role}>{application.role}</p>
                  <p className={styles.meta}>
                    {JOB_TYPE_LABELS[application.jobType]}
                    {application.location && ` · ${application.location}`}
                    {application.jobUrl && (
                      <>
                        {' · '}
                        <a href={application.jobUrl} target="_blank" rel="noopener noreferrer">
                          Job post<span className="visually-hidden"> for {title} (opens in a new tab)</span>
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className={styles.cell} data-label="Status">
                <StatusSelect
                  value={application.status}
                  label={`Status of ${title}`}
                  busy={updatingIds.includes(application.id)}
                  onChange={(status) => onStatusChange(application, status)}
                />
              </div>
              <div className={styles.cell} data-label="Applied">
                {formatDate(application.appliedDate)}
              </div>
              <div className={styles.cell} data-label="Follow-up">
                <FollowUp application={application} />
              </div>
              <div className={styles.cell} data-label="Salary">
                {formatSalaryRange(application.salaryMin, application.salaryMax)}
              </div>

              <div className={styles.actions}>
                <Button variant="ghost" size="sm" onClick={() => onEdit(application)} aria-label={`Edit ${title}`}>
                  Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDelete(application)} aria-label={`Delete ${title}`}>
                  Delete
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
