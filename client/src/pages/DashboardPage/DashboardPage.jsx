import { useCallback, useState } from 'react';
import { getApplicationStats } from '../../api/applicationsApi.js';
import { ApplicationFormModal } from '../../components/applications/ApplicationFormModal/ApplicationFormModal.jsx';
import { MiniApplicationList } from '../../components/dashboard/MiniApplicationList/MiniApplicationList.jsx';
import { StatCard } from '../../components/dashboard/StatCard/StatCard.jsx';
import { WeeklyActivityChart } from '../../components/dashboard/WeeklyActivityChart/WeeklyActivityChart.jsx';
import { StatusBreakdown } from '../../components/dashboard/StatusBreakdown/StatusBreakdown.jsx';
import { Icon } from '../../components/ui/Icon/Icon.jsx';
import { PageHeader } from '../../components/layout/PageHeader/PageHeader.jsx';
import { Alert } from '../../components/ui/Alert/Alert.jsx';
import { Button } from '../../components/ui/Button/Button.jsx';
import { Card } from '../../components/ui/Card/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState.jsx';
import { Spinner } from '../../components/ui/Spinner/Spinner.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { Link } from '../../router/Link.jsx';
import { describeDueDate, formatDate } from '../../utils/format.js';
import styles from './DashboardPage.module.css';

const CLOSED_MODAL = { isOpen: false, application: null };

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const loadStats = useCallback((signal) => getApplicationStats({ signal }), []);
  const { data: stats, error, isLoading, reload } = useAsyncData(loadStats);
  const [modal, setModal] = useState(CLOSED_MODAL);

  const openCreate = () => setModal({ isOpen: true, application: null });
  const closeModal = () => setModal(CLOSED_MODAL);
  const handleSaved = () => {
    closeModal();
    reload();
  };

  const firstName = user?.name?.split(' ')[0] ?? '';

  function renderContent() {
    if (error && !stats) {
      return (
        <Alert tone="error" title="Couldn't load your dashboard." action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>
          {error.message}
        </Alert>
      );
    }
    if (!stats) {
      return (
        <div className={styles.loading}>
          <Spinner size="lg" label="Loading dashboard" />
        </div>
      );
    }
    if (stats.total === 0) {
      return (
        <Card>
          <EmptyState
            title="No applications yet"
            description="Add the jobs you've applied to (or want to) and ApplyTrack will keep score for you."
            action={<Button onClick={openCreate}>Add your first application</Button>}
          />
        </Card>
      );
    }

    return (
      <div className={styles.content} aria-busy={isLoading}>
        {error && (
          <Alert tone="error" title="Couldn't refresh your dashboard." action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>
            {error.message}
          </Alert>
        )}

        <div className={styles.stats}>
          <StatCard label="Total applications" value={stats.total} tone="primary" icon="briefcase" />
          <StatCard label="Active" value={stats.active} hint="Applied or interviewing" tone="info" icon="activity" />
          <StatCard label="Interviews" value={stats.byStatus.interview} tone="warning" icon="chat" />
          <StatCard label="Offers" value={stats.byStatus.offer} tone="success" icon="trophy" />
          <StatCard label="Response rate" value={`${stats.responseRate}%`} hint="Replies out of applications sent" icon="gauge" />
        </div>

        {stats.overdueFollowUps > 0 && (
          <Alert
            tone="info"
            title={`${stats.overdueFollowUps} follow-up${stats.overdueFollowUps === 1 ? ' is' : 's are'} overdue.`}
            action={<Link to="/applications">Review applications</Link>}
          >
            Send a quick check-in email so these leads don&apos;t go cold.
          </Alert>
        )}

        <Card title="Applications per week" subtitle="Sent in the last 12 weeks, by applied date">
          <WeeklyActivityChart weeks={stats.weeklyActivity} />
        </Card>

        <div className={styles.columns}>
          <Card title="Pipeline" subtitle="Applications by status">
            <StatusBreakdown byStatus={stats.byStatus} total={stats.total} />
          </Card>
          <Card title="Upcoming follow-ups" subtitle="Next 5 open applications" padded={false}>
            <MiniApplicationList
              applications={stats.upcomingFollowUps}
              emptyTitle="Nothing scheduled"
              emptyDescription="Set a follow-up date on an application to see it here."
              renderMeta={(application) => describeDueDate(application.followUpDate)}
            />
          </Card>
        </div>

        <Card
          title="Recently updated"
          padded={false}
          action={
            <Link to="/applications" className={styles.viewAll}>
              View all
            </Link>
          }
        >
          <MiniApplicationList
            applications={stats.recentlyUpdated}
            emptyTitle="No activity yet"
            renderMeta={(application) => `Updated ${formatDate(application.updatedAt)}`}
          />
        </Card>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={firstName ? `Hi, ${firstName}` : 'Dashboard'}
        description="Here's where your job search stands today."
        actions={
          <Button onClick={openCreate}>
            <Icon name="plus" size={18} />
            Add application
          </Button>
        }
      />
      {renderContent()}
      <ApplicationFormModal
        isOpen={modal.isOpen}
        application={modal.application}
        onClose={closeModal}
        onSaved={handleSaved}
      />
    </>
  );
}
