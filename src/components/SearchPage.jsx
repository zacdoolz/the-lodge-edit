import React from 'react';
import { CATEGORIES, useSafariDeals } from '../store/SafariDealsContext.jsx';
import TopBar from './TopBar.jsx';

function CategoryGlyph({ category }) {
  switch (category) {
    case 'Big Five':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7" cy="8" r="2" />
          <circle cx="12" cy="5.5" r="2" />
          <circle cx="17" cy="8" r="2" />
          <path d="M8.5 14.5c0-2.1 1.6-3.5 3.5-3.5s3.5 1.4 3.5 3.5c0 1.8-.9 3.5-3.5 3.5s-3.5-1.7-3.5-3.5Z" />
        </svg>
      );
    case 'Family friendly':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 19h17L12 5 3.5 19Z" />
          <path d="M9.5 19 12 13l2.5 6" />
        </svg>
      );
    case 'Romantic':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 3 2.2 5.4L20 10l-4.6 3.7L16.8 20 12 16.8 7.2 20l1.4-6.3L4 10l5.8-1.6L12 3Z" />
        </svg>
      );
    case 'Last minute':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.5 2M9.5 3h5" />
        </svg>
      );
    case 'Budget':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 11.5 12.5 3.5H5v7.5l8 8 7.5-7.5Z" />
          <circle cx="9" cy="7.5" r="1.2" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 4h12l3 5-9 11L3 9l3-5Z" />
          <path d="M3 9h18" />
        </svg>
      );
  }
}

export default function SearchPage() {
  const { allLodges, stories, selectCategoryFromSearch } = useSafariDeals();

  const countForCategory = (cat) =>
    allLodges.filter((l) => l.categories.includes(cat)).length;

  return (
    <div data-testid="search-editorial-page">
      <TopBar />

      <main className="search-page-body">
        {/* Featured story hero card */}
        <button
          type="button"
          className="hero-story-card"
          data-testid="hero-story-card"
          onClick={() => selectCategoryFromSearch(stories.hero.category)}
        >
          <img src={stories.hero.image} alt={stories.hero.title} />
          <div className="hero-story-scrim">
            <span className="hero-kicker">{stories.hero.kicker}</span>
            <h1 style={{ fontSize: '21px', fontWeight: 750, margin: 0, lineHeight: 1.2 }}>
              {stories.hero.title}
            </h1>
            <p>{stories.hero.subtitle}</p>
          </div>
        </button>

        {/* Editorial story cards */}
        <section aria-label="Safari dispatches">
          <div className="stories-stack">
            {stories.cards.map((story) => (
              <button
                key={story.id}
                type="button"
                className="story-card"
                onClick={() => selectCategoryFromSearch(story.category)}
              >
                <img src={story.image} alt={story.title} />
                <div>
                  <div className="story-card-title">{story.title}</div>
                  <div className="story-card-sub">{story.subtitle}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Browse by category grid */}
        <section aria-label="Browse by category">
          <h2 className="section-heading">Browse by category</h2>
          <div className="category-grid">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className="category-tile"
                data-testid={`category-tile-${category}`}
                onClick={() => selectCategoryFromSearch(category)}
              >
                <span className="category-tile-icon" aria-hidden="true">
                  <CategoryGlyph category={category} />
                </span>
                <span className="category-tile-name">{category}</span>
                <span className="category-tile-count">
                  {countForCategory(category)} lodges
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
