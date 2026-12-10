import React, { useEffect, useRef } from 'react';
import { sample, BIN_COUNT, WAVE_SIZE } from './audio';

const INK = '10, 10, 10';
const ACID = '#adff2f';

// 横位置 u(0..1) を、低音側を広くとった周波数ビンに対応させる
const binAt = (u) => Math.min(BIN_COUNT - 1, 2 + Math.floor(Math.pow(u, 1.8) * 220));

/* 線：横線の重なり。手前の線が奥の線を白で隠す */
function drawLines(ctx, w, h, a, t) {
  const n = Math.max(18, Math.round(h / 22));
  const gap = h / (n + 2);
  const amp = gap * 4.5;
  for (let k = 0; k < n; k++) {
    const y0 = gap * (k + 2);
    const v = k / (n - 1);
    const rowWeight = 0.35 + 0.65 * Math.sin(Math.PI * v);
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= w; x += 6) {
      const u = x / w;
      const env = Math.pow(Math.sin(Math.PI * u), 2);
      const f = a.freq[binAt(Math.abs(u - 0.5) * 2)] / 255;
      const wob = Math.sin(u * 9 + t * 0.8 + k * 0.45) * 0.12;
      ctx.lineTo(x, y0 - (f * f + wob * f) * amp * env * rowWeight);
    }
    ctx.lineTo(w, y0);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.fill();
    const hot = a.beat > 0.55 && k === Math.floor(n * 0.55);
    ctx.strokeStyle = hot ? ACID : `rgba(${INK}, ${0.25 + rowWeight * 0.55})`;
    ctx.lineWidth = hot ? 3 : 1;
    ctx.stroke();
  }
}

/* 点：中心からの距離で周波数を割り当てた方眼の点。音が来ると波紋のように広がる */
function drawGrid(ctx, w, h, a, t) {
  const step = Math.max(18, Math.min(w, h) / 22);
  const cx = w / 2;
  const cy = h / 2;
  const maxR = Math.hypot(cx, cy);
  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      const d = Math.hypot(x - cx, y - cy) / maxR;
      const f = a.freq[binAt(d)] / 255;
      const s = 1 + f * f * step * 0.75;
      const hot = f > 0.82 && a.beat > 0.4;
      ctx.fillStyle = hot ? ACID : `rgba(${INK}, ${0.25 + f * 0.7})`;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }
  // ゆっくり回る走査線
  const ang = t * 0.4;
  ctx.strokeStyle = `rgba(${INK}, 0.3)`;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
  ctx.stroke();
}

/* 輪：同心円。半径を波形で揺らし、低音で全体が膨らむ */
function drawRings(ctx, w, h, a, t) {
  const cx = w / 2;
  const cy = h / 2;
  const base = Math.min(w, h) * 0.06;
  const n = 16;
  const seg = 120;
  for (let k = 0; k < n; k++) {
    const r0 = base * (k + 1) * (1 + a.low * 0.35);
    const hot = a.beat > 0.6 && k === 5;
    ctx.beginPath();
    for (let i = 0; i <= seg; i++) {
      const th = (i / seg) * Math.PI * 2;
      const wi = Math.floor(((i % seg) / seg) * (WAVE_SIZE - 1));
      const wv = (a.wave[wi] - 128) / 128;
      const r = r0 + wv * base * 1.6 * (k / n) + Math.sin(th * 3 + t + k) * a.mid * base * 0.6;
      const x = cx + Math.cos(th) * r;
      const y = cy + Math.sin(th) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = hot ? ACID : `rgba(${INK}, ${0.2 + (1 - k / n) * 0.6})`;
    ctx.lineWidth = hot ? 3 : 1;
    ctx.stroke();
  }
}

const modes = { lines: drawLines, grid: drawGrid, rings: drawRings };

const VJBackground = ({ mode = 'lines', animate = true }) => {
  const canvasRef = useRef(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const frame = (now) => {
      const a = sample(now);
      ctx.clearRect(0, 0, w, h);
      (modes[modeRef.current] || drawLines)(ctx, w, h, a, now / 1000);
      if (animate) raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [animate, mode]);

  return <canvas ref={canvasRef} className="vj-bg" aria-hidden="true" />;
};

export default VJBackground;
