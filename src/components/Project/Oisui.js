import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const Oisui = () => {
  return (
    <main className="container">

        <article className='project'>
        {/* タイトル */}
        <header className="row mb-4 justify-content-center">
          <div className="col-12 col-md-8">
            <h1 className="project-title text-left">Oishii Suigyoza Club 1st Anniversary フライヤー</h1>
            <p className="text-left date"><time dateTime="2026-02">2026.02</time></p>

          </div>
        </header>

        {/* 画像 */}
        <section className="row mb-4 justify-content-center" aria-label="作品ギャラリー">
          <div className="col-12 col-md-8">
            <div className="row g-2">
              <div className="col-4">
                <img src={`${process.env.PUBLIC_URL}/images/Oisui/oisui1-1.jpg`} alt="Oishii Suigyoza Club 1st Anniversary DJ Event のフライヤー（カラーバリエーション）" className="img-fluid d-block w-100" loading="lazy" />
              </div>
              <div className="col-4">
                <img src={`${process.env.PUBLIC_URL}/images/Oisui/oisui1-2.jpg`} alt="Oishii Suigyoza Club 1st Anniversary DJ Event のフライヤー（カラーバリエーション）" className="img-fluid d-block w-100" loading="lazy" />
              </div>
              <div className="col-4">
                <img src={`${process.env.PUBLIC_URL}/images/Oisui/oisui1-3.jpg`} alt="Oishii Suigyoza Club 1st Anniversary DJ Event のフライヤー（カラーバリエーション）" className="img-fluid d-block w-100" loading="lazy" />
              </div>
              <div className="col-4">
                <img src={`${process.env.PUBLIC_URL}/images/Oisui/oisui2-1.jpg`} alt="Oishii Suigyoza Club 1st Anniversary DJ Event のフライヤー（カラーバリエーション）" className="img-fluid d-block w-100" loading="lazy" />
              </div>
              <div className="col-4">
                <img src={`${process.env.PUBLIC_URL}/images/Oisui/oisui2-2.jpg`} alt="Oishii Suigyoza Club 1st Anniversary DJ Event のフライヤー（カラーバリエーション）" className="img-fluid d-block w-100" loading="lazy" />
              </div>
              <div className="col-4">
                <img src={`${process.env.PUBLIC_URL}/images/Oisui/oisui2-3.jpg`} alt="Oishii Suigyoza Club 1st Anniversary DJ Event のフライヤー（カラーバリエーション）" className="img-fluid d-block w-100" loading="lazy" />
              </div>
            </div>
          </div>
        </section>

        {/* 説明 */}
        <section className="row justify-content-center" aria-label="作品説明">
          <div className="descliption-jp col-12 col-md-8" lang="ja">
            <p>
              西荻窪のオイシイ水餃子クラブの1周年イベントのフライヤーを作成し、イベントを実施した。<br></br>
              水餃子の3Dをモデリングし、それをもとに画像と動画を作成した。
            </p>
          </div>
          <div className="descliption-en col-12 col-md-8" lang="en">
            <p>
              Designed the flyer for the 1st anniversary event of Oishii Suigyoza Club, a boiled-dumpling restaurant in Nishi-Ogikubo, and took part in running the event.<br></br>
              Modeled a boiled dumpling in 3D and created the images and videos based on it.<br></br>
            </p>
          </div>
          <footer className="credit col-12 col-md-8 py-2">
            <p>
              Credit<br></br>
              Graphic：Black Pomeranian<br></br>
              Design：岩谷虎之介<br></br>
            </p>
          </footer>
        </section>
      </article>
    </main>
  )
}

export default Oisui;
