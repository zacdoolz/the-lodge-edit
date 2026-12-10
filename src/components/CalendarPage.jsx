import React, { useMemo, useState } from 'react';
import { formatDateRange, useSafariDeals } from '../store/SafariDealsContext.jsx';
import TopBar from './TopBar.jsx';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function CalendarPage() {
  const { enquiries, confirmedDatesMap, confirmEnquiry } = useSafariDeals();
  const [yearMonth, setYearMonth] = useState({ year: 2027, month: 0 }); // Jan 2027

  const calendarCells = useMemo(() => {
    const { year, month } = yearMonth;
    const firstDay = new Date(year, month, 1);
    // Monday = 0 .. Sunday = 6
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      const iso = `${year}-${mm}-${dd}`;
      cells.push({
        day,
        iso,
        confirmedLodge: confirmedDatesMap[iso] || null
      });
    }
    return cells;
  }, [yearMonth, confirmedDatesMap]);

  const shiftMonth = (delta) => {
    setYearMonth(({ year, month }) => {
      const next = new Date(year, month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  return (
    <div data-testid="calendar-page">
      <TopBar />

      <main className="calendar-page-body">
        <h1 className="section-heading" style={{ marginBottom: '-4px' }}>
          Your stays &amp; enquiries
        </h1>

        <section className="calendar-card" aria-label="Stay calendar">
          <div className="calendar-header">
            <h2>
              {MONTH_NAMES[yearMonth.month]} {yearMonth.year}
            </h2>
            <div className="calendar-nav-btns">
              <button
                type="button"
                className="cal-nav-btn"
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                className="cal-nav-btn"
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
              >
                ›
              </button>
            </div>
          </div>

          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>

          <div className="calendar-days-grid">
            {calendarCells.map((cell, idx) =>
              cell ? (
                <div
                  key={cell.iso}
                  className={`cal-day-cell ${cell.confirmedLodge ? 'confirmed' : ''}`}
                  data-testid={`cal-day-${cell.iso}`}
                  title={cell.confirmedLodge ? `Confirmed: ${cell.confirmedLodge}` : cell.iso}
                >
                  <span>{cell.day}</span>
                  {cell.confirmedLodge ? (
                    <span className="cal-day-tick" aria-label="Confirmed stay">
                      ✓
                    </span>
                  ) : null}
                </div>
              ) : (
                <div key={`empty-${idx}`} />
              )
            )}
          </div>
        </section>

        <section aria-label="Pending enquiries">
          <h2 className="section-heading">Pending enquiries</h2>
          <div className="enquiries-stack">
            {enquiries.map((enq) => {
              const isPending = enq.status === 'Pending';
              return (
                <article
                  key={enq.id}
                  className="enquiry-row-card"
                  data-testid={`enquiry-row-${enq.id}`}
                >
                  <div className="enquiry-row-top">
                    <div>
                      <div className="enquiry-lodge">{enq.lodgeName}</div>
                      <div className="enquiry-meta">
                        {formatDateRange(enq.checkIn, enq.checkOut)} · {enq.guests}{' '}
                        {enq.guests === 1 ? 'guest' : 'guests'}
                      </div>
                    </div>

                    <span
                      className={`status-badge ${isPending ? 'pending' : 'confirmed'}`}
                      data-testid={`enquiry-status-${enq.id}`}
                    >
                      {enq.status}
                    </span>
                  </div>

                  {isPending ? (
                    <button
                      type="button"
                      className="quick-confirm-btn"
                      data-testid={`quick-confirm-${enq.id}`}
                      onClick={() => confirmEnquiry(enq.id)}
                    >
                      Quick confirm
                    </button>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
