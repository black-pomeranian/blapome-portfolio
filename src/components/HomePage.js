import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { performanceData } from './Performance';
import projectsData from '../projects.json';

// 出演をすべて新しい順に並べたもの
const allShows = performanceData.flatMap((y) =>
  y.achievements.filter((a) => typeof a === 'object').map((a) => ({ ...a, year: y.year }))
);
// ホームに載せる最新の出演
const latestShows = allShows.slice(0, 8);

const featured = projectsData.slice(0, 4).map((p) => ({ ...p, src: `${process.env.PUBLIC_URL}${p.src}` }));

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ヒーロー右上のモニター：VJソフトのプレビュー画面のように、波形をリアルタイムに描く。
   マウスの横位置で周波数、縦位置で振幅が変わる */
const SignalMonitor = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let w = 0;
    let h = 0;
    const pointer = { x: 0.35, y: 0.5, tx: 0.35, ty: 0.5 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e) => {
      pointer.tx = e.clientX / window.innerWidth;
      pointer.ty = e.clientY / window.innerHeight;
    };

    const draw = (t) => {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      ctx.clearRect(0, 0, w, h);

      const mid = h / 2;
      const freq = 1.5 + pointer.x * 6;
      const amp = (0.15 + (1 - pointer.y) * 0.3) * h;
      const time = t / 1000;
      // 120BPM の拍で振幅が少し跳ねる
      const beat = Math.pow(1 - ((time * 2) % 1), 3);

      // 3本の波を重ねる（奥の2本は薄く）
      const layers = [
        { alpha: 0.18, phase: 0.9, scale: 0.6 },
        { alpha: 0.35, phase: 0.45, scale: 0.8 },
        { alpha: 1, phase: 0, scale: 1 },
      ];
      layers.forEach(({ alpha, phase, scale }) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const u = x / w;
          const env = Math.sin(Math.PI * u); // 両端は0に収束
          const y =
            Math.sin(u * Math.PI * 2 * freq + time * 2.2 + phase) * 0.7 +
            Math.sin(u * Math.PI * 2 * freq * 2.7 - time * 3.1 + phase) * 0.22 +
            Math.sin(u * Math.PI * 2 * freq * 6.3 + time * 5.3) * 0.08;
          const py = mid + y * amp * env * scale * (0.85 + beat * 0.25);
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.strokeStyle = `rgba(10, 10, 10, ${alpha})`;
        ctx.lineWidth = alpha === 1 ? 1.5 : 1;
        ctx.stroke();
      });

      // 走査線の位置を示す点（アクセント色）
      const sx = ((time * 0.25) % 1) * w;
      const su = sx / w;
      const sy =
        mid +
        (Math.sin(su * Math.PI * 2 * freq + time * 2.2) * 0.7 +
          Math.sin(su * Math.PI * 2 * freq * 2.7 - time * 3.1) * 0.22 +
          Math.sin(su * Math.PI * 2 * freq * 6.3 + time * 5.3) * 0.08) *
          amp *
          Math.sin(Math.PI * su) *
          (0.85 + beat * 0.25);
      ctx.fillStyle = '#adff2f';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);
    if (reduceMotion()) draw(0);
    else raf = requestAnimationFrame(draw);
    if (reduceMotion()) cancelAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <figure className="monitor" aria-hidden="true">
      <div className="monitor-bar">
        <span>OUT 1</span>
        <span className="monitor-live">● LIVE</span>
      </div>
      <div className="monitor-screen">
        <canvas ref={canvasRef} />
      </div>
      <div className="monitor-bar">
        <span>120 BPM</span>
        <span>1920 × 1080</span>
      </div>
    </figure>
  );
};

