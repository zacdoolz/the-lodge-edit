import React from 'react';
import { useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function NavDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    activeBottomTab,
    setActiveBottomTab,
    pendingEnquiriesCount,
    openAccountSection,
    scrollToSection,
    savedIds,
    followingIds,
    recentlyViewedIds,
    accountData
  } = useSafariDeals();

  if (!drawerOpen) return null;

  const navigatePage = (tab) => {
    setActiveBottomTab(tab);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateBookings = () => {
    setActiveBottomTab('home');
    setDrawerOpen(false);
    scrollToSection('bookings-section');
  };

  const accountItems = [
    { key: 'saved', label: 'Saved', count: savedIds.length },
    { key: 'following', label: 'Lodges following', count: followingIds.length },
    { key: 'recent', label: 'Recently viewed', count: recentlyViewedIds.length },
    { key: 'previous', label: 'Previous stays', count: accountData.previousStays.length },
    { key: 'payments', label: 'Payment methods', count: accountData.paymentMethods.length }
  ];

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      data-testid="nav-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDrawerOpen(false);
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <span className="drawer-brand">The Lodge Edit</span>
          <button
            type="button"
            className="drawer-close-btn"
            aria-label="Close menu"
            data-testid="drawer-close-btn"
            onClick={() => setDrawerOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="drawer-nav-group" aria-label="Primary pages">
          <button
            type="button"
            className={`drawer-nav-row ${activeBottomTab === 'home' ? 'active' : ''}`}
            data-testid="drawer-nav-home"
            onClick={() => navigatePage('home')}
          >
            <span>Home</span>
          </button>

          <button
            type="button"
            className={`drawer-nav-row ${activeBottomTab === 'search' ? 'active' : ''}`}
            data-testid="drawer-nav-search"
            onClick={() => navigatePage('search')}
          >
            <span>Search</span>
          </button>

          <button
            type="button"
            className={`drawer-nav-row ${activeBottomTab === 'calendar' ? 'active' : ''}`}
            data-testid="drawer-nav-calendar"
            onClick={() => navigatePage('calendar')}
          >
            <span>Calendar</span>
            {pendingEnquiriesCount > 0 ? (
              <span className="drawer-pending-badge">{pendingEnquiriesCount}</span>
            ) : null}
          </button>

          <button
            type="button"
            className="drawer-nav-row"
            data-testid="drawer-nav-bookings"
            onClick={navigateBookings}
          >
            <span>Your bookings</span>
          </button>
        </nav>

        <div className="drawer-section-label">Account</div>
        <div className="drawer-nav-group">
          {accountItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className="drawer-nav-row"
              data-testid={`drawer-account-${item.key}`}
              onClick={() => openAccountSection(item.key)}
            >
              <span>{item.label}</span>
              <span className="drawer-row-count">{item.count}</span>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
