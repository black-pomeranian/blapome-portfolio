import React from "react";
import { Link, NavLink } from "react-router-dom";

// 上部メニュー：細い黒帯にロゴと項目を均等配置（PC・スマホ共通、ハンバーガーメニューなし）
const Header = () => {
  return (
    <header className="header">
      <div className="header-area">
        <Link to="/" className="title" aria-label="Black Pomeranian（ブラックポメラニアン）ホームへ戻る">
          {/* 装飾文字（Mathematical Fraktur）はスクリーンリーダー・検索エンジンが読めないため aria-hidden とし、名前は Link の aria-label で提供する */}
          <h3 className="header-title" aria-hidden="true"><span style={{ whiteSpace: 'nowrap' }}>𝔅𝔩𝔞𝔠𝔨 𝔓𝔬𝔪𝔢𝔯𝔞𝔫𝔦𝔞𝔫</span></h3>
        </Link>
        <nav id="global-nav" className="nav" aria-label="サイト内ナビゲーション">
          <ul>
            <li>
              <NavLink to="/about" className="header-link">About</NavLink>
            </li>
            <li>
              <NavLink to="/project" className="header-link">Project</NavLink>
            </li>
            <li>
              <NavLink to="/gallery" className="header-link">Gallery</NavLink>
            </li>
            <li>
              <NavLink to="/performance" className="header-link">Performance</NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
