import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import ProjectGrid from './ProjectGrid';
import projectsData from '../projects.json';

const GENRES = ['System', 'Video', 'Installation', 'Web', 'Graphic'];
const counts = Object.fromEntries(
  GENRES.map((g) => [g, projectsData.filter((p) => (p.genres || []).includes(g)).length])
);

function Projects() {
  // 選択中のジャンル（空 = All）。複数選択可、All を押すと全解除
  const [selected, setSelected] = useState([]);

  const toggle = (genre) => {
    setSelected((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  // 選んだジャンルのどれかに当てはまる作品を表示
  const items = selected.length
    ? projectsData.filter((p) => (p.genres || []).some((g) => selected.includes(g)))
    : projectsData;

  return (
    <main className="container project-index">
      {/* 視覚には表示されないページ見出し（検索エンジン・AI・スクリーンリーダー向け） */}
      <h1 className="visually-hidden">Projects — Black Pomeranian の制作実績（VJシステム・インスタレーション・Web・ゲーム・AI・映像）</h1>

      {/* ジャンルの絞り込み（最初はメニューと画像の間、スクロールするとメニューの下に貼り付く） */}
      <nav className="genre-bar" aria-label="ジャンルで絞り込む">
        <button
          type="button"
          className={`genre-btn${selected.length === 0 ? ' is-active' : ''}`}
          aria-pressed={selected.length === 0}
          onClick={() => setSelected([])}
        >
          All<sup className="genre-count">{projectsData.length}</sup>
        </button>
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            className={`genre-btn${selected.includes(g) ? ' is-active' : ''}`}
            aria-pressed={selected.includes(g)}
            onClick={() => toggle(g)}
          >
            {g}<sup className="genre-count">{counts[g]}</sup>
          </button>
        ))}
      </nav>

      {/* 絞り込みが変わるたびにフェードインをやり直す */}
      <ProjectGrid key={selected.join(',') || 'all'} items={items} fullWidth />
      {items.length === 0 && <p className="genre-empty">該当する作品はありません</p>}
    </main>
  );
}

export default Projects;
