import React, { useState } from 'react';
import {
  BUDGET_CHIPS,
  formatSpacedInt,
  REGIONS,
  stripDigits,
  useSafariDeals
} from '../store/SafariDealsContext.jsx';

export default function PlanTripFolder() {
  const {
    tripExpanded,
    setTripExpanded,
    residency,
    setResidency,
    selectedRegion,
    setSelectedRegion,
    guests,
    setGuests,
    checkIn,
    updateCheckIn,
    checkOut,
    updateCheckOut,
    budgetMinRaw,
    setBudgetMinRaw,
    budgetMaxRaw,
    setBudgetMaxRaw,
    isBudgetValid,
    budgetSummaryLabel,
    runTripSearch
  } = useSafariDeals();

  const [regionOpen, setRegionOpen] = useState(false);

  const summaryParts = [
    residency,
    selectedRegion,
    `${guests} ${guests === 1 ? 'guest' : 'guests'}`
  ];
  if (isBudgetValid && budgetSummaryLabel) {
    summaryParts.push(budgetSummaryLabel);
  }
  const summary = summaryParts.join(' · ');

  return (
    <section className="trip-folder-wrap" aria-label="Plan your trip">
      <div className="trip-folder-card" data-testid="plan-trip-card">
        <button
          type="button"
          className="trip-folder-trigger"
          aria-expanded={tripExpanded}
          data-testid="plan-trip-toggle"
          onClick={() => setTripExpanded((prev) => !prev)}
        >
          <div className="trip-folder-left">
            <div className="trip-folder-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 7a2 2 0 0 1 2-2h4.6l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="trip-folder-title">Plan your trip</div>
              <div className="trip-folder-summary" data-testid="plan-trip-summary">
                {summary}
              </div>
            </div>
          </div>

          <span className={`trip-folder-chevron ${tripExpanded ? 'open' : ''}`} aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M6 9l6 6 6-6" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>

        {tripExpanded ? (
          <div className="trip-folder-body" data-testid="plan-trip-expanded">
            <div>
              <span className="trip-field-label">Residency</span>
              <div className="segmented-control" role="group" aria-label="Residency toggle">
                {['SA resident', 'International'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={residency === opt ? 'active' : ''}
                    data-testid={`residency-${opt === 'SA resident' ? 'sa' : 'intl'}`}
                    onClick={() => setResidency(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <p className="residency-note" data-testid="residency-note">
                {residency === 'SA resident'
                  ? 'Showing South African rates. You may need to show an SA ID at check-in.'
                  : 'Showing international visitor rates.'}
              </p>
            </div>

            {/* Collapsible Region or park row */}
            <div className="region-accordion">
              <button
                type="button"
                className="region-accordion-trigger"
                aria-expanded={regionOpen}
                data-testid="region-collapse-trigger"
                onClick={() => setRegionOpen((prev) => !prev)}
              >
                <span className="region-accordion-text">
                  Region or park · <strong>{selectedRegion}</strong>
                </span>
                <span className={`region-caret ${regionOpen ? 'open' : ''}`} aria-hidden="true">
                  ▾
                </span>
              </button>

              <div className={`region-collapse-panel ${regionOpen ? 'open' : ''}`}>
                <div className="region-collapse-inner">
                  <div className="region-chips" data-testid="region-options-list">
                    {REGIONS.map((region) => (
                      <button
                        key={region}
                        type="button"
                        className={`chip-btn ${selectedRegion === region ? 'active' : ''}`}
                        data-testid={`region-chip-${region}`}
                        onClick={() => {
                          setSelectedRegion(region);
                          setRegionOpen(false);
                        }}
                      >
                        {region}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <span className="trip-field-label">Guests</span>
              <div className="guests-row">
                <span style={{ fontSize: '14px', fontWeight: 550 }}>Adults &amp; children</span>
                <div className="guests-stepper">
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label="Decrease guests"
                    data-testid="guests-minus"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  >
                    −
                  </button>
                  <span className="stepper-value" data-testid="guests-count">
                    {guests}
                  </span>
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label="Increase guests"
                    data-testid="guests-plus"
                    onClick={() => setGuests((g) => Math.min(10, g + 1))}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Safari-safe Check-in & Check-out grid */}
            <div className="dates-grid" data-testid="dates-grid">
              <div className="field-col">
                <label className="trip-field-label" htmlFor="trip-checkin">
                  Check-in
                </label>
                <input
                  id="trip-checkin"
                  type="date"
                  className="trip-input date-input"
                  value={checkIn}
                  data-testid="checkin-input"
                  onChange={(e) => updateCheckIn(e.target.value)}
                />
              </div>

              <div className="field-col">
                <label className="trip-field-label" htmlFor="trip-checkout">
                  Check-out
                </label>
                <input
                  id="trip-checkout"
                  type="date"
                  className="trip-input date-input"
                  min={checkIn}
                  value={checkOut}
                  data-testid="checkout-input"
                  onChange={(e) => updateCheckOut(e.target.value)}
                />
              </div>
            </div>

            {/* Budget per person per night numeric Min/Max + quick chips */}
            <div>
              <span className="trip-field-label">Budget per person per night</span>
              <div className="budget-grid" data-testid="budget-grid">
                <div className="field-col">
                  <label className="trip-sub-label" htmlFor="budget-min-input">
                    Min (R)
                  </label>
                  <input
                    id="budget-min-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="No min"
                    className={`trip-input ${!isBudgetValid ? 'invalid' : ''}`}
                    value={formatSpacedInt(budgetMinRaw)}
                    data-testid="budget-min-input"
                    onChange={(e) => setBudgetMinRaw(stripDigits(e.target.value))}
                  />
                </div>

                <div className="field-col">
                  <label className="trip-sub-label" htmlFor="budget-max-input">
                    Max (R)
                  </label>
                  <input
                    id="budget-max-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="No limit"
                    className={`trip-input ${!isBudgetValid ? 'invalid' : ''}`}
                    value={formatSpacedInt(budgetMaxRaw)}
                    data-testid="budget-max-input"
                    onChange={(e) => setBudgetMaxRaw(stripDigits(e.target.value))}
                  />
                </div>
              </div>

              {!isBudgetValid ? (
                <div className="budget-error-msg" role="alert" data-testid="budget-error">
                  Minimum budget cannot exceed maximum budget.
                </div>
              ) : null}

              <div className="region-chips" style={{ marginTop: '8px' }}>
                {BUDGET_CHIPS.map((chip) => {
                  const isActive =
                    budgetMinRaw === chip.min && budgetMaxRaw === chip.max;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      className={`chip-btn ${isActive ? 'active' : ''}`}
                      data-testid={`budget-chip-${chip.label}`}
                      onClick={() => {
                        setBudgetMinRaw(chip.min);
                        setBudgetMaxRaw(chip.max);
                      }}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className="trip-search-btn"
              disabled={!isBudgetValid}
              data-testid="trip-search-btn"
              onClick={runTripSearch}
            >
              Search
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
