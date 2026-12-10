import './chapter-scroll.css';

export default function ChapterScroll({ title, chapter, id, children }) {
  return <div className="chapter-scroll" id={id} data-chapter-scroll>
    <div className="chapter-scroll-stage">
      <header className="chapter-scroll-title">
        <h2>{title}</h2>
        <p>{chapter}</p>
      </header>
      <div className="chapter-scroll-media">{children}</div>
    </div>
  </div>;
}