/* ページを開いてからのタイムコード（時:分:秒:フレーム 30fps） */
const Timecode = () => {
  const ref = useRef(null);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const pad = (n) => String(n).padStart(2, '0');
    const tick = (now) => {
      const f = Math.floor(((now - start) / 1000) * 30);
      const ff = f % 30;
      const s = Math.floor(f / 30);
      if (ref.current) {
        ref.current.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(ff)}`;
      }
      raf = requestAnimationFrame(tick);
    };
    if (!reduceMotion()) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <span ref={ref} className="tc">00:00:00:00</span>;
};

/* 行の右端のレベルメーター。開いている行・ホバー中の行だけが振れる */
const Meter = () => (
  <span className="meter" aria-hidden="true">
    {Array.from({ length: 10 }, (_, i) => (
      <i key={i} style={{ '--d': `${(i * 137) % 600}ms`, '--h': `${30 + ((i * 53) % 70)}%` }} />
    ))}
  </span>
);

const ProjectPanel = () => (
  <div className="panel-works">
    {featured.map(({ src, alt, title, url }, i) => (
      <Link key={url} to={url} className={`work work-${i + 1}`}>
        <img src={src} alt={alt} loading="lazy" />
        <span className="work-title">
          <span className="work-no">{String(i + 1).padStart(2, '0')}</span>
          {title}
        </span>
      </Link>
    ))}
    <Link to="/project" className="panel-more work-more">All projects →</Link>
  </div>
);

const AboutPanel = () => (
  <div className="panel-about">
    <p className="about-lead" lang="ja">
      Black Pomeranian は、認知科学の研究、プログラミングの経験、クラブカルチャーからの影響を基盤に活動するプログラマ / VJ / DJ。
      インスタレーションを中心に、視覚に関わるものを横断的に制作している。
    </p>
    <div className="about-cols">
      <div className="about-col">
        <h3>Installation / Web / Game</h3>
        <p lang="ja">
          インスタレーションを中心に、ゲーム、Web、AI、VR、映像など、視覚に関連するものを横断的に制作。
          コードを中心としつつも、3DCG、実写、生成AIなどあらゆるツールを使用。
        </p>
      </div>
      <div className="about-col">
        <h3>VJ</h3>
        <p lang="ja">
          自作のVJソフトを用いて都内のアンダーグラウンドなクラブやライブハウスで活動。
          音響解析の結果をその場で映像に反映するリアルタイムレンダリングの手法を主に用いている。
        </p>
      </div>
      <div className="about-col">
        <h3>DJ</h3>
        <p lang="ja">
          暗く反復的なテクノの影響を強く受けつつも、ベースミュージックやレフトフィールド、ハウスなどジャンルレスにミックス。
        </p>
        <Link to="/about" className="panel-more">Profile →</Link>
      </div>
    </div>
  </div>
);

const PerformancePanel = () => (
  <div className="panel-perf">
    <ul className="perf-list">
      {latestShows.map(({ role, date, title, location, year }, i) => (
        <li key={i} className="perf-row">
          <time className="perf-date" dateTime={`${year}-${date.replace('.', '-')}`}>{year}.{date}</time>
          <span className="perf-role">{role}</span>
          <span className="perf-title">{title}</span>
          <span className="perf-venue">{location}</span>
        </li>
      ))}
    </ul>
    <Link to="/performance" className="panel-more">All shows →</Link>
  </div>
);

const contacts = [
  { label: 'Instagram', value: '@_black_pomeranian', href: 'https://www.instagram.com/_black_pomeranian/' },
  { label: 'GitHub', value: 'black-pomeranian', href: 'https://github.com/black-pomeranian' },
  { label: 'Mail', value: 'info@black-pomeranian.com', href: 'mailto:info@black-pomeranian.com' },
];

const ContactPanel = () => (
  <address className="panel-contact">
    {contacts.map(({ label, value, href }) => (
      <a
        key={label}
        href={href}
        className="contact-cell"
        {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        <span className="contact-label">{label}</span>
        <span className="contact-value">{value}</span>
      </a>
    ))}
  </address>
);

// 行の左はミキサーのチャンネル番号、右は中身の数
const sections = [
  { id: 'project', ch: 'CH.1', label: 'Project', meta: `${projectsData.length} works`, Panel: ProjectPanel },
  { id: 'about', ch: 'CH.2', label: 'About', meta: 'Tokyo, JP', Panel: AboutPanel },
  { id: 'performance', ch: 'CH.3', label: 'Performance', meta: `${allShows.length} shows`, Panel: PerformancePanel },
  { id: 'contact', ch: 'CH.4', label: 'Contact', meta: `${contacts.length} links`, Panel: ContactPanel },
];

const HomePage = () => {
  const [open, setOpen] = useState(null);

  return (
    <main className="home">
      {/* ヒーロー：左上に肩書き、右上に波形モニター、下にステートメント。どれかの行を開くと畳まれる */}
      <section className={`home-hero ${open ? 'is-collapsed' : ''}`} aria-hidden={open ? true : undefined}>
        <div className="hero-top">
          <div className="hero-tags">
            <h1 className="hero-name">Black Pomeranian:</h1>
            <ul>
              <li><span className="hero-idx">A</span>VJ / Visual system</li>
              <li><span className="hero-idx">B</span>Installation</li>
              <li><span className="hero-idx">C</span>Web / Game / AI</li>
              <li><span className="hero-idx">D</span>DJ</li>
            </ul>
          </div>
          <SignalMonitor />
        </div>
        <div className="hero-bottom">
          <p className="hero-statement">
            Code, sound &amp; light —<br />
            <mark className="hl">real-time</mark> visuals for clubs, installations and the web
          </p>
          <dl className="hero-hud">
            <div><dt>TC</dt><dd><Timecode /></dd></div>
            <div><dt>LOC</dt><dd>35.68°N 139.69°E</dd></div>
            <div><dt>BASE</dt><dd>Tokyo</dd></div>
          </dl>
        </div>
        {/* 視覚には表示されないが、検索エンジン・AI・スクリーンリーダーに人物概要を伝える */}
        <p className="visually-hidden">
          Black Pomeranian（ブラックポメラニアン）は東京拠点のVJ / DJ / クリエイティブプログラマー。
          自作VJソフトウェアによる音響解析×リアルタイムレンダリングの映像演出、
          インスタレーション・Web・ゲーム・AI・VRのインタラクティブ開発を行う。
        </p>
      </section>

      {/* 開閉する行（ミキサーのチャンネルのように並べる） */}
      {sections.map(({ id, ch, label, meta, Panel }) => {
        const isOpen = open === id;
        return (
          <section key={id} className={`acc ${isOpen ? 'is-open' : ''}`}>
            <h2 className="acc-head">
              <button
                type="button"
                className="acc-row"
                aria-expanded={isOpen}
                aria-controls={`panel-${id}`}
                onClick={() => setOpen(isOpen ? null : id)}
              >
                <span className="acc-ch">{ch}</span>
                <span className="acc-label">{label}</span>
                <span className="acc-meta">{meta}</span>
                <Meter />
              </button>
            </h2>
            <div id={`panel-${id}`} className="acc-panel" hidden={!isOpen}>
              <Panel />
            </div>
          </section>
        );
      })}
    </main>
  );
};

export default HomePage;
