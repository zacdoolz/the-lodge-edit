import React from 'react';
import { DEAL_TABS, useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function DealTabs() {
  const { activeDealTab, setActiveDealTab } = useSafariDeals();

  return (
    <nav className="category-row" aria-label="Deal categories">
      {DEAL_TABS.map((tab) => {
        const isActive = activeDealTab === tab.label;
        return (
          <button
            key={tab.label}
            type="button"
            className={`category-circle-item ${isActive ? 'active' : ''}`}
            aria-pressed={isActive}
            data-testid={`deal-tab-${tab.label}`}
            onClick={() => setActiveDealTab(tab.label)}
          >
            <img
              src={tab.image}
              alt=""
              className="category-circle-thumb"
              aria-hidden="true"
            />
            <span className="category-circle-label">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
