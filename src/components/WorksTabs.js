import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import projectsData from '../projects.json';

// TOP 用の Works：白いタブ付きフォルダ。タブにマウスを乗せると（スマホはタップで）その作品に切り替わる
// フォルダの中の KV かタイトルをクリックすると作品ページへ
function WorksTabs({ limit = 8 }) {
  const items = projectsData.slice(0, limit);
  const [open, setOpen] = useState(0);
  const p = items[open];
  const num = (i) => String(i + 1).padStart(2, '0');

  return (
    <div className="wfolder">
      <div className="wfolder-tabs" role="tablist" aria-label="Works">
        {items.map((it, i) => (
          <button
            key={it.url}
            type="button"
            role="tab"
            aria-selected={i === open}
            className={`wfolder-tab${i === open ? ' is-active' : ''}`}
            style={{ zIndex: i === open ? 20 : items.length - i }}
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            onClick={() => setOpen(i)}
          >
            <span className="wfolder-tab-num">{num(i)}</span>
            <span className="wfolder-tab-title">{it.title}</span>
          </button>
        ))}
      </div>
      <div className="wfolder-panel" role="tabpanel">
        <Link to={p.url} className="wfolder-head">
          <span>{num(open)}</span>
          <span className="wfolder-title">{p.title}</span>
          <span className="wfolder-more">View →</span>
        </Link>
        <Link to={p.url} className="wfolder-kv" aria-label={`${p.title} の詳細を見る`}>
          {items.map((it, i) => (
            <img
              key={it.url}
              src={`${process.env.PUBLIC_URL}${it.src}`}
              alt={i === open ? it.alt : ''}
              className={i === open ? 'is-on' : ''}
              loading="lazy"
            />
          ))}
        </Link>
      </div>
    </div>
  );
}

export default WorksTabs;
