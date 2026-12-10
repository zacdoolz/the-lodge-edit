import React from 'react';
import { useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function AccountSheet() {
  const {
    accountSheetOpen,
    setAccountSheetOpen,
    accountSubScreen,
    setAccountSubScreen,
    allLodges,
    savedIds,
    followingIds,
    recentlyViewedIds,
    accountData
  } = useSafariDeals();

  if (!accountSheetOpen) return null;

  const closeSheet = () => {
    setAccountSubScreen(null);
    setAccountSheetOpen(false);
  };

  const rows = [
    { key: 'saved', label: 'Saved', count: `${savedIds.length}` },
    { key: 'following', label: 'Lodges following', count: `${followingIds.length}` },
    { key: 'recent', label: 'Recently viewed', count: `${recentlyViewedIds.length}` },
    { key: 'previous', label: 'Previous stays', count: `${accountData.previousStays.length}` },
    { key: 'payments', label: 'Payment methods', count: `${accountData.paymentMethods.length}` }
  ];

  const renderLodgeList = (items, emptyText) => {
    if (items.length === 0) {
      return (
        <div className="sheet-list-card" style={{ padding: '20px', textAlign: 'center', color: '#6E6E73' }}>
          {emptyText}
        </div>
      );
    }
    return (
      <div className="sheet-list-card">
        {items.map((lodge) => (
          <div key={lodge.id} className="sheet-list-row">
            <div>
              <div>{lodge.name}</div>
              <div style={{ fontSize: '12.5px', color: '#6E6E73', fontWeight: 400 }}>
                {lodge.region}
              </div>
            </div>
            <span className="sheet-row-right">{lodge.stayWindow}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderSubScreen = () => {
    if (accountSubScreen === 'saved') {
      const items = allLodges.filter((l) => savedIds.includes(l.id));
      return renderLodgeList(items, 'No saved lodges yet.');
    }
    if (accountSubScreen === 'following') {
      const items = allLodges.filter((l) => followingIds.includes(l.id));
      return renderLodgeList(items, 'Not following any lodges yet.');
    }
    if (accountSubScreen === 'recent') {
      const items = recentlyViewedIds
        .map((id) => allLodges.find((l) => l.id === id))
        .filter(Boolean);
      return renderLodgeList(items, 'No recently viewed lodges.');
    }
    if (accountSubScreen === 'previous') {
      return (
        <div className="sheet-list-card">
          {accountData.previousStays.map((stay) => (
            <div key={stay.id} className="sheet-list-row">
              <div>
                <div>{stay.lodgeName}</div>
                <div style={{ fontSize: '12.5px', color: '#6E6E73', fontWeight: 400 }}>
                  {stay.region} · {stay.dates}
                </div>
              </div>
              <span className="sheet-row-right">{stay.guests} guests</span>
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="sheet-list-card">
        {accountData.paymentMethods.map((pm) => (
          <div key={pm.id} className="sheet-list-row">
            <div>
              <div>{pm.label}</div>
              <div style={{ fontSize: '12.5px', color: '#6E6E73', fontWeight: 400 }}>
                Ending {pm.last4}
              </div>
            </div>
            <span className="sheet-row-right">{pm.expiry}</span>
          </div>
        ))}
      </div>
    );
  };

  const activeRow = rows.find((r) => r.key === accountSubScreen);

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Account sheet"
      data-testid="account-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSheet();
      }}
    >
      <div className="sheet-panel">
        <div className="sheet-grabber" />

        <div className="sheet-header">
          {accountSubScreen ? (
            <button
              type="button"
              className="sheet-close-btn"
              onClick={() => setAccountSubScreen(null)}
            >
              ‹ Back
            </button>
          ) : (
            <h2>Account</h2>
          )}

          {accountSubScreen && activeRow ? (
            <h2 style={{ fontSize: '16px' }}>{activeRow.label}</h2>
          ) : null}

          <button
            type="button"
            className="sheet-close-btn"
            data-testid="account-sheet-close"
            onClick={closeSheet}
          >
            Done
          </button>
        </div>

        {accountSubScreen ? (
          renderSubScreen()
        ) : (
          <div className="sheet-list-card">
            {rows.map((row) => (
              <button
                key={row.key}
                type="button"
                className="sheet-list-row"
                data-testid={`account-row-${row.key}`}
                onClick={() => setAccountSubScreen(row.key)}
              >
                <span>{row.label}</span>
                <span className="sheet-row-right">
                  <span>{row.count}</span>
                  <span>›</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
