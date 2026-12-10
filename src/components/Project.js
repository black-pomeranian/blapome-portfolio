import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import projectsData from '../projects.json';

// /project：年表。日付（YYYY.MM）の新しい順に、年ごとに区切って罫線で並べる
const sorted = [...projectsData].sort((a, b) => b.date.localeCompare(a.date));
const years = sorted.reduce((acc, p) => {
  const y = p.date.slice(0, 4);
  (acc[y] = acc[y] || []).push(p);
  return acc;
}, {});
const yearKeys = Object.keys(years).sort((a, b) => b.localeCompare(a));

function Projects() {
  // ホバー中の作品のサムネイルを右側に出す（PCのみ。スマホでは非表示）
  const [preview, setPreview] = useState(null);

  return (
    <main className="index-page">
      <h1 className="visually-hidden">Projects — Black Pomeranian の制作実績（VJシステム・インスタレーション・Web・ゲーム・AI・映像）の年表</h1>

      <div className="index-inner">
        <div className="index-cols" aria-hidden="true">
          <span>Date</span>
          <span>Title</span>
          <span>Type</span>
        </div>

        {yearKeys.map((y) => (
          <section key={y} className="index-year" aria-labelledby={`y${y}`}>
            <h2 id={`y${y}`} className="index-year-head">{y}</h2>
            <ul className="index-list">
              {years[y].map((p) => (
                <li key={p.url}>
                  <Link
                    to={p.url}
                    className="index-row"
                    onMouseEnter={() => setPreview(p)}
                    onMouseLeave={() => setPreview(null)}
                    onFocus={() => setPreview(p)}
                    onBlur={() => setPreview(null)}
                  >
                    <time className="index-date" dateTime={p.date.replace('.', '-')}>{p.date}</time>
                    <span className="index-title">{p.title}</span>
                    <span className="index-type">{p.type}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {preview && (
        <div className="index-preview" aria-hidden="true">
          <img src={`${process.env.PUBLIC_URL}${preview.src}`} alt="" />
        </div>
      )}
    </main>
  );
}

export default Projects;
