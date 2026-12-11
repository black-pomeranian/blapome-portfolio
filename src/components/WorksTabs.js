import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import projectsData from '../projects.json';

// TOP 用の Works：ファイルのタブを重ねたような一覧。タブをクリックするとその作品が開いて画像が見える
// 開いている作品のタイトルか画像をクリックすると作品ページへ
function WorksTabs({ limit = 8 }) {
  const items = projectsData.slice(0, limit);
  const [open, setOpen] = useState(0);
  const navigate = useNavigate();

  return (
    <ul className="wtabs">
      {items.map((p, i) => {
        const isOpen = i === open;
        return (
          <li
            key={p.url}
            className={`wtab${isOpen ? ' is-open' : ''}`}
            style={{ zIndex: i + 1 }}
          >
            <button
              type="button"
              className="wtab-head"
              aria-expanded={isOpen}
              onClick={() => (isOpen ? navigate(p.url) : setOpen(i))}
            >
              <span className="wtab-label">{(p.genres || []).join(' / ')}</span>
              <span className="wtab-title">{p.title}</span>
            </button>
            <div className="wtab-body" aria-hidden={!isOpen}>
              <div className="wtab-body-inner">
                <Link to={p.url} className="wtab-link" tabIndex={isOpen ? 0 : -1} aria-label={`${p.title} の詳細を見る`}>
                  <img src={`${process.env.PUBLIC_URL}${p.src}`} alt={p.alt} loading="lazy" />
                  <span className="wtab-more">View →</span>
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default WorksTabs;
