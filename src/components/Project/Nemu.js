import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const Nemu = () => {
  return (
    <main className="container">
      <article className='project'>
        {/* タイトル */}
        <header className="row mb-4 justify-content-center">
          <div className="col-12 col-md-8">
            <h1 className="project-title text-left">Nemu</h1>
            <p className="text-left date"><time dateTime="2026-12">2026.12</time></p>
          </div>
        </header>

        {/* 画像 */}
        <section className="row mb-4 justify-content-center" aria-label="作品ギャラリー">
          <div className="col-12 col-md-8">
            <img src={`${process.env.PUBLIC_URL}/images/Nemu/banner.jpg`} alt="Nemuのチャンネルバナー。溶けるようなタイポグラフィ" className="img-fluid d-block mx-auto py-1" />
          </div>
          <div className="col-12 col-md-8">
            <img src={`${process.env.PUBLIC_URL}/images/Nemu/icon.png`} alt="Nemuのチャンネルアイコン" className="img-fluid small-image d-block mx-auto py-1" />
          </div>
        </section>

        {/* 説明 */}
        <section className="row justify-content-center" aria-label="作品説明">
          <div className="descliption-jp col-12 col-md-8" lang="ja">
            <p>
              睡眠と休息のための、2時間のアンビエント動画を公開するYouTubeチャンネルです。<br></br>
              映像も音も自作ソフトウェアで生成していて、サンプル音源や素材映像は使っていません。<br></br>
              「Aurora」「Last Ember」「Blue Hour」などを公開しています。<br></br>
              <a href="https://www.youtube.com/@nemu.ambient" target="_blank" rel="noopener noreferrer">YouTubeチャンネル</a><br></br>
            </p>
          </div>
          <div className="descliption-en col-12 col-md-8" lang="en">
            <p>
              A YouTube channel publishing two-hour ambient videos for sleep and calm spaces.<br></br>
              Both the visuals and the sound are generated with custom software, with no sample audio or stock footage.<br></br>
              Published works include "Aurora", "Last Ember", and "Blue Hour".<br></br>
              <a href="https://www.youtube.com/@nemu.ambient" target="_blank" rel="noopener noreferrer">YouTube channel</a><br></br>
            </p>
          </div>
          <footer className="credit col-12 col-md-8 py-2">
            <p>
              Credit<br></br>
              All：Black Pomeranian<br></br>
            </p>
          </footer>
        </section>
      </article>
    </main>
  )
}

export default Nemu;
