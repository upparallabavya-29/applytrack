import { useCallback, useState } from 'react';
import { listApplications, updateApplication } from '../../api/applicationsApi.js';
import { ApplicationFormModal } from '../../components/applications/ApplicationFormModal/ApplicationFormModal.jsx';
import { BoardColumn } from '../../components/board/BoardColumn/BoardColumn.jsx';
import { PageHeader } from '../../components/layout/PageHeader/PageHeader.jsx';
import { Alert } from '../../components/ui/Alert/Alert.jsx';
import { Button } from '../../components/ui/Button/Button.jsx';
import { Icon } from '../../components/ui/Icon/Icon.jsx';
import { Spinner } from '../../components/ui/Spinner/Spinner.jsx';
import { APPLICATION_STATUSES, STATUS_LABELS } from '../../constants/application.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { findCardStatus, moveCard, replaceCard } from '../../utils/board.js';
import styles from './BoardPage.module.css';

const CARDS_PER_COLUMN = 50;

async function loadBoard(signal) {
  const pages = await Promise.all(
    APPLICATION_STATUSES.map(({ value }) =>
      listApplications({ status: value, limit: CARDS_PER_COLUMN, sort: '-updatedAt' }, { signal }),
    ),
  );
  return Object.fromEntries(
    APPLICATION_STATUSES.map(({ value }, index) => [value, { items: pages[index].data, total: pages[index].meta.total }]),
  );
}

export function BoardPage() {
  useDocumentTitle('Board');
  const { showToast } = useToast();
  const { data, error, reload } = useAsyncData(loadBoard);

  const [edited, setEdited] = useState({ source: null, board: null });
  const board = edited.source === data && edited.board ? edited.board : data;
  const setBoard = useCallback((update) => {
    setEdited((current) => {
      const base = current.source === data && current.board ? current.board : data;
      return { source: data, board: update(base) };
    });
  }, [data]);

  const [draggingId, setDraggingId] = useState(null);
  const [savingIds, setSavingIds] = useState([]);
  const [focusId, setFocusId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  async function handleMove(id, toStatus, { fromMenu = false } = {}) {
    setDraggingId(null);
    const fromStatus = findCardStatus(board, id);
    if (!fromStatus || fromStatus === toStatus || savingIds.includes(id)) return;
    setFocusId(fromMenu ? id : null);
    const company = board[fromStatus].items.find((item) => item.id === id).company;

    setBoard((current) => moveCard(current, id, toStatus));
    setSavingIds((ids) => [...ids, id]);
    try {
      const saved = await updateApplication(id, { status: toStatus });
      setBoard((current) => replaceCard(current, saved));
      showToast(`Moved ${company} to ${STATUS_LABELS[toStatus]}.`);
    } catch (requestError) {
      setBoard((current) => moveCard(current, id, fromStatus));
      showToast(requestError.message, 'error');
      if (requestError.status === 404) reload();
    } finally {
      setSavingIds((ids) => ids.filter((savingId) => savingId !== id));
    }
  }

  function renderBoard() {
    if (error && !board) {
      return (
        <Alert tone="error" title="Couldn't load your board." action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>
          {error.message}
        </Alert>
      );
    }
    if (!board) {
      return (
        <div className={styles.loading}>
          <Spinner size="lg" label="Loading board" />
        </div>
      );
    }
    return (
      <>
        {error && (
          <Alert tone="error" title="Couldn't refresh your board." action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>
            {error.message}
          </Alert>
        )}
        <div className={styles.board}>
          {APPLICATION_STATUSES.map(({ value, label, description }) => (
            <BoardColumn
              key={value}
              status={value}
              label={label}
              description={description}
              column={board[value]}
              draggingId={draggingId}
              savingIds={savingIds}
              focusId={focusId}
              onDragStart={setDraggingId}
              onDragEnd={() => setDraggingId(null)}
              onMove={handleMove}
            />
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Board"
        description="Drag a card to another column, or use its menu, to change the status."
        actions={
          <Button onClick={() => setIsAdding(true)}>
            <Icon name="plus" size={18} />
            Add application
          </Button>
        }
      />
      {renderBoard()}
      <ApplicationFormModal
        isOpen={isAdding}
        application={null}
        onClose={() => setIsAdding(false)}
        onSaved={() => {
          setIsAdding(false);
          reload();
        }}
      />
    </>
  );
}
