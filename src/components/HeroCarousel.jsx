import React, { useEffect, useRef } from 'react';
import { HERO_CARDS, useSafariDeals } from '../store/SafariDealsContext.jsx';

export default function HeroCarousel() {
  const { applyHeroFilter } = useSafariDeals();
  const trackRef = useRef(null);

  // Center middle card (index 1: "Last-minute bushveld") on initial mount so side cards peek symmetrically
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const centerCard = track.children[1];
    if (centerCard) {
      const targetLeft =
        centerCard.offsetLeft - (track.clientWidth - centerCard.clientWidth) / 2;
      track.scrollLeft = Math.max(0, targetLeft);
    }
  }, []);

  return (
    <section className="hero-carousel-section" aria-label="Featured collections">
      <div
        ref={trackRef}
        className="hero-carousel-track"
        data-testid="hero-carousel"
      >
        {HERO_CARDS.map((card, index) => (
          <article
            key={card.id}
            className="hero-carousel-card"
            data-testid={`hero-card-${index}`}
          >
            <img src={card.image} alt={card.headline} className="hero-carousel-img" />
            <div className="hero-carousel-overlay">
              <h2 className="hero-carousel-headline">{card.headline}</h2>
              <p className="hero-carousel-subtext">{card.subtext}</p>
              <button
                type="button"
                className="hero-carousel-cta"
                data-testid={`hero-cta-${index}`}
                onClick={() => applyHeroFilter(card.filter)}
              >
                {card.cta}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
