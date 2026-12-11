import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import projectsData from '../projects.json';

// TOP 用の Works：作品の KV を画面幅いっぱいに、ファイルのタブのように重ねた一覧
// マウスの縦位置に合わせて、その位置の作品が自動で開く（スマホはタップで開く）
// 開いている作品をクリックすると作品ページへ
function WorksTabs({ limit = 8 }) {
  const items = projectsData.slice(0, limit);
  const n = items.length;
  const [open, setOpen] = useState(0);
  const listRef = useRef(null);
  const navigate = useNavigate();

  // 帯全体の高さに対するマウスの位置で決める（開閉で並びが動いても切り替わりがぶれない）
  const onMouseMove = (e) => {
    const r = listRef.current.getBoundingClientRect();
    const t = (e.clientY - r.top) / r.height;
    const i = Math.max(0, Math.min(n - 1, Math.floor(t * n)));
    if (i !== open) setOpen(i);
  };

  return (
    <ul className="wtabs" ref={listRef} onMouseMove={onMouseMove}>
      {items.map((p, i) => {
        const isOpen = i === open;
        return (
          <li key={p.url} className={`wtab${isOpen ? ' is-open' : ''}`} style={{ zIndex: i + 1 }}>
            <button
              type="button"
              className="wtab-btn"
              aria-expanded={isOpen}
              aria-label={isOpen ? `${p.title} の詳細を見る` : `${p.title} を開く`}
              onClick={() => (isOpen ? navigate(p.url) : setOpen(i))}
              onFocus={() => setOpen(i)}
            >
              <img src={`${process.env.PUBLIC_URL}${p.src}`} alt={p.alt} loading="lazy" />
              <span className="wtab-title">{p.title}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default WorksTabs;
