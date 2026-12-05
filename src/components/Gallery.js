import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import galleryData from '../gallery.json';

// 制作ビジュアル（画像・映像）を一覧するギャラリー。
// 中身は src/gallery.json で管理する（上にあるものほど先に表示）。
// id は作品ごとの URL（/gallery?w=<id>）に、category は絞り込みに使う。
const items = galleryData.map((item) => ({
  ...item,
  src: `${process.env.PUBLIC_URL}${item.src}`,
  poster: item.poster ? `${process.env.PUBLIC_URL}${item.poster}` : undefined,
}));
const CATEGORIES = ['All', ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))];

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const THUMB_FILTER = 'grayscale(1) contrast(1.15) brightness(0.8)';
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const thumbOf = (item) => (item.type === 'video' ? item.poster : item.src);

// ---------------------------------------------------------------------------
// 段組み：左→右の読み順を保ったまま、いちばん短い列へ順に積む
// ---------------------------------------------------------------------------
function useColumnCount(ref, maxColumns) {
  const [count, setCount] = useState(maxColumns);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const w = el.clientWidth;
      const n = w >= 980 ? 3 : w >= 540 ? 2 : 1;
      setCount(Math.min(n, maxColumns));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, maxColumns]);
  return count;
}

function distribute(list, columns) {
  const cols = Array.from({ length: columns }, () => ({ height: 0, entries: [] }));
  list.forEach((item) => {
    // キャプションぶんの高さも少し足して、列の長さをそろえる
    const h = item.height / item.width + 0.12;
    const target = cols.reduce((min, c) => (c.height < min.height - 0.001 ? c : min), cols[0]);
    target.entries.push({ item, row: target.entries.length });
    target.height += h;
  });
  return cols;
}

// ---------------------------------------------------------------------------
// 一覧の1点
// ---------------------------------------------------------------------------
function GalleryItem({ item, col, row, onOpen }) {
  const [loaded, setLoaded] = useState(false);
  const videoRef = useRef(null);

  // 映像はホバー中（スマホは画面中央に来たとき）だけ再生する
  const play = () => {
    const v = videoRef.current;
    if (!v || prefersReducedMotion()) return;
    v.play().catch(() => {});
  };
  const stop = () => {
    const v = videoRef.current;
    if (v) v.pause();
  };

  return (
    <li
      className="gallery-item"
      data-slug={item.id}
      // 同じ高さに並ぶものは左から順に、下の段は少し遅れて現れる
      style={{ '--reveal-delay': `${col * 110 + Math.min(row, 2) * 60}ms` }}
    >
      <button
        type="button"
        className="gallery-card"
        onClick={() => onOpen(item.id)}
        onMouseEnter={play}
        onMouseLeave={stop}
        onFocus={play}
        onBlur={stop}
        aria-label={`「${item.title}」を拡大して見る`}
      >
        <div className="gallery-media" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
          <div className="gallery-media-inner">
            <img
              src={thumbOf(item)}
              alt={item.alt}
              width={item.width}
              height={item.height}
              loading="lazy"
              decoding="async"
              className={loaded ? 'is-loaded' : ''}
              onLoad={() => setLoaded(true)}
            />
            {item.type === 'video' && (
              <video ref={videoRef} src={item.src} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
            )}
          </div>
          <div className="image-overlay" aria-hidden="true"></div>
          {item.type === 'video' && <span className="gallery-badge" aria-hidden="true">Play</span>}
        </div>
        <div className="gallery-meta">
          <span className="gallery-title">{item.title}</span>
          <span className="gallery-sub">{[item.category, item.year].filter(Boolean).join(' / ')}</span>
        </div>
      </button>
    </li>
  );
}

// ---------------------------------------------------------------------------
// 拡大表示：サムネの位置から広がって開き、閉じるとサムネへ戻る
// ---------------------------------------------------------------------------
function fitSize(item) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 768;
  const maxW = vw - (mobile ? 24 : 200);
  const maxH = vh - (mobile ? 190 : 170);
  const ratio = item.width / item.height;
  let w = Math.min(maxW, item.width * 1.5);
  let h = w / ratio;
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }
  return { width: Math.round(w), height: Math.round(h) };
}

