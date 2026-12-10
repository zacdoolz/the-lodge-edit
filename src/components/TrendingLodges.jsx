import React from 'react';
import { formatRand, useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function TrendingLodges() {
  const {
    allLodges,
    getRate,
    recordRecentlyViewed,
    scrollToSection
  } = useSafariDeals();

  const trending = allLodges.slice(0, 5);

  const handleSelectLodge = (lodge) => {
    recordRecentlyViewed(lodge.id);
    const el = document.querySelector(`[data-testid="lodge-card-${lodge.id}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      scrollToSection('deals-section');
    }
  };

  return (
    <section className="trending-section" aria-label="Trending lodges" data-testid="trending-lodges">
      <h2 className="trending-heading">Trending lodges</h2>
      <div className="trending-carousel">
        {trending.map((lodge) => {
          const { price } = getRate(lodge);
          return (
            <button
              key={lodge.id}
              type="button"
              className="trending-photo-card"
              data-testid={`trending-card-${lodge.id}`}
              onClick={() => handleSelectLodge(lodge)}
            >
              <img src={lodge.thumbnail} alt={lodge.name} className="trending-photo-img" />
              <div className="trending-photo-scrim">
                <div className="trending-photo-title">{lodge.name}</div>
                <div className="trending-photo-meta">
                  <span>{lodge.region}</span>
                  <span>{formatRand(price)} pppn</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
