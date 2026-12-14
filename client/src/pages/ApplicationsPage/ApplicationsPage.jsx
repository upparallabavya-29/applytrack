import { useCallback, useRef, useState, useEffect } from 'react';
import { deleteApplication, listApplications, updateApplication } from '../../api/applicationsApi.js';
import { ApplicationFilters } from '../../components/applications/ApplicationFilters/ApplicationFilters.jsx';
import { ApplicationFormModal } from '../../components/applications/ApplicationFormModal/ApplicationFormModal.jsx';
import { ApplicationList } from '../../components/applications/ApplicationList/ApplicationList.jsx';
import { PageHeader } from '../../components/layout/PageHeader/PageHeader.jsx';
import { Alert } from '../../components/ui/Alert/Alert.jsx';
import { Button } from '../../components/ui/Button/Button.jsx';
import { Card } from '../../components/ui/Card/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState.jsx';
import { Icon } from '../../components/ui/Icon/Icon.jsx';
import { Pagination } from '../../components/ui/Pagination/Pagination.jsx';
import { Spinner } from '../../components/ui/Spinner/Spinner.jsx';
import { PAGE_SIZE, STATUS_LABELS } from '../../constants/application.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { formatCount } from '../../utils/format.js';
import { parseFilters, serializeFilters } from '../../utils/urlFilters.js';
import { navigate } from '../../router/navigation.js';
import styles from './ApplicationsPage.module.css';

const DEFAULT_FILTERS = { search: '', status: 'all', sort: '-createdAt' };
const CLOSED_MODAL = { isOpen: false, application: null };

function describeTotal(total, isFiltered) {
  const noun = total === 1 ? 'application' : 'applications';
  if (!isFiltered) return `${formatCount(total)} ${noun} tracked`;
  return `${formatCount(total)} ${noun} ${total === 1 ? 'matches' : 'match'} your filters`;
}

function announceTotal(total, search, status) {
  const active = [search && `"${search}"`, status !== 'all' && STATUS_LABELS[status]].filter(Boolean);
  return active.length > 0 ? `${describeTotal(total, true)}: ${active.join(', ')}` : describeTotal(total, false);
}

