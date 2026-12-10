import React, { useEffect, useState } from 'react';
import SpectrumMark from './SpectrumMark';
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
const lastShow = latestShows[0];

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

const sections = [
  { id: 'project', label: 'Project', meta: `${projectsData.length} works`, Panel: ProjectPanel },
  { id: 'about', label: 'About', meta: 'Programmer / VJ / DJ', Panel: AboutPanel },
  { id: 'performance', label: 'Performance', meta: `${allShows.length} shows since ${firstYear}`, Panel: PerformancePanel },
  { id: 'contact', label: 'Contact', meta: 'Instagram / GitHub / Mail', Panel: ContactPanel },
];

const HomePage = () => {
  const [open, setOpen] = useState(null);
  const tokyo = useTokyoTime();

  return (
    <main className="home">
      {/* ヒーロー：左上に肩書き、右上に記号、下にステートメント。どれかの行を開くと畳まれる */}
      <section className={`home-hero ${open ? 'is-collapsed' : ''}`} aria-hidden={open ? true : undefined}>
        <div className="hero-tags">
          <h1 className="hero-name">Black Pomeranian:</h1>
          <ul>
            <li>VJ / Visual system</li>
            <li>Installation</li>
            <li>Web / Game / AI</li>
            <li>DJ</li>
          </ul>
          {/* ライブの読み出し：東京の時刻と直近の出演 */}
          <dl className="hero-readout">
            <div><dt>Tokyo</dt><dd>{tokyo} JST</dd></div>
            <div><dt>Last show</dt><dd>{lastShow.year}.{lastShow.date} {lastShow.title} @ {lastShow.location}</dd></div>
            <div><dt>Tempo</dt><dd>128 BPM</dd></div>
          </dl>
        </div>
        <SpectrumMark className="hero-mark" />
        <div className="hero-statement">
          <p className="hero-statement-jp" lang="ja"><span>音を、</span><span>コードで、</span><span>光にする。</span></p>
          <p className="hero-statement-en" lang="en">Real-time visuals for clubs, installations and the web.</p>
        </div>
        {/* 視覚には表示されないが、検索エンジン・AI・スクリーンリーダーに人物概要を伝える */}
        <p className="visually-hidden">
          Black Pomeranian（ブラックポメラニアン）は東京拠点のVJ / DJ / クリエイティブプログラマー。
          自作VJソフトウェアによる音響解析×リアルタイムレンダリングの映像演出、
          インスタレーション・Web・ゲーム・AI・VRのインタラクティブ開発を行う。
        </p>
      </section>

      {/* 開閉する行 */}
      {sections.map(({ id, label, meta, Panel }) => {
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
                <span className="acc-label">{label}</span>
                <span className="acc-meta">{meta}</span>
                <Mark kind={id} />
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
