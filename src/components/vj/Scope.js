import React, { useEffect, useRef } from 'react';

// 小さなプレビュー：スペクトラムを棒で描く
const Scope = ({ engine }) => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(r.width * dpr)) {
        canvas.width = Math.round(r.width * dpr);
        canvas.height = Math.round(r.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width;
      const h = r.height;
      ctx.clearRect(0, 0, w, h);
      const sp = engine.state.spectrum;
      const n = 48;
      const bw = w / n;
      ctx.fillStyle = '#0a0a0a';
      for (let i = 0; i < n; i++) {
        const v = sp[Math.floor((i / n) * sp.length)];
        const bh = Math.max(1, v * h);
        ctx.fillRect(i * bw, h - bh, Math.max(1, bw - 1), bh);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [engine]);
  return <canvas ref={ref} className="vj-scope-canvas" aria-hidden="true" />;
};

export default Scope;
