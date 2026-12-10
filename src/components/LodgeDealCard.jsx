import React from 'react';
import { formatRand, useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function LodgeDealCard({ lodge }) {
  const {
    getRate,
    createEnquiry,
    savedIds,
    followingIds,
    toggleSaved,
    toggleFollowing
  } = useSafariDeals();

  const { price, original, saIdRequired } = getRate(lodge);
  const isSaved = savedIds.includes(lodge.id);
  const isFollowing = followingIds.includes(lodge.id);

  const waMessage = encodeURIComponent(
    `Hi ${lodge.name}, I saw your ${formatRand(price)} pppn offer on The Lodge Edit (${lodge.stayWindow}). Could you confirm availability?`
  );
  const waHref = `https://wa.me/${lodge.whatsappNumber}?text=${waMessage}`;

  return (
    <article
      className="lodge-deal-card"
      style={{ backgroundColor: lodge.cardColor }}
      data-testid={`lodge-card-${lodge.id}`}
    >
      <div className="lodge-card-top">
        <h3 className="lodge-name">{lodge.name}</h3>
        <div className="lodge-card-actions-mini">
          <button
            type="button"
            className={`mini-icon-circle ${isFollowing ? 'active' : ''}`}
            aria-label={isFollowing ? `Unfollow ${lodge.name}` : `Follow ${lodge.name}`}
            onClick={() => toggleFollowing(lodge.id)}
            title={isFollowing ? 'Following lodge' : 'Follow lodge'}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill={isFollowing ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.1">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            className={`mini-icon-circle ${isSaved ? 'active' : ''}`}
            aria-label={isSaved ? `Unsave ${lodge.name}` : `Save ${lodge.name}`}
            onClick={() => toggleSaved(lodge.id)}
            title={isSaved ? 'Saved' : 'Save lodge'}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M12 20.4l-1.45-1.32C5.4 14.36 2 11.28 2 7.5 2 4.42 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.42 22 7.5c0 3.78-3.4 6.86-8.55 11.58L12 20.4Z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="lodge-region">{lodge.region}</div>

      <div className="lodge-urgency">{lodge.urgency}</div>

      <div className="lodge-price-row">
        <span className="lodge-price-main" data-testid={`lodge-price-${lodge.id}`}>
          {formatRand(price)}
        </span>
        <span className="lodge-price-unit">pppn</span>
      </div>

      <div className="lodge-original-row">
        <span className="lodge-price-struck">{formatRand(original)}</span>
        <span className="lodge-discount-badge">{lodge.discountPercent}% off</span>
      </div>

      <div className="lodge-meta-stack">
        <div className="lodge-meta-line">{lodge.stayWindow}</div>
        <div className="lodge-meta-line">Min {lodge.minNights} nights</div>
        <div className="lodge-meta-line">Book within {lodge.bookWithinDays} days</div>
        {saIdRequired ? (
          <div className="lodge-meta-line" data-testid={`sa-id-req-${lodge.id}`}>
            SA ID required
          </div>
        ) : null}
        <div className="lodge-meta-muted">{lodge.updatedText}</div>
      </div>

      <div className="lodge-cta-row">
        <button
          type="button"
          className="btn-check-avail"
          data-testid={`check-avail-${lodge.id}`}
          onClick={() => createEnquiry(lodge)}
        >
          Check availability
        </button>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp"
          data-testid={`whatsapp-${lodge.id}`}
        >
          WhatsApp
        </a>
      </div>
    </article>
  );
}
