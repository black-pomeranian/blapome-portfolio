import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const VJSystem = () => {
  return (
    <main className="container">

        <article className='project'>
        {/* タイトル */}
        <header className="row mb-4 justify-content-center">
          <div className="col-12 col-md-8">
            <h1 className="project-title text-left">VJ System v.2</h1>
            <p className="text-left date"><time dateTime="2026-12">2026.12</time></p>

          </div>
        </header>

        {/* 画像 */}
        <section className="row mb-4 justify-content-center" aria-label="作品ギャラリー">
          <div className="col-12 col-md-8">
            <img src={`${process.env.PUBLIC_URL}/images/VJSystemv2/vjSystem.gif`} alt="自作VJソフトウェアv.2のUI画面。音響解析に反応するボタン・スライダーと映像プレビュー" className="img-fluid small-image d-block mx-auto py-1" />
          </div>
          <div className="col-12 col-md-8">
            <video className="vertical-video" controls loop muted playsInline preload="metadata" poster={`${process.env.PUBLIC_URL}/images/Gallery/2026-12-30_web-collage.jpg`} aria-label="VJシステムの出力例（Web Collage）">
              <source src={`${process.env.PUBLIC_URL}/images/Gallery/2026-12-30_web-collage.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
            <video className="vertical-video" controls loop muted playsInline preload="metadata" poster={`${process.env.PUBLIC_URL}/images/Gallery/2026-12-30_green-figures.jpg`} aria-label="VJシステムの出力例（Green Figures）">
              <source src={`${process.env.PUBLIC_URL}/images/Gallery/2026-12-30_green-figures.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
            <video className="vertical-video" controls loop muted playsInline preload="metadata" poster={`${process.env.PUBLIC_URL}/images/Gallery/2026-12-30_liquid-metal.jpg`} aria-label="VJシステムの出力例（Liquid Metal）">
              <source src={`${process.env.PUBLIC_URL}/images/Gallery/2026-12-30_liquid-metal.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
          </div>

        </section>

        {/* 説明 */}
        <section className="row justify-content-center" aria-label="作品説明">
          <div className="descliption-jp col-12 col-md-8" lang="ja">
            <p>
              クラブにてVJを実施するために開発したシステムを更新しました。<br></br>
              現在はUnityベースで開発を続けていて、音響解析に反応するクリップ群をリアルタイムに組み替えて演奏します。<br></br>
              上の動画は現在のシステムの出力例です。その他の出力はGalleryにも掲載しています。<br></br>
              詳細は、noteにて公開しています。<br></br>
              <a href="https://note.com/black_pomeranian/n/nb7a3d37a6d9f" target="_blank" rel="noopener noreferrer">noteへのリンク</a><br></br>
            </p>
          </div>
          <div className="descliption-en col-12 col-md-8" lang="en">
            <p>
              The system developed for VJing in a club has been updated.<br></br>
              It is now developed on Unity, performing by recombining audio-reactive clips in real time.<br></br>
              The videos above are recent outputs from the current system. More outputs are in the Gallery.<br></br>
              Details are available on note.<br></br>
              <a href="https://note.com/black_pomeranian/n/nb7a3d37a6d9f" target="_blank" rel="noopener noreferrer">Link to note</a><br></br>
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

export default VJSystem;
