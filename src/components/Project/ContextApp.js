import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const ContextApp = () => {
  return (
    <main className="container">
      <article className='project'>
        {/* タイトル */}
        <header className="row mb-4 justify-content-center">
          <div className="col-12 col-md-8">
            <h1 className="project-title text-left">context-app</h1>
            <p className="text-left date"><time dateTime="2026-12">2026.12</time></p>
          </div>
        </header>

        {/* 画像 */}
        <section className="row mb-4 justify-content-center" aria-label="作品ギャラリー">
          <div className="col-12 col-md-8">
            <img src={`${process.env.PUBLIC_URL}/images/ContextApp/KV.png`} alt="context-appのアイコン" className="img-fluid small-image d-block mx-auto py-1" />
          </div>
        </section>

        {/* 説明 */}
        <section className="row justify-content-center" aria-label="作品説明">
          <div className="descliption-jp col-12 col-md-8" lang="ja">
            <p>
              見ているWebページやInstagram、Pinterestの投稿をワンクリックで保存し、Obsidian VaultにMarkdownとして蓄積するChrome拡張とローカルアプリです。<br></br>
              保存したノートにはClaude APIで要約・要点・画像の説明・タグが自動で追記されます。<br></br>
              貯めたノートはClaude CodeやClaude Desktopからそのままコンテキストとして読めるので、使うほどAIが自分の文脈を理解するようになります。<br></br>
              ブックマークを、AIと共有できる知識基盤に変えるための自分用ツールです。<br></br>
            </p>
          </div>
          <div className="descliption-en col-12 col-md-8" lang="en">
            <p>
              A Chrome extension and local app that saves web pages and Instagram / Pinterest posts in one click, accumulating them as Markdown notes in an Obsidian vault.<br></br>
              Saved notes are automatically annotated with AI-generated summaries, key points, image descriptions, and tags via the Claude API.<br></br>
              The accumulated notes can be read directly as context by Claude Code and Claude Desktop, so the more I use it, the better the AI understands my context.<br></br>
              A personal tool for turning bookmarks into a knowledge base shared with AI.<br></br>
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

export default ContextApp;
