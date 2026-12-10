import { useEffect } from 'react';
import { mountEditorialEffects } from './editorial-effects.js';
import { chapterProgress, freedomLight } from './chapter-scroll.js';
import './motion.css';
import './editorial-effects.css';

export function useEditorialMotion(pageRef) {
    useEffect(() => {
        const page = pageRef.current;
        const unmountEditorialEffects = mountEditorialEffects(page);
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const backgrounds = [...page.querySelectorAll('[data-parallax]')];
        const chapters = [...page.querySelectorAll('[data-chapter-scroll]')];
        const freedom = page.querySelector('#chapter-03 [data-chapter-scroll]');
        const painMosaic = page.querySelector('.pain-mosaic-spread');
        const chapterLayers = chapters.map(chapter => ({ chapter, stage: chapter.querySelector('.chapter-scroll-stage'), media: chapter.querySelector('.chapter-scroll-media') }));
        for (const chapter of chapters) chapter.classList.add('is-scroll-enhanced');
        let frame = 0;

        const revealObserver = 'IntersectionObserver' in window
            ? new IntersectionObserver((entries, observer) => {
                for (const { isIntersecting, target } of entries) {
                    if (!isIntersecting || reducedMotion.matches) continue;
                    target.classList.add('editorial-reveal');
                    observer.unobserve(target);
                }
            }, { rootMargin: '0px 0px -5% 0px' })
            : null;

        for (const target of page.querySelectorAll('[data-reveal="image"]')) {
            revealObserver?.observe(target);
        }

        function update() {
            frame = 0;
            const scroller = document.scrollingElement;
            const distance = scroller.scrollHeight - scroller.clientHeight;
            const progress = distance > 0 ? scroller.scrollTop / distance : 0;
            const chapterBounds = chapterLayers.map(layer => ({ ...layer, bounds: layer.chapter.getBoundingClientRect(), viewport: layer.stage.clientHeight }));
            const backgroundBounds = backgrounds.map(layer => ({ layer, bounds: layer.parentElement.getBoundingClientRect() }));
            page.style.setProperty('--reading-progress', Math.min(1, Math.max(0, progress)));

            for (const { chapter, media, bounds: { top, bottom, height }, viewport } of chapterBounds) {
                const active = !reducedMotion.matches && bottom > 0 && top < innerHeight;
                chapter.classList.toggle('is-scroll-active', active);
                // Keep clipped controls out of the tab order until the cover opens.
                const amount = reducedMotion.matches ? 1 : chapterProgress(top, height, viewport);
                if (chapter === freedom) {
                    const smooth = (v, edge0, edge1) => {
                        const t = Math.max(0, Math.min(1, (v - edge0) / (edge1 - edge0)));
                        return t * t * (3 - 2 * t);
                    };
                    chapter.style.setProperty('--freedom-light', freedomLight(amount));
                    chapter.style.setProperty('--freedom-nature-opacity', reducedMotion.matches ? 1 : smooth(amount, 0.22, 0.78));
                    chapter.style.setProperty('--freedom-house-opacity', reducedMotion.matches ? 1 : smooth(amount, 0.08, 0.40));
                    chapter.style.setProperty('--freedom-house-progress', reducedMotion.matches ? 1 : smooth(amount, 0.14, 0.96));
                    page.dataset.mood = (reducedMotion.matches ? top < innerHeight * .4 : amount >= .65) ? 'light' : 'dark';
                }
                media.inert = amount < .98 && !reducedMotion.matches;
                if (!active && !reducedMotion.matches) continue;
                chapter.style.setProperty('--chapter-progress', amount);
                chapter.style.setProperty('--chapter-title-opacity', Math.max(0, 1 - amount / (chapter === freedom ? .2 : .5)));
            }

            if (painMosaic) {
                if (reducedMotion.matches) {
                    painMosaic.style.setProperty('--pain-crimson', 1);
                } else {
                    const rect = painMosaic.getBoundingClientRect();
                    const vh = window.innerHeight || 900;
                    const smooth = (v) => {
                        const t = Math.max(0, Math.min(1, v));
                        return t * t * (3 - 2 * t);
                    };
                    // Fade in from black -> crimson as top enters viewport (vh*0.92 -> vh*0.24)
                    const fadeIn = smooth((vh * 0.92 - rect.top) / (vh * 0.68));
                    // Fade out from crimson -> black as bottom leaves viewport (vh*0.72 -> vh*0.08)
                    const fadeOut = smooth((rect.bottom - vh * 0.08) / (vh * 0.64));
                    painMosaic.style.setProperty('--pain-crimson', (fadeIn * fadeOut).toFixed(4));
                }
            }

            for (const { layer, bounds: { top, bottom, height } } of backgroundBounds) {
                if (reducedMotion.matches) {
                    layer.style.removeProperty('--parallax-y');
                    continue;
                }

                if (bottom <= 0 || top >= window.innerHeight) continue;

                const rate = Number(layer.dataset.parallax);
                const offset = (window.innerHeight / 2 - top - height / 2) * rate;
                const limit = Math.min(height * 0.055, 44);
                layer.style.setProperty('--parallax-y', `${Math.max(-limit, Math.min(limit, offset))}px`);
            }
        }

        function queueUpdate() {
            if (!frame) frame = requestAnimationFrame(update);
        }

        const resizeObserver = new ResizeObserver(queueUpdate);
        resizeObserver.observe(page);
        window.addEventListener('scroll', queueUpdate, { passive: true });
        window.addEventListener('resize', queueUpdate);
        reducedMotion.addEventListener('change', queueUpdate);
        queueUpdate();

        return () => {
            unmountEditorialEffects();
            cancelAnimationFrame(frame);
            revealObserver?.disconnect();
            resizeObserver.disconnect();
            window.removeEventListener('scroll', queueUpdate);
            window.removeEventListener('resize', queueUpdate);
            reducedMotion.removeEventListener('change', queueUpdate);
            delete page.dataset.mood;
            painMosaic?.style.removeProperty('--pain-crimson');
            for (const chapter of chapters) {
                chapter.classList.remove('is-scroll-enhanced', 'is-scroll-active');
                chapter.style.removeProperty('--chapter-progress');
                chapter.style.removeProperty('--chapter-title-opacity');
                chapter.style.removeProperty('--freedom-light');
                chapter.style.removeProperty('--freedom-nature-opacity');
                chapter.style.removeProperty('--freedom-house-opacity');
                chapter.style.removeProperty('--freedom-house-progress');
                chapter.querySelector('.chapter-scroll-media').inert = false;
            }
        };
    }, [pageRef]);
}
