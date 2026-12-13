import { useCallback, useState } from 'react';
import { deleteApplication, getApplication, updateApplication } from '../../api/applicationsApi.js';
import { ApplicationFormModal } from '../../components/applications/ApplicationFormModal/ApplicationFormModal.jsx';
import { ApplicationTimeline } from '../../components/applications/ApplicationTimeline/ApplicationTimeline.jsx';
import { StatusSelect } from '../../components/applications/StatusSelect/StatusSelect.jsx';
import { PageHeader } from '../../components/layout/PageHeader/PageHeader.jsx';
import { Alert } from '../../components/ui/Alert/Alert.jsx';
import { Button } from '../../components/ui/Button/Button.jsx';
import { Card } from '../../components/ui/Card/Card.jsx';
import { CompanyAvatar } from '../../components/ui/CompanyAvatar/CompanyAvatar.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState.jsx';
import { Spinner } from '../../components/ui/Spinner/Spinner.jsx';
import { JOB_TYPE_LABELS, STATUS_LABELS } from '../../constants/application.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { Link } from '../../router/Link.jsx';
import { navigate } from '../../router/navigation.js';
import { describeDueDate, formatDate, formatDateTime, formatSalaryRange } from '../../utils/format.js';
import styles from './ApplicationDetailsPage.module.css';

const CLOSED_STATUSES = ['offer', 'rejected'];

function followUpText(application) {
  if (!application.followUpDate) return '—';
  const date = formatDate(application.followUpDate);
  if (CLOSED_STATUSES.includes(application.status)) return date;
  return `${date} (${describeDueDate(application.followUpDate).toLowerCase()})`;
}

export function ApplicationDetailsPage({ params }) {
  const { id } = params;
  const { showToast } = useToast();
  const load = useCallback((signal) => getApplication(id, { signal }), [id]);
  const { data: application, error, isLoading, reload } = useAsyncData(load);
  const isGone = error?.status === 404;
  useDocumentTitle(application && !isGone ? `${application.company} · ${application.role}` : 'Application');

  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  async function handleStatusChange(status) {
    setIsUpdatingStatus(true);
    try {
      await updateApplication(application.id, { status });
      showToast(`Moved ${application.company} to ${STATUS_LABELS[status]}.`);
      reload();
      return true;
    } catch (requestError) {
      showToast(requestError.message, 'error');
      if (requestError.status === 404) reload();
      return false;
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteApplication(application.id);
      showToast(`Deleted ${application.company}.`);
      navigate('/applications', { replace: true });
    } catch (requestError) {
      setIsConfirmingDelete(false);
      setIsDeleting(false);
      showToast(requestError.message, 'error');
      reload();
    }
  }

  const backLink = (
    <Link to="/applications" className={styles.back}>
      <span aria-hidden="true">←</span> All applications
    </Link>
  );

  if (!application || isGone) {
    let body = (
      <div className={styles.loading}>
        <Spinner size="lg" label="Loading application" />
      </div>
    );
    if (error?.status === 404 || error?.status === 400) {
      body = (
        <Card>
          <EmptyState
            title="Application not found"
            description="It may have been deleted, or the link is wrong."
            action={<Link to="/applications">Back to applications</Link>}
          />
        </Card>
      );
    } else if (error) {
      body = (
        <Alert tone="error" title="Couldn't load this application." action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>
          {error.message}
        </Alert>
      );
    }
    return (
      <>
        {backLink}
        <PageHeader title="Application" />
        {body}
      </>
    );
  }

  const title = `${application.role} at ${application.company}`;
  const details = [
    { label: 'Job type', value: JOB_TYPE_LABELS[application.jobType] },
    { label: 'Location', value: application.location || '—' },
    { label: 'Salary', value: formatSalaryRange(application.salaryMin, application.salaryMax) },
    { label: 'Applied on', value: formatDate(application.appliedDate) },
    { label: 'Follow up on', value: followUpText(application) },
    {
      label: 'Job post',
      value: application.jobUrl ? (
        <a href={application.jobUrl} target="_blank" rel="noopener noreferrer" className={styles.jobLink}>
          Open job post<span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      ) : (
        '—'
      ),
    },
    { label: 'Added', value: formatDateTime(application.createdAt) },
    { label: 'Last updated', value: formatDateTime(application.updatedAt) },
  ];

  return (
    <>
      {backLink}
      <PageHeader
        title={application.role}
        description={application.company}
        actions={
          <>
            <Button variant="secondary" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
            <Button variant="danger" onClick={() => setIsConfirmingDelete(true)}>
              Delete
            </Button>
          </>
        }
      />

      {error && (
        <div className={styles.inlineError}>
          <Alert tone="error" title="Couldn't refresh this application." action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>
            {error.message}
          </Alert>
        </div>
      )}

      <div className={`${styles.grid} ${isLoading ? styles.refreshing : ''}`} aria-busy={isLoading}>
        <div className={styles.main}>
          <Card>
            <div className={styles.overview}>
              <CompanyAvatar name={application.company} />
              <div className={styles.identity}>
                <p className={styles.company}>{application.company}</p>
                <p className={styles.role}>{application.role}</p>
              </div>
              <StatusSelect
                value={application.status}
                label={`Status of ${title}`}
                busy={isUpdatingStatus}
                onChange={handleStatusChange}
              />
            </div>
            <dl className={styles.details}>
              {details.map((item) => (
                <div key={item.label} className={styles.detail}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card title="Notes">
            {application.notes ? (
              <p className={styles.notes}>{application.notes}</p>
            ) : (
              <EmptyState
                compact
                title="No notes yet"
                description="Keep interview prep, contacts and next steps here."
                action={<Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>Add notes</Button>}
              />
            )}
          </Card>
        </div>

        <Card title="Timeline" subtitle="Every status change, newest first">
          <ApplicationTimeline
            history={application.statusHistory}
            createdAt={application.createdAt}
            currentStatus={application.status}
          />
        </Card>
      </div>

      <ApplicationFormModal
        isOpen={isEditing}
        application={application}
        onClose={() => setIsEditing(false)}
        onSaved={() => {
          setIsEditing(false);
          reload();
        }}
      />

      <ConfirmDialog
        isOpen={isConfirmingDelete}
        title="Delete this application?"
        message={`${title} will be permanently removed.`}
        confirmLabel="Delete"
        isConfirming={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmingDelete(false)}
      />
    </>
  );
}
