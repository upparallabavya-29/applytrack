import { useId, useState } from 'react';
import { niceTicks } from '../../../utils/chart.js';
import { formatShortDate, formatWeekRange } from '../../../utils/format.js';
import { EmptyState } from '../../ui/EmptyState/EmptyState.jsx';
import styles from './WeeklyActivityChart.module.css';

const plural = (count) => `${count} application${count === 1 ? '' : 's'}`;

export function WeeklyActivityChart({ weeks }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const descriptionId = useId();

  const total = weeks.reduce((sum, week) => sum + week.count, 0);
  if (total === 0) {
    return (
      <EmptyState
        compact
        title="Nothing sent in the last 12 weeks"
        description="Applications with an applied date show up here, one bar per week."
      />
    );
  }

  const ticks = niceTicks(Math.max(...weeks.map((week) => week.count)));
  const top = ticks.at(-1);
  const lastIndex = weeks.length - 1;
  const peakIndex = weeks.reduce((best, week, index) => (week.count > weeks[best].count ? index : best), 0);
  const thisWeek = weeks[lastIndex].count;
  const active = activeIndex === null ? null : weeks[activeIndex];
  let tooltipEdgeClass = '';
  if (activeIndex !== null && activeIndex < 2) tooltipEdgeClass = styles.tooltipStart;
  if (activeIndex !== null && activeIndex > lastIndex - 2) tooltipEdgeClass = styles.tooltipEnd;

  function handleKeyDown(event) {
    const moves = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const current = activeIndex ?? lastIndex;
    const next = Math.min(lastIndex, Math.max(0, current + moves[event.key]));
    setActiveIndex(Number.isFinite(next) ? next : current);
  }

  return (
    <div className={styles.chart}>
      <p className={styles.summary}>
        <strong>{total}</strong> sent in the last 12 weeks · <strong>{thisWeek}</strong> this week
      </p>

      <div className={styles.frame}>
        <div className={styles.yAxis} aria-hidden="true">
          {[...ticks].reverse().map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        <div
          className={styles.plot}
          tabIndex={0}
          role="group"
          aria-label="Applications per week chart"
          aria-describedby={descriptionId}
          onKeyDown={handleKeyDown}
          onFocus={() => setActiveIndex((index) => index ?? lastIndex)}
          onBlur={() => setActiveIndex(null)}
          onMouseLeave={() => setActiveIndex(null)}
        >
          <span id={descriptionId} className="visually-hidden">
            Use the left and right arrow keys to read each week.
          </span>
          {ticks.map((tick) => (
            <span key={tick} className={styles.gridline} style={{ bottom: `${(tick / top) * 100}%` }} aria-hidden="true" />
          ))}

          {weeks.map((week, index) => {
            const showValue = week.count > 0 && (index === lastIndex || index === peakIndex);
            return (
              <div
                key={week.weekStart}
                className={`${styles.slot} ${activeIndex === index ? styles.slotActive : ''}`}
                onMouseMove={() => setActiveIndex(index)}
                aria-hidden="true"
              >
                {week.count > 0 && (
                  <span className={styles.bar} style={{ height: `${(week.count / top) * 100}%` }}>
                    {showValue && <span className={styles.value}>{week.count}</span>}
                  </span>
                )}
              </div>
            );
          })}

          {active && (
            <div
              className={`${styles.tooltip} ${tooltipEdgeClass}`}
              style={{ left: `${((activeIndex + 0.5) / weeks.length) * 100}%` }}
              role="status"
            >
              <span className={styles.tooltipTitle}>Week of {formatWeekRange(active.weekStart)}</span>
              <span>{plural(active.count)} sent</span>
            </div>
          )}
        </div>

        <div className={styles.xAxis} aria-hidden="true">
          {weeks.map((week, index) => (
            <span key={week.weekStart} className={(lastIndex - index) % 3 === 0 ? styles.keepLabel : undefined}>
              {index === lastIndex ? 'This week' : formatShortDate(week.weekStart)}
            </span>
          ))}
        </div>
      </div>

      <table className="visually-hidden">
        <caption>Applications sent per week, last 12 weeks</caption>
        <thead>
          <tr>
            <th scope="col">Week</th>
            <th scope="col">Applications sent</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.weekStart}>
              <th scope="row">{formatWeekRange(week.weekStart)}</th>
              <td>{week.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
