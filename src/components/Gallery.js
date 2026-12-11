import React, { useCallback, useEffect, useRef, useState } from 'react';
import galleryData from '../gallery.json';
import GlitchCanvas from './GlitchCanvas';

const url = (p) => (p ? `${process.env.PUBLIC_URL}${p}` : undefined);

// 1枚のサムネイル。クリックで拡大表示するだけ（作品ページへのリンクはなし）
// 画像：ホバー・フォーカス中は Works のカードと同じグリッチがかかる
// 動画：ホバー・フォーカス中はサムネイルの上で動画を再生（音なし）。動画はホバーして初めて読み込む
function GalleryItem({ item, onOpen }) {
  const imgRef = useRef(null);
  const videoRef = useRef(null);
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const isVideo = item.type === 'video';

  useEffect(() => {
    if (!isVideo) return;
    const v = videoRef.current;
    if (!v) return;
    if (active) {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  }, [active, isVideo, loaded]);

  const on = () => {
    setActive(true);
    if (isVideo) setLoaded(true);
  };
  const off = () => setActive(false);

  return (
    <button
      type="button"
      className="gallery-item"
      onClick={onOpen}
      onMouseEnter={on}
      onMouseLeave={off}
      onFocus={on}
      onBlur={off}
      aria-label={`${item.title}（${item.date || item.year}）を拡大表示`}
    >
      <span className="gallery-thumb" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
        <img ref={imgRef} src={url(isVideo ? item.poster : item.src)} alt={item.alt} loading="lazy" />
        {isVideo ? (
          loaded && (
            <video
              ref={videoRef}
              className={`gallery-hover-video${playing ? ' is-on' : ''}`}
              src={url(item.src)}
              muted
              loop
              playsInline
              preload="auto"
              onPlaying={() => setPlaying(true)}
              aria-hidden="true"
            />
          )
        ) : (
          <GlitchCanvas imgRef={imgRef} active={active} />
        )}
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

  // 列の数（広い画面 5列 → 1280px以下 4列 → 1024px以下 3列 → 600px以下 2列）
  const [cols, setCols] = useState(5);
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setCols(w <= 600 ? 2 : w <= 1024 ? 3 : w <= 1280 ? 4 : 5);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // 左から右へ新しい順に見えるよう、先頭から順に「いちばん短い列」へ積む
  const columns = Array.from({ length: cols }, () => ({ h: 0, list: [] }));
  items.forEach((item, i) => {
    const col = columns.reduce((a, b) => (b.h < a.h ? b : a));
    col.list.push(i);
    col.h += item.height / item.width;
  });

  return (
    <>
      <div className="gallery-grid">
        {columns.map((col, c) => (
          <ul key={c} className="gallery-col">
            {col.list.map((i) => (
              <li key={items[i].id} className="gallery-cell">
                <GalleryItem item={items[i]} onOpen={() => setOpenIdx(i)} />
              </li>
            ))}
          </ul>
        ))}
      </div>
      {openIdx >= 0 && <Lightbox items={items} index={openIdx} onClose={close} onMove={move} />}
    </>
  );
}

// TOP 用：立体的に重なった帯（カバーフロー）。マウスの横位置に合わせて、右にあれば右側の作品が中央に出てくる
// スマホは左右にドラッグして送る。中央の作品をクリックすると拡大表示、横の作品をクリックするとその作品が中央に来る
// 中央に来た動画だけ音なしで再生する
export function GalleryFlow({ limit = 15 }) {
  const items = galleryData.slice(0, limit);
  const n = items.length;
  const stageRef = useRef(null);
  // 最初は真ん中の作品を中央に
  const target = useRef((n - 1) / 2);
  const current = useRef((n - 1) / 2);
  const [pos, setPos] = useState((n - 1) / 2);
  const [openIdx, setOpenIdx] = useState(-1);
  const drag = useRef(null);

  // 目標位置へなめらかに寄せる
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const d = target.current - current.current;
      if (Math.abs(d) > 0.001) {
        current.current += d * 0.12;
        setPos(current.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const clamp = (v) => Math.max(0, Math.min(n - 1, v));

  const onMouseMove = (e) => {
    const r = stageRef.current.getBoundingClientRect();
    const t = (e.clientX - r.left) / r.width;
    target.current = Math.round(clamp(t * (n - 1))); // 一番近い作品を中央に収める
  };
  const onTouchStart = (e) => {
    drag.current = { x: e.touches[0].clientX, start: target.current, moved: false };
  };
  const onTouchMove = (e) => {
    if (!drag.current) return;
    const dx = e.touches[0].clientX - drag.current.x;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    target.current = clamp(drag.current.start - dx / 90);
  };
  const onTouchEnd = () => {
    if (!drag.current) return;
    target.current = Math.round(target.current);
    drag.current = null;
  };

  const center = Math.round(pos);
  const close = useCallback(() => setOpenIdx(-1), []);
  const move = useCallback((d) => setOpenIdx((i) => (i < 0 ? i : (i + d + n) % n)), [n]);

  return (
    <>
      <div
        ref={stageRef}
        className="gflow"
        onMouseMove={onMouseMove}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <ul className="gflow-track">
          {items.map((item, i) => {
            const d = i - pos;
            const a = Math.abs(d);
            if (a > 6) return null;
            const s = Math.sign(d);
            const near = Math.min(a, 1);
            // 中央から1枚目までは大きく離し、それより外側は詰めて重ねる
            const x = s * (near * 46 + Math.max(a - 1, 0) * 17); // 中央カードの幅に対する%
            const style = {
              transform: `translateX(${x}%) translateZ(${-near * 160}px) rotateY(${-s * near * 52}deg)`,
              zIndex: 100 - Math.round(a * 10),
            };
            const isVideo = item.type === 'video';
            return (
              <li key={item.id} className="gflow-card" style={style}>
                <button
                  type="button"
                  className="gflow-btn"
                  onClick={() => {
                    if (drag.current && drag.current.moved) return;
                    if (i === center) setOpenIdx(i);
                    else target.current = i;
                  }}
                  aria-label={`${item.title}（${item.date || item.year}）${i === center ? 'を拡大表示' : 'を中央に表示'}`}
                >
                  <img src={url(isVideo ? item.poster : item.src)} alt={item.alt} loading="lazy" />
                  {isVideo && i === center && (
                    <video key={item.id} src={url(item.src)} muted loop playsInline autoPlay aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="gflow-caption">
        <span>{items[center].title}</span>
        <span>{items[center].date || items[center].year}</span>
      </p>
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
