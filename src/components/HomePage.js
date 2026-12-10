import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createAudioEngine } from './vj/audioEngine';
import OutputCanvas from './vj/OutputCanvas';
import Scope from './vj/Scope';
import { Link } from 'react-router-dom';
import { performanceData } from './Performance';
import projectsData from '../projects.json';

// ホームに載せる最新の出演（年をまたいで新しい順に）
const latestShows = performanceData
  .flatMap((y) => y.achievements.filter((a) => typeof a === 'object').map((a) => ({ ...a, year: y.year })))
  .slice(0, 8);

const featured = projectsData.slice(0, 4).map((p) => ({ ...p, src: `${process.env.PUBLIC_URL}${p.src}` }));

/* 行の右端に置く小さな記号（幾何学図形） */
const Mark = ({ kind }) => {
  const shapes = {
    project: (
      <>
        <circle cx="12" cy="8" r="7" />
        <rect x="3" y="19" width="18" height="3" />
      </>
    ),
    about: (
      <>
        <circle cx="7" cy="7" r="5" />
        <circle cx="17" cy="7" r="5" />
        <circle cx="7" cy="17" r="5" />
        <circle cx="17" cy="17" r="5" />
      </>
    ),
    performance: (
      <>
        <rect x="2" y="3" width="9" height="18" />
        <path d="M13 3 A9 9 0 0 1 13 21 Z" />
      </>
    ),
    contact: (
      <>
        <rect x="3" y="2" width="18" height="3" />
        <circle cx="12" cy="15" r="7" />
      </>
    ),
  };
  return (
    <svg className="acc-mark" viewBox="0 0 24 24" aria-hidden="true">
      {shapes[kind]}
    </svg>
  );
};

const allShows = performanceData.flatMap((y) => y.achievements.filter((a) => typeof a === 'object'));
const firstYear = performanceData[performanceData.length - 1].year;

/* 東京の現在時刻（秒まで） */
const useTokyoTime = () => {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date());
  const [now, setNow] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setNow(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
};

