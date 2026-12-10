import React from 'react';
import { useSafariDeals } from '../store/SafariDealsContext.jsx';
import LodgeDealCard from './LodgeDealCard.jsx';
import LodgesMap from './LodgesMap.jsx';

export default function DealsSection() {
  const {
    hasSearched,
    selectedCategory,
    selectedRegion,
    budgetSummaryLabel,
    residency,
    dealsViewMode,
    setDealsViewMode,
    filteredLodges,
    resetSearchFilters
  } = useSafariDeals();

  const isResultsMode = hasSearched || Boolean(selectedCategory);
  const sectionTitle = isResultsMode ? 'Results' : 'Featured deals';

  return (
    <section id="deals-section" className="deals-section" aria-label={sectionTitle}>
      <div className="deals-header">
        <div className="deals-title-group">
          <h1 data-testid="deals-section-heading">{sectionTitle}</h1>
          <span className="deals-count-pill" data-testid="deals-count">
            {filteredLodges.length}
          </span>
        </div>

        <div className="view-mode-toggle" role="tablist" aria-label="Deals view mode">
          <button
            type="button"
            role="tab"
            aria-selected={dealsViewMode === 'list'}
            className={dealsViewMode === 'list' ? 'active' : ''}
            data-testid="toggle-list"
            onClick={() => setDealsViewMode('list')}
          >
            List
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={dealsViewMode === 'map'}
            className={dealsViewMode === 'map' ? 'active' : ''}
            data-testid="toggle-map"
            onClick={() => setDealsViewMode('map')}
          >
            Map
          </button>
        </div>
      </div>

      {isResultsMode ? (
        <div className="active-filter-banner" data-testid="results-filter-banner">
          <span>
            {[
              residency,
              selectedRegion !== 'All regions' ? selectedRegion : null,
              budgetSummaryLabel,
              selectedCategory
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          <button
            type="button"
            className="reset-filter-btn"
            onClick={resetSearchFilters}
          >
            Clear
          </button>
        </div>
      ) : null}

      {dealsViewMode === 'map' ? (
        <LodgesMap lodges={filteredLodges} />
      ) : filteredLodges.length === 0 ? (
        <div className="empty-deals-card">
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#111111' }}>
            No lodges match these filters
          </div>
          <p style={{ fontSize: '13.5px', color: '#6E6E73', margin: '6px 0 14px' }}>
            Try widening your region, budget, or category selection.
          </p>
          <button
            type="button"
            className="reset-filter-btn"
            style={{ padding: '8px 16px', fontSize: '13px' }}
            onClick={resetSearchFilters}
          >
            Show all deals
          </button>
        </div>
      ) : (
        <div className="deals-list" data-testid="deals-list">
          {filteredLodges.map((lodge) => (
            <LodgeDealCard key={lodge.id} lodge={lodge} />
          ))}
        </div>
      )}
    </section>
  );
}