function Lightbox({ list, index, onClose, onMove, findThumb, direction }) {
  const item = list[index];
  const backdropRef = useRef(null);
  const barRef = useRef(null);
  const stageRef = useRef(null);
  const captionRef = useRef(null);
  const closeRef = useRef(null);
  const closing = useRef(false);
  const firstRender = useRef(true);
  const touch = useRef(null);
  const [size, setSize] = useState(() => fitSize(item));

  useLayoutEffect(() => {
    const onResize = () => setSize(fitSize(item));
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [item]);

  // 開いている作品のサムネは隠しておき、「持ち上がった」ように見せる
  useEffect(() => {
    const thumb = findThumb(item.id);
    if (thumb) thumb.classList.add('is-lifted');
    return () => {
      if (thumb && !closing.current) thumb.classList.remove('is-lifted');
    };
  }, [item.id, findThumb]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = prefersReducedMotion();

    // 開くとき：サムネの矩形から最終サイズへ
    if (firstRender.current) {
      firstRender.current = false;
      // 背景と上部バーだけをフェードさせ、作品そのものは不透明のまま動かす
      [backdropRef.current, barRef.current].forEach((el) =>
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 1 : 480, easing: 'ease-out', fill: 'both' })
      );
      const thumb = findThumb(item.id);
      const to = stage.getBoundingClientRect();
      if (thumb && !reduced) {
        const from = thumb.getBoundingClientRect();
        stage.animate(
          [
            {
              transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
              filter: THUMB_FILTER,
            },
            { transform: 'none', filter: 'none' },
          ],
          { duration: 720, easing: EASE, fill: 'both' }
        );
      } else {
        stage.animate([{ opacity: 0, transform: 'scale(0.97)' }, { opacity: 1, transform: 'none' }], { duration: reduced ? 1 : 500, easing: EASE, fill: 'both' });
      }
      if (captionRef.current) {
        captionRef.current.animate(
          [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
          { duration: reduced ? 1 : 500, delay: reduced ? 0 : 380, easing: EASE, fill: 'both' }
        );
      }
      return;
    }

    // 前後へ送ったとき：送った方向から滑り込む
    if (!reduced) {
      stage.animate(
        [{ opacity: 0, transform: `translateX(${direction * 48}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 560, easing: EASE, fill: 'both' }
      );
      if (captionRef.current) {
        captionRef.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 120, easing: 'ease-out', fill: 'both' });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  // 閉じるとき：いま表示している作品のサムネへ縮んで戻る
  const requestClose = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const stage = stageRef.current;
    const thumb = findThumb(item.id);
    const finish = () => {
      if (thumb) thumb.classList.remove('is-lifted');
      onClose();
    };
    if (prefersReducedMotion() || !stage) {
      finish();
      return;
    }
    const from = stage.getBoundingClientRect();
    const r = thumb && thumb.getBoundingClientRect();
    const visible = r && r.bottom > 0 && r.top < window.innerHeight;
    if (captionRef.current) captionRef.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' });
    [backdropRef.current, barRef.current].forEach((el) =>
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, delay: 60, easing: 'ease-in-out', fill: 'both' })
    );
    const anim = visible
      ? stage.animate(
          [
            { transform: 'none', filter: 'none' },
            {
              transform: `translate(${r.left - from.left}px, ${r.top - from.top}px) scale(${r.width / from.width}, ${r.height / from.height})`,
              filter: THUMB_FILTER,
            },
          ],
          { duration: 560, easing: EASE, fill: 'both' }
        )
      : stage.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.97)' }], { duration: 320, easing: 'ease-in', fill: 'both' });
    anim.onfinish = finish;
  }, [findThumb, item.id, onClose]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') requestClose();
      else if (e.key === 'ArrowRight') onMove(1);
      else if (e.key === 'ArrowLeft') onMove(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose, onMove]);

  // 背景のスクロールを止める（スクロールバーぶんのずれも補う）
  useEffect(() => {
    const body = document.body;
    const prev = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (sbw > 0) body.style.paddingRight = `${sbw}px`;
    if (closeRef.current) closeRef.current.focus({ preventScroll: true });
    return () => {
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.paddingRight;
    };
  }, []);

  // 前後の作品を先読みして、送ったときに待たせない
  useEffect(() => {
    [list[(index + 1) % list.length], list[(index - 1 + list.length) % list.length]].forEach((n) => {
      if (n) new Image().src = thumbOf(n);
    });
  }, [index, list]);

  // スマホ：左右スワイプで前後へ、下へスワイプで閉じる
  const onTouchStart = (e) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) onMove(dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) requestClose();
    touch.current = null;
  };

  const backdropClose = (e) => {
    if (e.target === e.currentTarget) requestClose();
  };

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={backdropClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div ref={backdropRef} className="lightbox-backdrop" aria-hidden="true" />
      <div ref={barRef} className="lightbox-bar" onClick={backdropClose}>
        <span className="lightbox-category">{item.category}</span>
        <button ref={closeRef} type="button" className="lightbox-btn lightbox-close" onClick={requestClose} aria-label="閉じる">
          Close
        </button>
      </div>

      <div className="lightbox-center" onClick={backdropClose}>
        <div ref={stageRef} className="lightbox-stage" style={{ width: size.width, height: size.height }}>
          {item.type === 'video' ? (
            <video key={item.src} className="lightbox-media" src={item.src} poster={item.poster} controls autoPlay muted loop playsInline aria-label={item.alt} />
          ) : (
            <img key={item.src} className="lightbox-media" src={item.src} alt={item.alt} />
          )}
        </div>
      </div>

      <div ref={captionRef} className="lightbox-caption" onClick={backdropClose}>
        <button type="button" className="lightbox-btn" onClick={() => onMove(-1)} aria-label="前の作品">
          ←
        </button>
        <div className="lightbox-text">
          <span className="gallery-title">{item.title}</span>
          {item.year && <span className="gallery-sub">{item.year}</span>}
          {item.project && (
            <Link to={item.project} className="lightbox-link">
              Project →
            </Link>
          )}
        </div>
        <button type="button" className="lightbox-btn" onClick={() => onMove(1)} aria-label="次の作品">
          →
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 一覧＋拡大表示（Gallery ページとホームのダイジェストで共用）
// limit を渡すと先頭（最新）から指定件数だけ。filters で絞り込みボタンを出す
// ---------------------------------------------------------------------------
export function GalleryGrid({ limit, filters = false }) {
  const [category, setCategory] = useState('All');
  const [phase, setPhase] = useState('shown'); // 絞り込み切り替え時のフェード用
  const [direction, setDirection] = useState(1);
  const rootRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const shown = useMemo(() => {
    const base = limit ? items.slice(0, limit) : items;
    return category === 'All' ? base : base.filter((i) => i.category === category);
  }, [category, limit]);
  const columns = useColumnCount(rootRef, 3);
  const layout = useMemo(() => distribute(shown, columns), [shown, columns]);

  // 作品ごとの URL（?w=<id>）。ブラウザの「戻る」でも拡大表示を閉じられる
  const openId = searchParams.get('w');
  const openIndex = shown.findIndex((i) => i.id === openId);

  // スクロールで現れる演出
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    root.querySelectorAll('.gallery-item:not(.in-view)').forEach((el) => observer.observe(el));

    // ホバーできない端末（スマホ）では、画面中央に来たものだけ色を戻し、映像を再生する
    let centerObserver;
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
      centerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const card = entry.target.querySelector('.gallery-card');
            const video = entry.target.querySelector('video');
            if (card) card.classList.toggle('is-active', entry.isIntersecting);
            if (video) {
              if (entry.isIntersecting && !prefersReducedMotion()) video.play().catch(() => {});
              else video.pause();
            }
          });
        },
        { rootMargin: '-42% 0px -42% 0px' }
      );
      root.querySelectorAll('.gallery-item').forEach((el) => centerObserver.observe(el));
    }
    return () => {
      observer.disconnect();
      if (centerObserver) centerObserver.disconnect();
    };
  }, [layout]);

  const findThumb = useCallback(
    (id) => (rootRef.current ? rootRef.current.querySelector(`[data-slug="${id}"] .gallery-media`) : null),
    []
  );

  const open = useCallback(
    (id) => {
      const next = new URLSearchParams(searchParams);
      next.set('w', id);
      setSearchParams(next, { state: { galleryOpened: true }, preventScrollReset: true });
    },
    [searchParams, setSearchParams]
  );

  const close = useCallback(() => {
    if (location.state && location.state.galleryOpened) {
      navigate(-1);
    } else {
      const next = new URLSearchParams(searchParams);
      next.delete('w');
      setSearchParams(next, { replace: true, preventScrollReset: true });
    }
  }, [location.state, navigate, searchParams, setSearchParams]);

  const move = useCallback(
    (step) => {
      if (openIndex < 0) return;
      setDirection(step);
      const target = shown[(openIndex + step + shown.length) % shown.length];
      const next = new URLSearchParams(searchParams);
      next.set('w', target.id);
      setSearchParams(next, { replace: true, state: location.state, preventScrollReset: true });
    },
    [openIndex, shown, searchParams, setSearchParams, location.state]
  );

  const changeCategory = (c) => {
    if (c === category) return;
    if (prefersReducedMotion()) {
      setCategory(c);
      return;
    }
    setPhase('leaving');
    window.setTimeout(() => {
      setCategory(c);
      setPhase('shown');
    }, 320);
  };

  return (
    <div className="gallery-root" ref={rootRef}>
      {filters && (
        <div className="gallery-filters" role="group" aria-label="カテゴリで絞り込む">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`gallery-filter${c === category ? ' is-current' : ''}`}
              aria-pressed={c === category}
              onClick={() => changeCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* key に絞り込みと列数を含め、切り替えるたびに並び直して現れ直す */}
      <div key={`${category}-${columns}`} className={`gallery-grid is-${phase}`}>
        {layout.map((col, ci) => (
          <ul key={ci} className="gallery-col">
            {col.entries.map(({ item, row }) => (
              <GalleryItem key={item.id} item={item} col={ci} row={row} onOpen={open} />
            ))}
          </ul>
        ))}
      </div>

      {openIndex >= 0 && (
        <Lightbox list={shown} index={openIndex} direction={direction} onClose={close} onMove={move} findThumb={findThumb} />
      )}
    </div>
  );
}

function Gallery() {
  return (
    <main className="container gallery">
      {/* 視覚には表示されないページ見出し（検索エンジン・AI・スクリーンリーダー向け） */}
      <h1 className="visually-hidden">Gallery — Black Pomeranian のビジュアルワーク（フライヤー・ジャケット・グラフィック・映像）</h1>
      <GalleryGrid filters />
    </main>
  );
}

export default Gallery;
