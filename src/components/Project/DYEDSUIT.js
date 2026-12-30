import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const DYEDSUIT = () => {
  return (
    <main className="container">

        <article className='project'>
        {/* タイトル */}
        <header className="row mb-4 justify-content-center">
          <div className="col-12 col-md-8">
            <h1 className="project-title text-left">KENTACATS「DYED SUIT」</h1>
            <p className="text-left date"><time dateTime="2026-12">2026.12</time></p>

          </div>
        </header>

        {/* 画像 */}
        <section className="row mb-4 justify-content-center" aria-label="作品ギャラリー">
          <div className="col-12 col-md-8">
            <video className="vertical-video" controls loop muted playsInline preload="metadata" aria-label="DYED SUIT 映像（intro）">
              <source src={`${process.env.PUBLIC_URL}/images/DYEDSUIT/p1_intro.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
            <video className="vertical-video" controls loop muted playsInline preload="metadata" aria-label="DYED SUIT 映像（acidbass）">
              <source src={`${process.env.PUBLIC_URL}/images/DYEDSUIT/p2_acidbass.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
            <video className="vertical-video" controls loop muted playsInline preload="metadata" aria-label="DYED SUIT 映像（break_rebuild）">
              <source src={`${process.env.PUBLIC_URL}/images/DYEDSUIT/p3_break_rebuild.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
          </div>
        </section>

        {/* 説明 */}
        <section className="row justify-content-center" aria-label="作品説明">
          <div className="descliption-jp col-12 col-md-8" lang="ja">
            <p>
              KENTACATSによる楽曲「DYED SUIT」のティザー動画を作成。<br></br>
              モジュラーシンセの3Dモデルを作成し、アシッドでダークな雰囲気に沿った映像を作成。<br></br>
            </p>
          </div>
          <div className="descliption-en col-12 col-md-8" lang="en">
            <p>
              Created the teaser video for "DYED SUIT", a track by KENTACATS.<br></br>
              Built a 3D model of a modular synthesizer and created visuals that follow the track's acid, dark atmosphere.<br></br>
            </p>
          </div>
          <footer className="credit col-12 col-md-8 py-2">
            <p>
              Credit<br></br>
              音楽：KENTACATS<br></br>
              映像：Black Pomeranian<br></br>
            </p>
          </footer>
        </section>
      </article>
    </main>
  )
}

export default DYEDSUIT;