export function ApplicationsPage() {
  useDocumentTitle('Applications');
  const { showToast } = useToast();

  // Initialise filters/page from the URL query string
  const initialFilters = parseFilters(window.location.search);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(initialFilters.page);
  const debouncedSearch = useDebouncedValue(filters.search.trim());

  // Clean up an invalid URL on first load (e.g. ?status=banana&page=-3):
  // navigate to the serialized defaults using replaceState.
  useEffect(() => {
    const currentPath = window.location.pathname + window.location.search;
    const desiredPath = serializeFilters({ ...filters, search: debouncedSearch, page });
    if (currentPath !== desiredPath) {
      navigate(desiredPath, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for URL changes (popstate / applytrack:navigate) and update state only
  // if the parsed values differ from current state – this prevents a trimmed search
  // written to the URL from overwriting what the user is currently typing.
  useEffect(() => {
    function handleNav(_event) {
      const parsed = parseFilters(window.location.search);
      // Compare the parsed search with the current trimmed search, so an in-flight
      // typed search (which may contain untrimmed text) is not clobbered.
      const changed =
        parsed.search !== filters.search.trim() ||
        parsed.status !== filters.status ||
        parsed.sort !== filters.sort ||
        parsed.page !== page;
      if (changed) {
        setFilters({ search: parsed.search, status: parsed.status, sort: parsed.sort });
        setPage(parsed.page);
      }
    }

    // handle both browser Back/Forward and the app's custom navigation event
    window.addEventListener('popstate', handleNav);
    window.addEventListener('applytrack:navigate', handleNav);
    return () => {
      window.removeEventListener('popstate', handleNav);
      window.removeEventListener('applytrack:navigate', handleNav);
    };
  }, [filters, page]);

  const loadApplications = useCallback(
    (signal) =>
      listApplications(
        { page, limit: PAGE_SIZE, status: filters.status, sort: filters.sort, search: debouncedSearch },
        { signal },
      ),
    [page, filters.status, filters.sort, debouncedSearch],
  );
  const { data, error, isLoading, reload } = useAsyncData(loadApplications);
  const applications = data?.data ?? [];
  const meta = data?.meta;

  // Page clamp correction: if the server reports fewer pages than we're on,
  // reset page (and correct the URL) using replace so Back doesn't return to the bad URL.
  useEffect(() => {
    if (meta && !isLoading && meta.totalPages > 0 && meta.page > meta.totalPages && page === meta.page) {
      const newPath = serializeFilters({ ...filters, search: debouncedSearch, page: meta.totalPages });
      navigate(newPath, { replace: true });
    }
  }, [meta, isLoading, page, filters, debouncedSearch]);

  const [formModal, setFormModal] = useState(CLOSED_MODAL);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingIds, setUpdatingIds] = useState([]);

  const searchRef = useRef(null);
  const clearFilters = (event) => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
    navigate('/applications', { replace: true });
    if (event?.detail === 0) searchRef.current?.focus();
  };
  const hasActiveFilters = debouncedSearch !== '' || filters.status !== 'all';

  const liveText = meta && !isLoading ? announceTotal(meta.total, debouncedSearch, filters.status) : null;
  const [announcement, setAnnouncement] = useState('');
  if (liveText !== null && liveText !== announcement) setAnnouncement(liveText);

  function changePage(nextPage) {
    const newPath = serializeFilters({ ...filters, search: debouncedSearch, page: nextPage });
    navigate(newPath); // pushState
    setPage(nextPage);
    window.scrollTo(0, 0);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }

  function handleSaved() {
    const wasCreate = !formModal.application;
    setFormModal(CLOSED_MODAL);
    if (wasCreate && page !== 1) {
      const newPath = serializeFilters({ ...filters, search: debouncedSearch, page: 1 });
      navigate(newPath, { replace: true });
      setPage(1);
    } else {
      reload();
    }
  }

  async function handleStatusChange(application, status) {
    setUpdatingIds((ids) => [...ids, application.id]);
    try {
      await updateApplication(application.id, { status });
      showToast(`Moved ${application.company} to ${STATUS_LABELS[status]}.`);
      reload();
      return true;
    } catch (requestError) {
      showToast(requestError.message, 'error');
      return false;
    } finally {
      setUpdatingIds((ids) => ids.filter((id) => id !== application.id));
    }
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await deleteApplication(deleteTarget.id);
      showToast(`Deleted ${deleteTarget.company}.`);
      setDeleteTarget(null);
      if (applications.length === 1 && page > 1) {
        const newPath = serializeFilters({ ...filters, search: debouncedSearch, sort: filters.sort, page: page - 1 });
        navigate(newPath, { replace: true });
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (requestError) {
      setDeleteTarget(null);
      showToast(requestError.message, 'error');
      reload();
    } finally {
      setIsDeleting(false);
    }
  }

  function renderList() {
    if (error && !data) {
      return (
        <div className={styles.state}>
          <Alert tone="error" title="Couldn't load applications." action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>
            {error.message}
          </Alert>
        </div>
      );
    }
    if (!data) {
      return (
        <div className={styles.loading}>
          <Spinner size="lg" label="Loading applications" />
        </div>
      );
    }
    if (applications.length === 0 && isLoading) {
      return (
        <div className={styles.loading}>
          <Spinner size="lg" label="Loading applications" />
        </div>
      );
    }
    if (applications.length === 0) {
      return hasActiveFilters ? (
        <EmptyState
          title="No matching applications"
          description="Try a different search term or status."
          action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
        />
      ) : (
        <EmptyState
          title="No applications yet"
          description="Add your first application to start tracking it."
          action={<Button onClick={() => setFormModal({ isOpen: true, application: null })}>Add application</Button>}
        />
      );
    }
    return (
      <>
        {error && (
          <div className={styles.state}>
            <Alert tone="error" title="Couldn't refresh the list." action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>
              {error.message}
            </Alert>
          </div>
        )}
        <ApplicationList
          applications={applications}
          updatingIds={updatingIds}
          onEdit={(application) => setFormModal({ isOpen: true, application })}
          onDelete={setDeleteTarget}
          onStatusChange={handleStatusChange}
        />
      </>
    );
  }

  let headerDescription = 'Loading…';
  if (meta && !(isLoading && applications.length === 0)) headerDescription = describeTotal(meta.total, hasActiveFilters);
  else if (error && !isLoading) headerDescription = null;

  function onSearchChange(newSearch) {
    // Update the filter immediately; the URL is updated with replaceState so
    // typing doesn't add a browser history entry per keystroke.
    setFilters((current) => ({ ...current, search: newSearch }));
    const searchForURL = newSearch.trim().slice(0, 100);
    const newPath = serializeFilters({ ...filters, search: searchForURL, page: 1 });
    const currentPath = window.location.pathname + window.location.search;
    if (newPath !== currentPath) {
      navigate(newPath, { replace: true });
    }
  }

  function onStatusChange(newStatus) {
    setFilters((current) => ({ ...current, status: newStatus }));
    const newPath = serializeFilters({ ...filters, status: newStatus, sort: filters.sort, page: 1 });
    navigate(newPath); // pushState
    setPage(1);
  }

  function onSortChange(newSort) {
    setFilters((current) => ({ ...current, sort: newSort }));
    const newPath = serializeFilters({ ...filters, search: filters.search, sort: newSort, page: 1 });
    navigate(newPath); // pushState
    setPage(1);
  }

  return (
    <>
      <PageHeader
        title="Applications"
        description={headerDescription}
        actions={
          <Button onClick={() => setFormModal({ isOpen: true, application: null })}>
            <Icon name="plus" size={18} />
            Add application
          </Button>
        }
      />

      <ApplicationFilters
        search={filters.search}
        status={filters.status}
        sort={filters.sort}
        searchRef={searchRef}
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
        onSortChange={onSortChange}
      />

      <Card padded={false} className={isLoading && data ? styles.refreshing : undefined}>
        <div aria-busy={isLoading}>{renderList()}</div>
      </Card>
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>

      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          limit={meta.limit}
          onPageChange={changePage}
          disabled={isLoading}
        />
      )}

      <ApplicationFormModal
        isOpen={formModal.isOpen}
        application={formModal.application}
        onClose={() => setFormModal(CLOSED_MODAL)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete this application?"
        message={deleteTarget ? `${deleteTarget.role} at ${deleteTarget.company} will be permanently removed.` : ''}
        confirmLabel="Delete"
        isConfirming={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
