import React, { useEffect, useRef } from 'react';

// 音の解析結果で変化する背景映像（黒一色の線だけで描く）
// mode: 'lines' | 'bars' | 'rings'、density: 0..1、flash: ビートで白黒反転
const OutputCanvas = ({ engine, params }) => {
  const ref = useRef(null);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t) => {
      const s = engine.state;
      const { mode, density, flash } = paramsRef.current;
      const inverted = flash && s.beat > 0.6;
      const bg = inverted ? '#0a0a0a' : '#ffffff';
      const fg = inverted ? '#ffffff' : '#0a0a0a';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = fg;
      ctx.fillStyle = fg;
      const sp = s.spectrum;
      const n = sp.length;
      const time = t / 1000;

      if (mode === 'lines') {
        const count = Math.round(12 + density * 48);
        for (let k = 0; k < count; k++) {
          const v = k / (count - 1);
          const y0 = v * h;
          ctx.lineWidth = 0.6 + s.mid * 2.2 * (k % 4 === 0 ? 1.8 : 0.6);
          ctx.beginPath();
          for (let x = 0; x <= w; x += 6) {
            const u = x / w;
            const bin = sp[Math.floor(u * (n - 1))];
            const disp =
              Math.sin(u * 9 + time * 1.3 + v * 6) * (4 + s.low * 40) * (0.3 + bin) +
              Math.sin(u * 37 - time * 3 + k) * s.high * 10;
            if (x === 0) ctx.moveTo(x, y0 + disp);
            else ctx.lineTo(x, y0 + disp);
          }
          ctx.stroke();
        }
      } else if (mode === 'bars') {
        const count = Math.round(24 + density * 104);
        const bw = w / count;
        for (let k = 0; k < count; k++) {
          const u = Math.abs(k / (count - 1) - 0.5) * 2; // 中央が低域
          const v = sp[Math.floor(u * (n - 1))];
          const bh = (0.04 + v * 0.9) * h;
          ctx.fillRect(k * bw + bw * 0.25, (h - bh) / 2, Math.max(1, bw * 0.5), bh);
        }
      } else {
        const count = Math.round(8 + density * 32);
        const cx = w * 0.62;
        const cy = h * 0.45;
        const R = Math.hypot(w, h) * 0.6;
        for (let k = 0; k < count; k++) {
          const v = sp[Math.floor((k / count) * (n - 1))];
          const r = ((k + ((time * 0.4 + s.low * 0.6) % 1)) / count) * R;
          ctx.lineWidth = 0.6 + v * 6;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [engine]);

  return <canvas ref={ref} className="vj-output" aria-hidden="true" />;
};

export default OutputCanvas;
