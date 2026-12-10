import React, { useEffect, useRef } from 'react';
import { sample, BIN_COUNT } from './audio';

const BARS = 32;

/* 音声の解析結果：スペクトラム、波形、帯域ごとのレベル、拍のランプ、BPM */
const AudioPanel = ({ animate = true }) => {
  const specRef = useRef(null);
  const waveRef = useRef(null);
  const meterRefs = useRef({});
  const beatRef = useRef(null);
  const bpmRef = useRef(null);

  useEffect(() => {
    const canvases = [specRef.current, waveRef.current];
    const ctxs = canvases.map((c) => c.getContext('2d'));
    const sizes = canvases.map(() => ({ w: 0, h: 0 }));
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvases.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        sizes[i] = { w: r.width, h: r.height };
        c.width = Math.round(r.width * dpr);
        c.height = Math.round(r.height * dpr);
        ctxs[i].setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    };

    const frame = (now) => {
      const a = sample(now);

      // スペクトラム（低音側を広くとった32本）
      const [sc, wc] = ctxs;
      const { w: sw, h: sh } = sizes[0];
      sc.clearRect(0, 0, sw, sh);
      const bw = sw / BARS;
      for (let i = 0; i < BARS; i++) {
        const from = 1 + Math.floor(Math.pow(i / BARS, 2) * (BIN_COUNT * 0.6));
        const to = 1 + Math.floor(Math.pow((i + 1) / BARS, 2) * (BIN_COUNT * 0.6)) + 1;
        let v = 0;
        for (let j = from; j < to; j++) v = Math.max(v, a.freq[j]);
        const bh = (v / 255) * sh;
        sc.fillStyle = v > 235 ? '#adff2f' : '#0a0a0a';
        sc.fillRect(i * bw + 1, sh - bh, bw - 2, bh);
      }

      // 波形
      const { w: ww, h: wh } = sizes[1];
      wc.clearRect(0, 0, ww, wh);
      wc.beginPath();
      const n = a.wave.length;
      for (let i = 0; i < n; i += 4) {
        const x = (i / (n - 1)) * ww;
        const y = wh / 2 + ((a.wave[i] - 128) / 128) * (wh / 2);
        if (i === 0) wc.moveTo(x, y);
        else wc.lineTo(x, y);
      }
      wc.strokeStyle = '#0a0a0a';
      wc.lineWidth = 1;
      wc.stroke();

      // 帯域メーター・拍・BPM はDOMを直接書き換える
      const m = meterRefs.current;
      ['low', 'mid', 'high', 'level'].forEach((k) => {
        if (m[k]) m[k].style.transform = `scaleY(${Math.min(1, a[k] * 1.4)})`;
      });
      if (beatRef.current) beatRef.current.style.opacity = 0.15 + a.beat * 0.85;
      if (bpmRef.current) bpmRef.current.textContent = a.bpm;

      if (animate) raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(resize);
    canvases.forEach((c) => ro.observe(c));
    resize();
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [animate]);

  return (
    <div className="audio-panel">
      <div className="vj-sub">
        <span>Spectrum</span>
        <span>20Hz – 12kHz</span>
      </div>
      <canvas ref={specRef} className="audio-spec" aria-hidden="true" />
      <div className="vj-sub">
        <span>Waveform</span>
      </div>
      <canvas ref={waveRef} className="audio-wave" aria-hidden="true" />
      <div className="audio-meters" aria-hidden="true">
        {['low', 'mid', 'high', 'level'].map((k) => (
          <div key={k} className="audio-meter">
            <div className="audio-meter-track">
              <div className="audio-meter-fill" ref={(el) => (meterRefs.current[k] = el)} />
            </div>
            <span>{k === 'level' ? 'OUT' : k.toUpperCase()}</span>
          </div>
        ))}
        <div className="audio-bpm">
          <span className="audio-beat" ref={beatRef} />
          <span className="audio-bpm-value" ref={bpmRef}>120</span>
          <span>BPM</span>
        </div>
      </div>
    </div>
  );
};

export default AudioPanel;
