import { useEffect, useRef } from 'react';

// 作品カードのグリッチ（データモッシュ風）。active の間だけ、画像のブロックを引きずったり
// 粗いモザイク・ピクセルの引き延ばしで崩す。崩れた状態と元画像を 0/1 でパッと切り替える
const BLOCK = 16;

function drawCover(ctx, img, w, h) {
  const ir = img.naturalWidth / img.naturalHeight;
  const cr = w / h;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (ir > cr) sw = sh * cr;
  else sh = sw / cr;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
}

const rnd = (n) => Math.floor(Math.random() * n);
const snap = (v) => Math.round(v / BLOCK) * BLOCK;

function GlitchCanvas({ imgRef, active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!active || !canvas || !img) return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let raf = 0;
    let stopped = false;

    const start = () => {
      if (stopped || !img.naturalWidth) return;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(Math.min(rect.width, 900)));
      const h = Math.max(1, Math.round((w * rect.height) / rect.width));
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      // 元画像（カバー表示）とモザイク用の縮小版
      const base = document.createElement('canvas');
      base.width = w;
      base.height = h;
      drawCover(base.getContext('2d'), img, w, h);
      const small = document.createElement('canvas');
      small.width = Math.max(1, Math.ceil(w / BLOCK));
      small.height = Math.max(1, Math.ceil(h / BLOCK));
      small.getContext('2d').drawImage(base, 0, 0, small.width, small.height);

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(base, 0, 0);

      let glitching = false;
      let left = 1;
      let vx = 0;
      let vy = 0;
      let last = 0;

      const step = (t) => {
        if (stopped) return;
        raf = requestAnimationFrame(step);
        if (t - last < 55) return; // 約18fps でカクカク動かす
        last = t;

        // 0/1 で切り替える：崩れた状態（数フレーム）と元画像（1〜3フレーム）をパッと行き来する
        left -= 1;
        if (left <= 0) {
          glitching = !glitching;
          left = glitching ? 4 + rnd(10) : 1 + rnd(3);
          if (!glitching) {
            ctx.drawImage(base, 0, 0);
            return;
          }
          // 崩れ始めるたびに動きの向き（モーションベクトル）を変える
          vx = (rnd(7) - 3) * BLOCK * 0.75;
          vy = (rnd(7) - 3) * BLOCK * 0.75;
        }
        if (!glitching) return;

        // 横一列の帯をまるごとずらす（激しめのズレ）
        if (Math.random() < 0.35) {
          const bh = BLOCK * (1 + rnd(4));
          const y = snap(rnd(h));
          const dx = (rnd(2) ? 1 : -1) * BLOCK * (1 + rnd(6));
          ctx.drawImage(canvas, 0, y, w, bh, dx, y, w, bh);
        }

        // ブロックを引きずる（自分自身をずらしてコピー＝にじみが溜まる）
        const drags = 14 + rnd(18);
        for (let i = 0; i < drags; i += 1) {
          const bw = BLOCK * (1 + rnd(6));
          const bh = BLOCK * (1 + rnd(4));
          const sx = snap(rnd(w));
          const sy = snap(rnd(h));
          ctx.drawImage(canvas, sx, sy, bw, bh, sx + vx + (rnd(3) - 1) * 6, sy + vy + (rnd(3) - 1) * 6, bw, bh);
        }

        // 粗いブロック（圧縮ノイズ風のベタ塗り）
        const blocks = 5 + rnd(10);
        for (let i = 0; i < blocks; i += 1) {
          const bw = BLOCK * (1 + rnd(5));
          const bh = BLOCK * (1 + rnd(4));
          const sx = snap(rnd(w));
          const sy = snap(rnd(h));
          const ox = (rnd(5) - 2) * BLOCK;
          ctx.drawImage(small, (sx + ox) / BLOCK, sy / BLOCK, bw / BLOCK, bh / BLOCK, sx, sy, bw, bh);
        }

        // ピクセルの引き延ばし：ある1行（たまに1列）を、縦（横）長の帯に伸ばす
        const stretches = 3 + rnd(6);
        for (let i = 0; i < stretches; i += 1) {
          if (Math.random() < 0.75) {
            const cw = 8 * (1 + rnd(12));
            const x = Math.round(rnd(w) / 8) * 8;
            const y = rnd(h);
            const len = Math.min(h - y, 40 + rnd(Math.round(h * 0.8)));
            ctx.drawImage(canvas, x, y, cw, 1, x, y, cw, len);
          } else {
            const ch = 4 * (1 + rnd(8));
            const y = Math.round(rnd(h) / 4) * 4;
            const x = rnd(w);
            const len = Math.min(w - x, 40 + rnd(Math.round(w * 0.6)));
            ctx.drawImage(canvas, x, y, 1, ch, x, y, len, ch);
          }
        }
      };
      raf = requestAnimationFrame(step);
    };

    if (img.complete) start();
    else img.addEventListener('load', start, { once: true });

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      img.removeEventListener('load', start);
    };
  }, [active, imgRef]);

  return <canvas ref={canvasRef} className={`glitch-canvas${active ? ' is-on' : ''}`} aria-hidden="true" />;
}

export default GlitchCanvas;
