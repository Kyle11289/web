import { useRef, useState } from 'react';
import { asset } from './assets.js';

const artworks = [
  ['1', 'KHỞI ĐẦU'],
  ['2', 'BẢN SẮC'],
  ['3', 'KÝ ỨC'],
  ['4', 'CẢM XÚC'],
  ['6', 'TƯ LIỆU HÌNH ẢNH'],
];

const format = (value) => String(value).padStart(2, '0');

export function Artwork() {
  const slider = useRef(null);
  const [current, setCurrent] = useState(0);

  function updateSlide() {
    const { children, scrollLeft, scrollWidth, clientWidth } = slider.current;
    const step = children[1].offsetLeft - children[0].offsetLeft;
    const atEnd = scrollLeft > 0 && scrollLeft >= scrollWidth - clientWidth - 2;
    setCurrent(atEnd ? artworks.length - 1 : Math.round(scrollLeft / step));
  }

  function goToSlide(index) {
    const { children } = slider.current;
    const next = Math.max(0, Math.min(index, artworks.length - 1));
    slider.current.scrollTo({ left: children[next].offsetLeft - children[0].offsetLeft });
  }

  function handleKeyDown(event) {
    const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!offset) return;
    event.preventDefault();
    goToSlide(current + offset);
  }

  return (
    <section className="artwork-section" id="artwork" aria-labelledby="artwork-title">
      <div className="artwork-header">
        <div>
          <span className="section-number">02 / TƯ LIỆU HÌNH ẢNH</span>
          <h2 id="artwork-title">HÌNH ẢNH HVL</h2>
        </div>
        <div className="slider-counter" aria-hidden="true">
          <span id="currentSlide">{format(current + 1)}</span>
          <span className="counter-line" />
          <span>{format(artworks.length)}</span>
        </div>
      </div>
      <div className="slider-wrapper" data-reveal="image">
        <div className="artwork-slider" id="artworkSlider" ref={slider} tabIndex={0}
          aria-label="Bộ ảnh HVL" onScroll={updateSlide} onKeyDown={handleKeyDown}>
          {artworks.map(([file, caption], index) => (
            <figure className="artwork-slide" key={file}>
              <img src={asset(`images/${file}.jpg`)} alt={`Ảnh HVL ${format(index + 1)}`} loading="lazy" />
              <figcaption className="slide-caption">{format(index + 1)} — {caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="slider-controls">
        <div className="slider-progress" aria-hidden="true">
          <div id="sliderProgress" style={{ width: `${((current + 1) / artworks.length) * 100}%` }} />
        </div>
        <div className="slider-buttons">
          <button type="button" aria-label="Ảnh trước" aria-controls="artworkSlider" disabled={current === 0} onClick={() => goToSlide(current - 1)}>←</button>
          <button type="button" aria-label="Ảnh tiếp theo" aria-controls="artworkSlider" disabled={current === artworks.length - 1} onClick={() => goToSlide(current + 1)}>→</button>
        </div>
      </div>
      <span className="visually-hidden" aria-live="polite">Ảnh {current + 1} / {artworks.length}</span>
    </section>
  );
}
