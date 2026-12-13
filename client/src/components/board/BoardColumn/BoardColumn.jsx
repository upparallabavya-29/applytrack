import { useState } from 'react';
import { Link } from '../../../router/Link.jsx';
import { formatCount } from '../../../utils/format.js';
import { BoardCard } from '../BoardCard/BoardCard.jsx';
import styles from './BoardColumn.module.css';

export function BoardColumn({ status, label, description, column, draggingId, savingIds, focusId, onDragStart, onDragEnd, onMove }) {
  const [isOver, setIsOver] = useState(false);
  const hiddenCount = column.total - column.items.length;
  const canDrop = draggingId !== null && !column.items.some((item) => item.id === draggingId);

  return (
    <section
      className={`${styles.column} ${isOver && canDrop ? styles.over : ''}`}
      aria-labelledby={`board-${status}`}
      onDragOver={(event) => {
        if (!canDrop) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        setIsOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        const id = event.dataTransfer.getData('text/plain');
        if (id) onMove(id, status);
      }}
    >
      <header className={styles.header}>
        <span className={`${styles.dot} ${styles[status] ?? ''}`} aria-hidden="true" />
        <h2 id={`board-${status}`} className={styles.title}>
          {label}
        </h2>
        <span className={styles.count}>
          {formatCount(column.total)}
          <span className="visually-hidden">{column.total === 1 ? ' application' : ' applications'}</span>
        </span>
      </header>
      <p className={styles.description}>{description}</p>

      <div className={styles.cards}>
        {column.items.map((application) => (
          <BoardCard
            key={application.id}
            application={application}
            isSaving={savingIds.includes(application.id)}
            restoreFocus={focusId === application.id}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onMove={onMove}
          />
        ))}
        {column.items.length === 0 && <p className={styles.empty}>{canDrop ? 'Drop here' : 'Nothing here yet'}</p>}
        {hiddenCount > 0 && (
          <Link to="/applications" className={styles.more}>
            +{formatCount(hiddenCount)} more in the list
          </Link>
        )}
      </div>
    </section>
  );
}
