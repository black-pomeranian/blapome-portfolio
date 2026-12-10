import React, { useEffect, useRef, useState } from 'react';
import { Row, Col } from 'react-bootstrap';
import projectsData from '../projects.json';
import { Link } from 'react-router-dom';
import GlitchCanvas from './GlitchCanvas';

// 1枚のカード。選択中（ホバー・フォーカス・スマホで画面中央）は画像にグリッチがかかる
function ProjectCard({ image, active, onActive }) {
  const imgRef = useRef(null);
  return (
    <Link
      to={image.url}
      className={`project-card${active ? ' is-active' : ''}`}
      aria-label={`プロジェクト「${image.title}」の詳細を見る`}
      onMouseEnter={() => onActive(true)}
      onMouseLeave={() => onActive(false)}
      onFocus={() => onActive(true)}
      onBlur={() => onActive(false)}
    >
      <div className="image-overlay-container card-aspect-ratio">
        <img ref={imgRef} src={image.src} alt={image.alt} className="img-fluid img-rounded" loading="lazy" />
        <GlitchCanvas imgRef={imgRef} active={active} />
        <div className="image-overlay" aria-hidden="true"></div>
      </div>
      <div className="project-meta">
        <p className="project-title">{image.title}</p>
      </div>
    </Link>
  );
}

// プロジェクトのカード一覧（Project ページとホームのダイジェストで共用）
// limit を渡すと先頭（最新）から指定件数だけ表示する。fullWidth で親の幅いっぱいに並べる
// items を渡すとその一覧を表示（Project ページのジャンル絞り込み用）
function ProjectGrid({ limit, fullWidth = false, items }) {
  const source = items || projectsData;
  const projects = (limit ? source.slice(0, limit) : source).map(img => ({
    ...img,
    src: `${process.env.PUBLIC_URL}${img.src}`
  }));

  const itemRefs = useRef([]);
  const [activeIdx, setActiveIdx] = useState(-1);

  useEffect(() => {
    itemRefs.current = itemRefs.current.slice(0, projects.length);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    // ホバーできない端末（スマホ）では、画面中央に来たカードだけ色を戻す
    let centerObserver;
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
      centerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const idx = itemRefs.current.indexOf(entry.target);
            if (entry.isIntersecting) setActiveIdx(idx);
            else setActiveIdx((cur) => (cur === idx ? -1 : cur));
          });
        },
        { rootMargin: '-45% 0px -45% 0px' }
      );
      itemRefs.current.forEach((el) => {
        if (el) centerObserver.observe(el);
      });
    }

    return () => {
      observer.disconnect();
      if (centerObserver) centerObserver.disconnect();
    };
  }, [projects.length]);

  return (
    <Row as="ul" className="gx-4 gy-4 justify-content-center" style={{ listStyle: 'none', paddingLeft: 0, marginBottom: 0 }}>
      {projects.map((image, index) => (
        <Col
          as="li"
          xs={fullWidth ? 12 : 10}
          sm={fullWidth ? 12 : 10}
          md={fullWidth ? 6 : 5}
          key={index}
          className="mb-4 fade-item"
          ref={(el) => (itemRefs.current[index] = el)}
        >
          <ProjectCard
            image={image}
            active={activeIdx === index}
            onActive={(on) => setActiveIdx((cur) => (on ? index : cur === index ? -1 : cur))}
          />
        </Col>
      ))}
    </Row>
  );
}

export default ProjectGrid;