const ProjectPanel = () => (
  <div className="panel-works">
    {featured.map(({ src, alt, title, url }, i) => (
      <Link key={url} to={url} className={`work work-${i + 1}`}>
        <img src={src} alt={alt} loading="lazy" />
        <span className="work-title">{title}</span>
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

// 各レイヤーに並べるクリップ（VJソフトのクリップスロットに見立てる）
const clipsFor = {
  project: projectsData.slice(0, 8).map((p) => ({ key: p.url, to: p.url, img: `${process.env.PUBLIC_URL}${p.src}`, title: p.title })),
  about: [
    { key: 'profile', to: '/about', img: `${process.env.PUBLIC_URL}/images/profile.png`, title: 'Profile' },
    { key: 'vj', to: '/about', big: 'VJ', title: 'Visual system' },
    { key: 'dj', to: '/about', big: 'DJ', title: 'Techno / Bass' },
    { key: 'code', to: '/about', big: '{ }', title: 'Code / Installation' },
  ],
  performance: latestShows.slice(0, 6).map((sh, i) => ({ key: `show-${i}`, to: '/performance', big: sh.date, title: `${sh.title} @ ${sh.location}` })),
  contact: [
    { key: 'ig', href: 'https://www.instagram.com/_black_pomeranian/', big: 'IG', title: '@_black_pomeranian' },
    { key: 'gh', href: 'https://github.com/black-pomeranian', big: 'GH', title: 'black-pomeranian' },
    { key: 'mail', href: 'mailto:info@black-pomeranian.com', big: '@', title: 'info@black-pomeranian.com' },
  ],
};

const Clip = ({ to, href, img, big, title }) => {
  const inner = (
    <>
      <span className="clip-thumb">
        {img ? <img src={img} alt="" loading="lazy" /> : <span className="clip-big">{big}</span>}
      </span>
      <span className="clip-title">{title}</span>
    </>
  );
  if (href) {
    return (
      <a className="clip" href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {inner}
      </a>
    );
  }
  return <Link className="clip" to={to}>{inner}</Link>;
};

const sections = [
  { id: 'project', label: 'Project', meta: `${projectsData.length} works`, band: '--low', Panel: ProjectPanel },
  { id: 'about', label: 'About', meta: 'Programmer / VJ / DJ', band: '--mid', Panel: AboutPanel },
  { id: 'performance', label: 'Performance', meta: `${allShows.length} shows since ${firstYear}`, band: '--high', Panel: PerformancePanel },
  { id: 'contact', label: 'Contact', meta: 'Instagram / GitHub / Mail', band: '--lv', Panel: ContactPanel },
];

const HomePage = () => {
  const [open, setOpen] = useState(null);
  const tokyo = useTokyoTime();
  const engine = useMemo(() => createAudioEngine(), []);
  const [mic, setMic] = useState('off'); // off | on | blocked
  const [params, setParams] = useState({ mode: 'lines', density: 0.5, flash: true });
  const [gain, setGain] = useState(1);
  const homeRef = useRef(null);
  const bpmRef = useRef(null);

  // 毎フレーム解析して、メーター用の CSS 変数を書き込む（React の再描画はしない）
  useEffect(() => {
    let raf = 0;
    const loop = (t) => {
      engine.update(t);
      const s = engine.state;
      const el = homeRef.current;
      if (el) {
        el.style.setProperty('--lv', Math.min(1, s.level).toFixed(3));
        el.style.setProperty('--low', Math.min(1, s.low).toFixed(3));
        el.style.setProperty('--mid', Math.min(1, s.mid * 1.6).toFixed(3));
        el.style.setProperty('--high', Math.min(1, s.high * 2.2).toFixed(3));
        el.style.setProperty('--beat', s.beat.toFixed(3));
      }
      if (bpmRef.current) bpmRef.current.textContent = String(s.bpm);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      engine.stopMic();
    };
  }, [engine]);

  useEffect(() => {
    engine.state.gain = gain;
  }, [engine, gain]);

  const toggleMic = async () => {
    if (mic === 'on') {
      engine.stopMic();
      setMic('off');
      return;
    }
    try {
      await engine.startMic();
      setMic('on');
    } catch (e) {
      setMic('blocked');
    }
  };

  const set = (k, v) => setParams((p) => ({ ...p, [k]: v }));

  return (
    <main className="home" ref={homeRef}>
      {/* ヒーロー：VJソフトの画面。背景は音に反応する出力映像、その上に入力・プレビュー・出力設定のパネル */}
      <section className={`home-hero vj ${open ? 'is-collapsed' : ''}`} aria-label="Audio reactive visual">
        <OutputCanvas engine={engine} params={params} />

        <div className="vj-top">
          <div className="vj-panel vj-id">
            <h1 className="hero-name">Black Pomeranian</h1>
            <p className="vj-roles">VJ / Visual system · Installation · Web / Game / AI · DJ</p>
            <p className="vj-small">Tokyo {tokyo} JST</p>
          </div>

          {/* 右上のラック：FFT ｜ Audio in、Audio in の下に Output */}
          <div className="vj-rack">
          <div className="vj-panel vj-scope">
            <div className="vj-head"><span>FFT</span><span>128 bins</span></div>
            <Scope engine={engine} />
          </div>
          <div className="vj-panel vj-audio">
            <div className="vj-head">
              <span>Audio in</span>
              <span className={`vj-src ${mic === 'on' ? 'is-live' : ''}`}>{mic === 'on' ? 'Mic' : 'Demo signal'}</span>
            </div>
            <button type="button" className={`vj-btn vj-mic ${mic === 'on' ? 'is-on' : ''}`} onClick={toggleMic} aria-pressed={mic === 'on'}>
              {mic === 'on' ? '■ Mic off' : '● Mic on'}
            </button>
            {mic === 'blocked' && <p className="vj-small vj-warn">マイクが許可されませんでした</p>}
            <div className="vj-meters">
              {[['Level', '--lv'], ['Low', '--low'], ['Mid', '--mid'], ['High', '--high']].map(([name, v]) => (
                <div key={name} className="vj-meter-row">
                  <span>{name}</span>
                  <span className="vj-meter"><i style={{ transform: `scaleX(var(${v}, 0))` }} /></span>
                </div>
              ))}
            </div>
            <div className="vj-beat">
              <span className="vj-lamp" aria-hidden="true" />
              <span>Beat</span>
              <span className="vj-bpm"><span ref={bpmRef}>120</span> BPM</span>
            </div>
            <label className="vj-slider">
              <span>Gain</span>
              <input type="range" min="0.5" max="4" step="0.1" value={gain} onChange={(e) => setGain(Number(e.target.value))} disabled={mic !== 'on'} />
            </label>
          </div>
          <div className="vj-panel vj-params">
            <div className="vj-head"><span>Output</span><span>Layer 1</span></div>
            <div className="vj-modes" role="group" aria-label="Mode">
              {['lines', 'bars', 'rings'].map((m) => (
                <button key={m} type="button" className={`vj-btn ${params.mode === m ? 'is-on' : ''}`} aria-pressed={params.mode === m} onClick={() => set('mode', m)}>
                  {m}
                </button>
              ))}
            </div>
            <label className="vj-slider">
              <span>Density</span>
              <input type="range" min="0" max="1" step="0.01" value={params.density} onChange={(e) => set('density', Number(e.target.value))} />
            </label>
            <button type="button" className={`vj-btn vj-wide ${params.flash ? 'is-on' : ''}`} aria-pressed={params.flash} onClick={() => set('flash', !params.flash)}>
              Beat flash
            </button>
          </div>
          </div>
        </div>

        {/* 視覚には表示されないが、検索エンジン・AI・スクリーンリーダーに人物概要を伝える */}
        <p className="visually-hidden">
          Black Pomeranian（ブラックポメラニアン）は東京拠点のVJ / DJ / クリエイティブプログラマー。
          自作VJソフトウェアによる音響解析×リアルタイムレンダリングの映像演出、
          インスタレーション・Web・ゲーム・AI・VRのインタラクティブ開発を行う。
        </p>
      </section>

      {/* 開閉する行 */}
      {sections.map(({ id, label, meta, band, Panel }) => {
        const isOpen = open === id;
        return (
          <section key={id} className={`acc ${isOpen ? 'is-open' : ''}`}>
            {/* レイヤー：左に名前（押すと開く）、中央にクリップ、右にメーター */}
            <div className="layer">
              <h2 className="acc-head">
                <button
                  type="button"
                  className="layer-head"
                  aria-expanded={isOpen}
                  aria-controls={`panel-${id}`}
                  onClick={() => setOpen(isOpen ? null : id)}
                >
                  <span className="layer-top">
                    <span className="acc-label">{label}</span>
                    <Mark kind={id} />
                  </span>
                  <span className="acc-meta">{meta}</span>
                  <span className="layer-toggle">{isOpen ? '▼ Close' : '▶ Open'}</span>
                </button>
              </h2>
              <div className="layer-clips">
                {clipsFor[id].map(({ key, ...c }) => <Clip key={key} {...c} />)}
              </div>
              <div className="layer-out" aria-hidden="true">
                <span className="layer-fader"><i style={{ transform: `scaleY(var(${band}, 0))` }} /></span>
              </div>
            </div>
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
