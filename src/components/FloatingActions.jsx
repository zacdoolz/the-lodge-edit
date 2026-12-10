import React from 'react';
import { useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function FloatingActions() {
  const { pendingEnquiriesCount, setActiveBottomTab } = useSafariDeals();

  const waHref =
    'https://wa.me/27820001000?text=' +
    encodeURIComponent('Hi The Lodge Edit, I would like to enquire about an upcoming safari stay.');

  return (
    <div className="floating-actions-layer" aria-label="Quick actions">
      <div className="floating-actions-inner">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-whatsapp-pill"
          data-testid="floating-whatsapp"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.5-5.3A8.5 8.5 0 1 1 21 11.5Z" />
          </svg>
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          className="floating-enquiries-circle"
          aria-label={`Open calendar enquiries (${pendingEnquiriesCount} pending)`}
          data-testid="floating-enquiries"
          onClick={() => {
            setActiveBottomTab('calendar');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
            <path d="M8 2.5v4M16 2.5v4M3 9.5h18" />
          </svg>
          <span className="floating-badge-count" data-testid="pending-count-value">
            {pendingEnquiriesCount}
          </span>
        </button>
      </div>
    </div>
  );
}
