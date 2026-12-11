import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const TurnItUp = () => {
  return (
    <main className="container">

        <article className='project'>
        {/* タイトル */}
        <header className="row mb-4 justify-content-center">
          <div className="col-12 col-md-8">
            <h1 className="project-title text-left">Turn It Up</h1>
            <p className="text-left date"><time dateTime="2026-11">2026.11</time></p>

          </div>
        </header>

        {/* 画像 */}
        <section className="row mb-4 justify-content-center" aria-label="作品ギャラリー">
          <div className="col-12 col-md-8">
            <video className="img-fluid small-image d-block mx-auto py-1 half-size" controls loop muted playsInline poster={`${process.env.PUBLIC_URL}/images/TurnItUp/KV.jpg`} aria-label="スマートフォンの音量表示や天気ウィジェットが次々と現れる縦型映像「Turn It Up」">
              <source src={`${process.env.PUBLIC_URL}/images/TurnItUp/turnitup.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
          </div>
        </section>

        {/* 説明 */}
        <section className="row justify-content-center" aria-label="作品説明">
          <div className="descliption-jp col-12 col-md-8" lang="ja">
            <p>
              （説明文：準備中）<br></br>
            </p>
          </div>
          <div className="descliption-en col-12 col-md-8" lang="en">
            <p>
              (Description: TBD)<br></br>
            </p>
          </div>
          <footer className="credit col-12 col-md-8 py-2">
            <p>
              Credit<br></br>
              映像：Black Pomeranian<br></br>
            </p>
          </footer>
        </section>
      </article>
    </main>
  )
}

export default TurnItUp;
