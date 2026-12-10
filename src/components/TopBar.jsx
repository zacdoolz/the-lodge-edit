import React from 'react';
import { useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function TopBar() {
  const {
    searchQuery,
    setSearchQuery,
    headerSearchOpen,
    setHeaderSearchOpen,
    setDrawerOpen,
    isSignedIn,
    signInMock,
    openAccountSection,
    setActiveBottomTab
  } = useSafariDeals();

  return (
    <div className="top-header-wrap">
      <header className="header-pill" aria-label="The Lodge Edit header">
        <div className="header-left-actions">
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Open navigation menu"
            data-testid="hamburger-btn"
            onClick={() => setDrawerOpen(true)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <button
            type="button"
            className={`header-icon-btn ${headerSearchOpen ? 'active' : ''}`}
            aria-label="Toggle deal search"
            aria-expanded={headerSearchOpen}
            data-testid="header-search-btn"
            onClick={() => setHeaderSearchOpen((prev) => !prev)}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16.5 16.5 4.5 4.5" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          className="header-wordmark"
          data-testid="brand-wordmark"
          onClick={() => setActiveBottomTab('home')}
        >
          The Lodge Edit
        </button>

        <div className="header-right-actions">
          {isSignedIn ? (
            <button
              type="button"
              className="avatar-signed-btn"
              aria-label="Open account sheet"
              data-testid="avatar-button"
              onClick={() => openAccountSection(null)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6.5 17.5L12 6.5l5.5 11H6.5Z"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              className="sign-in-pill"
              data-testid="sign-in-btn"
              onClick={signInMock}
            >
              Sign in
            </button>
          )}
        </div>
      </header>

      {headerSearchOpen ? (
        <div className="header-search-dropdown">
          <label className="search-pill" aria-label="Search lodges or regions">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="#5E5E5E" strokeWidth="2.1" />
              <path d="M16.5 16.5L21 21" stroke="#5E5E5E" strokeWidth="2.1" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              placeholder="Search lodge or region"
              value={searchQuery}
              data-testid="top-search-input"
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery ? (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                ×
              </button>
            ) : null}
          </label>
        </div>
      ) : null}
    </div>
  );
}
