import React, { useCallback, useEffect, useRef, useState } from 'react';
import galleryData from '../gallery.json';
import GlitchCanvas from './GlitchCanvas';

const url = (p) => (p ? `${process.env.PUBLIC_URL}${p}` : undefined);

// 1枚のサムネイル。クリックで拡大表示するだけ（作品ページへのリンクはなし）
// ホバー・フォーカス中は Works のカードと同じグリッチがかかる
function GalleryItem({ item, onOpen }) {
  const imgRef = useRef(null);
  const [active, setActive] = useState(false);
  const isVideo = item.type === 'video';
  return (
    <button
      type="button"
      className="gallery-item"
      onClick={onOpen}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      aria-label={`${item.title}（${item.date || item.year}）を拡大表示`}
    >
      <span className="gallery-thumb" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
        <img ref={imgRef} src={url(isVideo ? item.poster : item.src)} alt={item.alt} loading="lazy" />
        <GlitchCanvas imgRef={imgRef} active={active} />
        {isVideo && <span className="gallery-play" aria-hidden="true">▶</span>}
      </span>
    </button>
  );
}

// 拡大表示。← → で前後、Esc・背景クリックで閉じる。スマホは左右スワイプで前後
function Lightbox({ items, index, onClose, onMove }) {
  const item = items[index];
  const touchX = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onMove(1);
      else if (e.key === 'ArrowLeft') onMove(-1);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, onMove]);

  useEffect(() => {
    if (boxRef.current) boxRef.current.focus();
  }, []);

  const stop = (e) => e.stopPropagation();

  return (
    <div
      ref={boxRef}
      tabIndex={-1}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title}（${item.date || item.year}）`}
      onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) onMove(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <button type="button" className="lightbox-close" onClick={onClose} aria-label="閉じる">×</button>
      {items.length > 1 && (
        <>
          <button type="button" className="lightbox-nav is-prev" onClick={(e) => { stop(e); onMove(-1); }} aria-label="前へ">←</button>
          <button type="button" className="lightbox-nav is-next" onClick={(e) => { stop(e); onMove(1); }} aria-label="次へ">→</button>
        </>
      )}
      <figure className="lightbox-figure" onClick={stop}>
        {item.type === 'video' ? (
          <video
            key={item.id}
            src={url(item.src)}
            poster={url(item.poster)}
            className="lightbox-media"
            controls
            autoPlay
            loop
            playsInline
          />
        ) : (
          <img key={item.id} src={url(item.src)} alt={item.alt} className="lightbox-media" />
        )}
        <figcaption className="lightbox-caption">
          <span>{item.title}</span>
          <span>{item.date || item.year}</span>
        </figcaption>
      </figure>
    </div>
  );
}

// 画像・動画を石畳状（高さ不揃いの段組み）に並べる。Gallery ページとホームのダイジェストで共用
// limit を渡すと先頭から指定件数だけ表示する
export function GalleryGrid({ limit }) {
  const items = limit ? galleryData.slice(0, limit) : galleryData;
  const [openIdx, setOpenIdx] = useState(-1);

  const close = useCallback(() => setOpenIdx(-1), []);
  const move = useCallback(
    (d) => setOpenIdx((i) => (i < 0 ? i : (i + d + items.length) % items.length)),
    [items.length]
  );

  return (
    <>
      <ul className="gallery-grid">
        {items.map((item, i) => (
          <li key={item.id} className="gallery-cell">
            <GalleryItem item={item} onOpen={() => setOpenIdx(i)} />
          </li>
        ))}
      </ul>
      {openIdx >= 0 && <Lightbox items={items} index={openIdx} onClose={close} onMove={move} />}
    </>
  );
}

function Gallery() {
  return (
    <main className="container gallery-page">
      <h1 className="visually-hidden">Gallery — Black Pomeranian のビジュアル・映像</h1>
      <GalleryGrid />
    </main>
  );
}

export default Gallery;
