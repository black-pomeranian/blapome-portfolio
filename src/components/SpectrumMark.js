import React, { useEffect, useRef } from 'react';

// 放射状のスペクトラム：中心から伸びる線の長さが、音の周波数帯のようにゆっくり揺れる。
// マウスが近づくと振れ幅が大きくなる。Canvas 2D だけで描く軽い装飾。
const RAYS = 48;

const SpectrumMark = ({ className }) => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    let energy = 0.6;
    let target = 0.6;
    const seeds = Array.from({ length: RAYS }, (_, i) => i * 1.731 + Math.random() * 10);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) / Math.max(r.width, 1);
      target = Math.max(0.6, Math.min(1, 1.5 - d * 0.6));
    };

    const draw = (t) => {
      const { width, height } = canvas.getBoundingClientRect();
      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) / 2;
      energy += (target - energy) * 0.05;
      // 128 BPM のキックのような脈動
      const beat = Math.pow(Math.abs(Math.sin((t / 1000) * Math.PI * (128 / 60))), 12);

      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineCap = 'butt';
      for (let i = 0; i < RAYS; i++) {
        const a = (i / RAYS) * Math.PI * 2 - Math.PI / 2;
        const s = seeds[i];
        const wave =
          0.5 + 0.5 * Math.sin(t * 0.0011 + s) * Math.sin(t * 0.0007 + s * 2.3);
        const len = R * (0.3 + 0.6 * wave * energy + 0.1 * beat);
        const inner = R * 0.1;
        ctx.lineWidth = i % 4 === 0 ? 3 : 1.25;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.fillStyle = '#0a0a0a';
      ctx.beginPath();
      ctx.arc(cx, cy, R * (0.06 + 0.03 * beat), 0, Math.PI * 2);
      ctx.fill();

      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
};

export default SpectrumMark;
