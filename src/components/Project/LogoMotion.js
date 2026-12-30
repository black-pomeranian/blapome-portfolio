import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const LogoMotion = () => {
  return (
    <main className="container">
      <article className='project'>
        {/* タイトル */}
        <header className="row mb-4 justify-content-center">
          <div className="col-12 col-md-8">
            <h1 className="project-title text-left">Logo Motion</h1>
            <p className="text-left date"><time dateTime="2026-12">2026.12</time></p>
          </div>
        </header>

        {/* 動画 */}
        <section className="row mb-4 justify-content-center" aria-label="作品ギャラリー">
          <div className="col-12 col-md-8">
            <img src={`${process.env.PUBLIC_URL}/images/LogoMotion/app-ui.jpg`} alt="Logo Motionエディタの画面。レイヤー一覧、プレビュー、タイムラインとキーフレーム" className="img-fluid d-block mx-auto py-1" />
            <video className="vertical-video" controls loop muted playsInline preload="metadata" poster={`${process.env.PUBLIC_URL}/images/LogoMotion/kinetic.jpg`} aria-label="Logo Motionで作成したキネティックタイポグラフィの作例">
              <source src={`${process.env.PUBLIC_URL}/images/LogoMotion/kinetic.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
            <video className="vertical-video" controls loop muted playsInline preload="metadata" poster={`${process.env.PUBLIC_URL}/images/LogoMotion/heat.jpg`} aria-label="Logo Motionで作成したヒートマップ風テキストアニメーションの作例">
              <source src={`${process.env.PUBLIC_URL}/images/LogoMotion/heat.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
            <video className="img-fluid d-block mx-auto py-1" controls loop muted playsInline preload="metadata" poster={`${process.env.PUBLIC_URL}/images/LogoMotion/beat-sync.jpg`} aria-label="Logo Motionで作成したビート同期アニメーションの作例">
              <source src={`${process.env.PUBLIC_URL}/images/LogoMotion/beat-sync.mp4`} type="video/mp4" />
              お使いのブラウザは動画タグに対応していません。
            </video>
          </div>
        </section>

        {/* 説明 */}
        <section className="row justify-content-center" aria-label="作品説明">
          <div className="descliption-jp col-12 col-md-8" lang="ja">
            <p>
              ロゴモーション専用のモーショングラフィックスアプリを開発しています。<br></br>
              ロゴアニメーションの制作についてはAfter Effectsを開かなくて済むことを目標に、必要な機能だけに絞り込みました。<br></br>
              GUIエディタに加えてエンジンとCLI、MCPサーバーを持ち、AIがテンプレートを作成して、アプリを開かずに動画を書き出すこともできます。<br></br>
              文字や画像のパス化、パスモーフ、グラフエディタ、音声の波形表示とビート吸着など、ロゴを動かすための道具を揃えています。<br></br>
            </p>
          </div>
          <div className="descliption-en col-12 col-md-8" lang="en">
            <p>
              A motion graphics app dedicated to logo animation, currently in development.<br></br>
              The goal is to make After Effects unnecessary for logo motion work, by keeping only the features that job needs.<br></br>
              Alongside the GUI editor, it has an engine, a CLI, and an MCP server, so an AI can create templates and render videos without opening the app.<br></br>
              It includes text and image vectorization, path morphing, a graph editor, and audio waveform display with beat snapping.<br></br>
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

export default LogoMotion;
