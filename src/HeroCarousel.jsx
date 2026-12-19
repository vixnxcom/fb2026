import { useCallback, useEffect, useRef, useState } from 'react';
import { hero1, hero2 } from './assets/index.js';

const slides = [
  { image: hero1, alt: '4-in-1 flash drive with compatible devices and connectors' },
  { image: hero2, alt: '4-in-1 flash drive in its retail packaging' },
];

export default function HeroCarousel() {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const [touching, setTouching] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  const goTo = useCallback((index) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (index + slides.length) % slides.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: reducedMotion ? 'instant' : 'smooth' });
  }, [reducedMotion]);

  useEffect(() => {
    if (touching || reducedMotion) return;
    const timer = window.setTimeout(() => goTo(active + 1), 4000);
    return () => window.clearTimeout(timer);
  }, [active, touching, reducedMotion, goTo]);

  function handleScroll() {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    setActive(Math.max(0, Math.min(slides.length - 1, index)));
  }

  function handleKeyDown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    goTo(active + (event.key === 'ArrowRight' ? 1 : -1));
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Product images"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e80082]"
    >
      <div
        ref={trackRef}
        className="hero-carousel-track"
        onScroll={handleScroll}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
      >
        {slides.map((slide, index) => (
          <div key={slide.image} role="group" aria-roledescription="slide" aria-label={` ${index + 1} of ${slides.length}`} className="hero-carousel-slide">
            <img src={slide.image} alt={slide.alt} draggable={false} className="block aspect-square w-full rounded-2xl bg-white object-contain" />
          </div>
        ))}
      </div>
    </div>
  );
}