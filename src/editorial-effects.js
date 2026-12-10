import { mountHeroWater } from './hero-water.js';

const textSelector = 'h1, h2, h3, p, blockquote, figcaption';

export function mountEditorialEffects(page) {
  const cleanups = new Map();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [...page.querySelectorAll(textSelector)].filter((element) =>
    element.textContent.trim() &&
    !element.closest('.visually-hidden, .pain-intro-screen, .chaos-intro-screen, .mck-marquee, .chapter-scroll-title') &&
    !element.parentElement.closest(textSelector)
  );
  targets.push(...page.querySelectorAll('[data-hero-zoom]'));
  const played = new WeakSet();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || motion.matches) continue;
      if (target.hasAttribute('data-hero-zoom')) target.classList.add('is-zooming');
      else if (target.hasAttribute('data-line-reveal')) revealLines(target);
      else target.classList.add('text-reveal');
      played.add(target);
      observer.unobserve(target);
    }
  }, { rootMargin: '160px 0px 160px 0px', threshold: 0.01 }) : null;

  function revealLines(block) {
    const original = [...block.childNodes];
    const words = block.textContent.trim().split(/\s+/).map((text) => {
      const word = document.createElement('span');
      word.className = 'line-reveal-word';
      const inner = document.createElement('span');
      inner.textContent = text;
      word.append(inner);
      return word;
    });

    block.replaceChildren(...words.flatMap((word, index) => index ? [' ', word] : [word]));
    let line = -1;
    let previousTop;
    for (const word of words) {
      if (word.offsetTop !== previousTop) {
        line++;
        previousTop = word.offsetTop;
      }
      word.style.setProperty('--line-delay', `${Math.min(line * 125, 625)}ms`);
    }

    function restore() {
      block.replaceChildren(...original);
      block.removeEventListener('animationend', finish);
      cleanups.delete(block);
    }
    function finish(event) {
      if (event.target === words.at(-1).firstChild) restore();
    }
    block.addEventListener('animationend', finish);
    cleanups.set(block, restore);
  }

  if (!motion.matches) for (const block of targets) observer?.observe(block);
  const unmountWater = [...page.querySelectorAll('.hero')].map((hero) => mountHeroWater(hero, motion));
  const marqueeObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('is-in-view', isIntersecting);
      if (isIntersecting) target.classList.add('has-entered');
    }
  });
  for (const marquee of page.querySelectorAll('.mck-marquee')) marqueeObserver.observe(marquee);

  function syncMotion() {
    if (motion.matches) {
      for (const cleanup of cleanups.values()) cleanup();
    } else {
      for (const block of targets) {
        if (!played.has(block)) {
          observer?.unobserve(block);
          observer?.observe(block);
        }
      }
    }
  }

  motion.addEventListener('change', syncMotion);
  return () => {
    observer?.disconnect();
    marqueeObserver.disconnect();
    motion.removeEventListener('change', syncMotion);
    for (const cleanup of unmountWater) cleanup();
    for (const cleanup of cleanups.values()) cleanup();
    for (const target of targets) target.classList.remove('text-reveal', 'is-zooming');
  };
}
