import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import galleryData from '../gallery.json';

// 制作ビジュアル（画像・映像）を一覧するギャラリー。
// 中身は src/gallery.json で管理する（上にあるものほど先に表示）。
const items = galleryData.map((item) => ({
  ...item,
  src: `${process.env.PUBLIC_URL}${item.src}`,
  poster: item.poster ? `${process.env.PUBLIC_URL}${item.poster}` : undefined,
}));

function GalleryItem({ item, onOpen, itemRef }) {
  const thumb = item.type === 'video' ? item.poster : item.src;
  return (
    <li className="gallery-item fade-item" ref={itemRef}>
      <button type="button" className="gallery-card" onClick={onOpen} aria-label={`「${item.title}」を拡大して見る`}>
        <div className="gallery-media" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
          <img src={thumb} alt={item.alt} width={item.width} height={item.height} loading="lazy" />
          <div className="image-overlay" aria-hidden="true"></div>
          {item.type === 'video' && <span className="gallery-badge label" aria-hidden="true">Video</span>}
        </div>
        <div className="gallery-meta">
          <span className="gallery-title">{item.title}</span>
          {item.year && <span className="label">{item.year}</span>}
        </div>
      </button>
    </li>
  );
}

function Lightbox({ items, index, onClose, onMove }) {
  const item = items[index];
  const closeRef = useRef(null);
  const touchX = useRef(null);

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
    if (closeRef.current) closeRef.current.focus();
  }, []);

  // スマホは左右スワイプで前後へ
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50) onMove(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button ref={closeRef} type="button" className="lightbox-btn lightbox-close" onClick={onClose} aria-label="閉じる">×</button>
      <button type="button" className="lightbox-btn lightbox-prev" onClick={() => onMove(-1)} aria-label="前へ">←</button>
      <button type="button" className="lightbox-btn lightbox-next" onClick={() => onMove(1)} aria-label="次へ">→</button>

      <figure className="lightbox-figure" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        {item.type === 'video' ? (
          <video key={item.src} className="lightbox-media" src={item.src} poster={item.poster} controls autoPlay muted loop playsInline aria-label={item.alt} />
        ) : (
          <img key={item.src} className="lightbox-media" src={item.src} alt={item.alt} />
        )}
        <figcaption className="lightbox-caption">
          <span className="gallery-title">{item.title}</span>
          {item.year && <span className="label">{item.year}</span>}
          {item.project && (
            <Link to={item.project} className="lightbox-link" onClick={onClose}>Project →</Link>
          )}
        </figcaption>
      </figure>
    </div>
  );
}

// ギャラリーの一覧＋拡大表示（Gallery ページとホームのダイジェストで共用）
// limit を渡すと先頭（最新）から指定件数だけ表示する
export function GalleryGrid({ limit }) {
  const shown = limit ? items.slice(0, limit) : items;
  const [openIndex, setOpenIndex] = useState(null);
  const itemRefs = useRef([]);
  const lastOpener = useRef(null);

  // スクロールでふわっと出す（Project 一覧と同じ演出）
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    itemRefs.current.forEach((el) => el && observer.observe(el));

    // ホバーできない端末（スマホ）では、画面中央に来たものだけ色を戻す
    let centerObserver;
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
      centerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const card = entry.target.querySelector('.gallery-card');
            if (card) card.classList.toggle('is-active', entry.isIntersecting);
          });
        },
        { rootMargin: '-45% 0px -45% 0px' }
      );
      itemRefs.current.forEach((el) => el && centerObserver.observe(el));
    }
    return () => {
      observer.disconnect();
      if (centerObserver) centerObserver.disconnect();
    };
  }, [shown.length]);

  const open = (i) => {
    lastOpener.current = document.activeElement;
    setOpenIndex(i);
  };
  const close = useCallback(() => {
    setOpenIndex(null);
    if (lastOpener.current && lastOpener.current.focus) lastOpener.current.focus();
  }, []);
  const count = shown.length;
  const move = useCallback((step) => {
    setOpenIndex((i) => (i === null ? i : (i + step + count) % count));
  }, [count]);

  return (
    <>
      <ul className="gallery-grid">
        {shown.map((item, i) => (
          <GalleryItem key={item.src} item={item} onOpen={() => open(i)} itemRef={(el) => (itemRefs.current[i] = el)} />
        ))}
      </ul>
      {openIndex !== null && <Lightbox items={shown} index={openIndex} onClose={close} onMove={move} />}
    </>
  );
}

function Gallery() {
  return (
    <main className="container gallery">
      {/* 視覚には表示されないページ見出し（検索エンジン・AI・スクリーンリーダー向け） */}
      <h1 className="visually-hidden">Gallery — Black Pomeranian のビジュアルワーク（フライヤー・ジャケット・グラフィック・映像）</h1>
      <GalleryGrid />
    </main>
  );
}

export default Gallery;
