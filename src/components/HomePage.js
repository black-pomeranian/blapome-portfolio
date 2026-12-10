import React from 'react';
import { Link } from 'react-router-dom';
import projectsData from '../projects.json';
import homeData from '../home.json';

// ホーム：代表作の写真を大きく1枚ずつ縦に並べる（アーカイブ軸）
// 並べる写真と配置は src/home.json で管理。作品名・年・種別は projects.json から引く
const byUrl = Object.fromEntries(projectsData.map((p) => [p.url, p]));
const works = homeData
  .filter((h) => byUrl[h.url])
  .map((h) => ({ ...byUrl[h.url], ...h, src: `${process.env.PUBLIC_URL}${h.src}` }));

const HomePage = () => {
  return (
    <main className="home">
      {/* 視覚には表示されない見出しと人物概要（検索エンジン・AI・スクリーンリーダー向け） */}
      <h1 className="visually-hidden">Black Pomeranian</h1>
      <p className="visually-hidden">
        Black Pomeranian（ブラックポメラニアン）は東京拠点のVJ / DJ / クリエイティブプログラマー。
        自作VJソフトウェアによる音響解析×リアルタイムレンダリングの映像演出、
        インスタレーション・Web・ゲーム・AI・VRのインタラクティブ開発を行う。
      </p>

      <ul className="home-works">
        {works.map((w, i) => (
          <li key={w.url} className={`home-work home-work--${w.layout || 'full'}`}>
            <Link to={w.url} className="home-work-link" aria-label={`${w.title}（${w.date}）の詳細を見る`}>
              <img
                src={w.src}
                alt={w.alt}
                width={w.width}
                height={w.height}
                loading={i < 2 ? 'eager' : 'lazy'}
                className="home-work-img"
              />
              <span className="home-work-caption">
                <span className="home-work-title">{w.title}</span>
                <span className="home-work-meta">{w.type}<span aria-hidden="true"> / </span>{w.date.slice(0, 4)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="home-index-link">
        <Link to="/project">All projects, by year →</Link>
      </div>
    </main>
  );
};

export default HomePage;
