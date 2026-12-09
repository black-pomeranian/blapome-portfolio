import React from "react";
import { Link, NavLink } from "react-router-dom";

// 下帯に流す連絡先
const contacts = [
  { label: "Instagram", value: "@_black_pomeranian", href: "https://www.instagram.com/_black_pomeranian/" },
  { label: "GitHub", value: "black-pomeranian", href: "https://github.com/black-pomeranian" },
  { label: "Mail", value: "info@black-pomeranian.com", href: "mailto:info@black-pomeranian.com" },
];

const ContactGroup = ({ hidden }) => (
  <ul className="marquee-group" aria-hidden={hidden || undefined}>
    <li className="marquee-item marquee-head">Contact</li>
    {contacts.map(({ label, value, href }) => (
      <li key={label} className="marquee-item">
        <a
          href={href}
          tabIndex={hidden ? -1 : undefined}
          {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          <span className="marquee-label">{label}</span>
          {value}
        </a>
      </li>
    ))}
  </ul>
);

const Header = () => {
  return (
    <>
      {/* 上の帯：メニュー（語を帯の幅いっぱいに散らして置く） */}
      <header className="band band-top">
        <Link to="/" className="band-logo" aria-label="Black Pomeranian（ブラックポメラニアン）ホームへ戻る">
          {/* 装飾文字（Mathematical Fraktur）はスクリーンリーダー・検索エンジンが読めないため aria-hidden とし、名前は Link の aria-label で提供する */}
          <span className="header-title" aria-hidden="true">𝔅𝔩𝔞𝔠𝔨 𝔓𝔬𝔪𝔢𝔯𝔞𝔫𝔦𝔞𝔫</span>
        </Link>
        <nav id="global-nav" className="band-nav" aria-label="サイト内ナビゲーション">
          <NavLink to="/about" className="header-link">About</NavLink>
          <NavLink to="/project" className="header-link">Project</NavLink>
          <NavLink to="/performance" className="header-link">Performance</NavLink>
        </nav>
      </header>

      {/* 画面の角に置く細い十字線と座標（装飾） */}
      <div className="frame-deco" aria-hidden="true">
        <div className="cross cross-tr">
          <span className="cross-v" />
          <span className="cross-h" />
          <span className="cross-coord">35° 41' 22.2" N 139° 41' 30.1" E</span>
        </div>
        <div className="cross cross-bl">
          <span className="cross-v" />
          <span className="cross-h" />
          <span className="cross-coord">35° 41' 22.2" N 139° 41' 30.1" E</span>
        </div>
      </div>

      {/* 下の帯：Contact のリンクが右から左へ流れる */}
      <footer className="band band-bottom">
        <div className="marquee">
          <div className="marquee-track">
            <ContactGroup />
            <ContactGroup hidden />
            <ContactGroup hidden />
            <ContactGroup hidden />
          </div>
        </div>
      </footer>
    </>
  );
};

export default Header;
