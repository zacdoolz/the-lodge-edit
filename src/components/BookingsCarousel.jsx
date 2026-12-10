import React from 'react';
import { formatRand, useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function BookingsCarousel() {
  const { enquiries, setActiveBottomTab } = useSafariDeals();

  const primaryBooking =
    enquiries.find((e) => e.status === 'Pending') || enquiries[0];
  const secondaryBooking = enquiries[1] || enquiries[0];
  const isConfirmed = primaryBooking?.status === 'Confirmed';
  const progressPercent = isConfirmed ? 100 : 22;
  const statusLabel = isConfirmed
    ? 'Confirmed · Ready for check-in'
    : 'Waiting for confirmation';

  return (
    <section
      id="bookings-section"
      className="bookings-carousel"
      aria-label="Your bookings"
    >
      <div className="booking-map-card" data-testid="bookings-primary-card">
        <svg
          className="booking-map-svg"
          viewBox="0 0 340 168"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect width="340" height="168" fill="#EBF5FA" />
          <path
            d="M120 0 C150 42, 190 64, 245 70 C285 74, 312 52, 340 42 L340 168 L272 168 C258 122, 222 100, 190 88 C142 66, 98 28, 56 0 Z"
            fill="#BCE6FD"
          />
          <path
            d="M288 70 C310 62, 326 60, 340 58 L340 168 L248 168 C260 120, 272 88, 288 70 Z"
            fill="#62C6FA"
            fillOpacity="0.62"
          />
          <path
            d="M0 20 Q75 24 120 56 Q110 120 62 168 L0 168 Z"
            fill="#D7EFFB"
            fillOpacity="0.6"
          />
          <rect x="14" y="30" width="42" height="28" rx="8" fill="#C8EDB8" fillOpacity="0.72" />
          <rect x="84" y="130" width="60" height="36" rx="10" fill="#C8EDB8" fillOpacity="0.75" />
          <path
            d="M28 0 L74 168 M88 0 L130 92 M0 52 L176 74 M156 26 L252 10"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeOpacity="0.9"
            fill="none"
          />
        </svg>

        <span className="booking-map-city" aria-hidden="true">
          Kruger Gate
        </span>

        <div className="booking-card-header">
          <h2>Your bookings</h2>
          <button
            type="button"
            className="chevron-circle-btn"
            aria-label="Open calendar and bookings"
            onClick={() => setActiveBottomTab('calendar')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 6l6 6-6 6" stroke="#111111" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="booking-frosted-inner">
          <div className="booking-inner-top">
            <div className="booking-inner-text">
              <div className="booking-lodge-label">
                {primaryBooking ? primaryBooking.lodgeName : 'Marula Ridge Lodge'}
              </div>
              <div className="booking-status-label" data-testid="booking-card-status">
                {statusLabel}
              </div>
            </div>

            <div className="booking-thumbs">
              <img
                src={primaryBooking?.thumbnail || '/images/lodge_kruger.jpg'}
                alt={primaryBooking?.lodgeName || 'Safari lodge'}
                className="booking-thumb-img"
              />
              <div className="booking-thumb-box" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 7.5L12 3l8 4.5v9L12 21l-8-4.5v-9Z"
                    stroke="#111111"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path d="M4 7.5L12 12l8-4.5M12 12v9" stroke="#111111" strokeWidth="1.8" />
                </svg>
              </div>
            </div>
          </div>

          <div className="booking-progress-row">
            <svg className="booking-parcel-icon" viewBox="0 0 18 18" aria-hidden="true">
              <rect width="18" height="18" rx="3" fill="#9E312B" />
              <rect x="2" y="4" width="4" height="10" fill="#FFFFFF" fillOpacity="0.9" />
              <rect x="12" y="4" width="4" height="10" fill="#FFFFFF" fillOpacity="0.9" />
            </svg>
            <div
              className="booking-progress-track"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin="0"
              aria-valuemax="100"
              data-testid="booking-progress-bar"
            >
              <div
                className="booking-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Second peeking booking card */}
      <div
        className="booking-peek-card"
        data-testid="bookings-peek-card"
        onClick={() => setActiveBottomTab('calendar')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setActiveBottomTab('calendar');
        }}
      >
        <div className="peek-avatars">
          <span className="peek-avatar-badge">LE</span>
          <span className="peek-count-badge">{enquiries.length}</span>
        </div>

        <div>
          <div className="peek-meta-title">
            {secondaryBooking?.lodgeName || 'Kalahari Drift Camp'}
          </div>
          <div className="peek-meta-sub">
            Subtotal: {formatRand(secondaryBooking?.subtotalSa || 2850)}
          </div>
        </div>

        <div className="peek-pill-bar">
          {secondaryBooking?.status === 'Confirmed' ? 'Confirmed stay' : 'Awaiting lodge reply'}
        </div>
      </div>
    </section>
  );
}
