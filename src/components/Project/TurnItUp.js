import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const TurnItUp = () => {
  return (
    <main className="container">

        <article className='project'>
        {/* タイトル */}
        <header className="row mb-4 justify-content-center">
          <div className="col-12 col-md-8">
            <h1 className="project-title text-left">64controll「Turn It Up」</h1>
            <p className="text-left date"><time dateTime="2026-11">2026.11</time></p>

          </div>
        </header>

        {/* 画像 */}
        <section className="row mb-4 justify-content-center" aria-label="作品ギャラリー">
          <div className="col-12 col-md-8">
            <video className="img-fluid small-image d-block mx-auto py-1 half-size" controls loop muted playsInline poster={`${process.env.PUBLIC_URL}/images/TurnItUp/KV.jpg`} aria-label="64controll「Turn It Up」のティザー動画">
              <source src={`${process.env.PUBLIC_URL}/images/TurnItUp/turnitup.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
          </div>
        </section>

        {/* 説明 */}
        <section className="row justify-content-center" aria-label="作品説明">
          <div className="descliption-jp col-12 col-md-8" lang="ja">
            <p>
              TREKKIE TRAX よりリリースされた 64controll「Turn It Up」のティザー動画を制作。<br></br>
              楽曲のジャケットであるスピーカーアイコン画像を起点に、様々な観点でTurn It Upをバウンシーに表現。<br></br>
              アプリケーションデザインのフローを模し、Figmaでアニメーションを作成した
            </p>
          </div>
          <div className="descliption-en col-12 col-md-8" lang="en">
            <p>
              Created the teaser video for 64controll's "Turn It Up", released on TREKKIE TRAX.<br></br>
              Starting from the speaker icon on the single's cover art, the video expresses "Turn It Up" in a bouncy way from various angles.<br></br>
              The animation was made in Figma, imitating an app design workflow.<br></br>
            </p>
          </div>
          <footer className="credit col-12 col-md-8 py-2">
            <p>
              Credit<br></br>
              音楽：64controll<br></br>
              映像：Black Pomeranian<br></br>
            </p>
          </footer>
        </section>
      </article>
    </main>
  )
}

export default TurnItUp;
