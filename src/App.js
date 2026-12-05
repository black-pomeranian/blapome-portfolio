import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from "react-router-dom";
import "./App.css";
import Header from "./components/Header";
import NoHeaderLayout from "./components/NoHeaderLayout"; // 新しいレイアウトコンポーネントをインポート
import P5Background from "./components/P5Background";

import HomePage from "./components/HomePage";
import Project from "./components/Project";
import About from "./components/About";
import Performance from "./components/Performance";
import Gallery from "./components/Gallery";
import ProjectTemplate from "./components/Project/ProjectTemplate";
import Portfolio from "./components/Project/Portfolio";
import VJSystem from "./components/Project/VJSystem";
import LieofMemories from "./components/Project/LieofMemories";
import AudioVisualBattleSystem from "./components/Project/AudioVisualBattleSystem";
import EN from "./components/Project/EN";
import GenFC from "./components/Project/GenFC";
import DreamFootball from "./components/Project/DreamFootball";
import DreamFootballGame from "./components/Project/DreamFootballGame";
import FFF from "./components/Project/FFF";
import Podcast from "./components/Project/Podcast";
import FFFReel from "./components/Project/FFF_Reel";
import R108 from "./components/Project/r108";
import Sticker from "./components/Project/Sticker";
import GOODNEWS from "./components/Project/GoodNews";
import Portfolio2 from "./components/Project/Portfolio2";
import DOMVJ from "./components/Project/DOM-VJ";
import DogDetection from "./components/Project/DogDetection";
import Spanditur from "./components/Project/Spanditur";
import AlterEgo from "./components/Project/AlterEgo";
import VJSystemv2 from "./components/Project/VJSystemv2";
import GenerativeClock from "./components/Project/GenerativeClock";
import GenerativeClockPage from "./components/Project/GenerativeClock/ClockPage";

// 時計ページは独自の背景を描くので、サイト共通の背景は止める
const SiteBackground = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith("/Project/GenerativeClock/clock")) return null;
  // 背景の線にベールをかけ、全ページ黒とグレーのトーンにそろえる
  return (
    <>
      <P5Background />
      <div className="bg-veil" aria-hidden="true" />
    </>
  );
};

function App() {
  return (
    <Router>
      <div className="App ">
        <SiteBackground />
        <Routes>
          <Route path="/" element={<><Header /><HomePage /></>} />
          <Route path="/about" element={<><Header /><About /></>} />
          <Route path="/gallery" element={<><Header /><Gallery /></>} />
          <Route path="/performance" element={<><Header /><Performance /></>} />
          <Route path="/project" element={<><Header /><Project /></>} />
          <Route path="/Project/ProjectTemplate" element={<><Header /><ProjectTemplate /></>} />
          
          <Route path="/Project/Portfolio" element={<><Header /><Portfolio /></>} />
          <Route path="/Project/VJSystem" element={<><Header /><VJSystem /></>} />
          <Route path="/Project/LieofMemories" element={<><Header /><LieofMemories /></>} />
          <Route path="/Project/AudioVisualBattleSystem" element={<><Header /><AudioVisualBattleSystem /></>} />
          <Route path="/Project/EN" element={<><Header /><EN /></>} />
          <Route path="/Project/GenFC" element={<><Header /><GenFC /></>} />
          <Route path="/Project/DogDetection" element={<><Header /><DogDetection /></>} />
          <Route path="/Project/Spanditur" element={<><Header /><Spanditur /></>} />
          <Route path="/Project/AlterEgo" element={<><Header /><AlterEgo /></>} />
          <Route path="/Project/VJSystemv2" element={<><Header /><VJSystemv2 /></>} />
          <Route path="/Project/DreamFootball" element={<><Header /><DreamFootball /></>} />
          <Route path="/Project/DOM-VJ" element={<><Header /><DOMVJ /></>} />
          <Route path="/Project/GenerativeClock" element={<><Header /><GenerativeClock /></>} />
          <Route path="/Project/GenerativeClock/clock" element={<NoHeaderLayout><GenerativeClockPage /></NoHeaderLayout>} />
          <Route path="/Project/DreamFootball/game" element={<NoHeaderLayout><DreamFootballGame /></NoHeaderLayout>} />
          <Route path="/Project/FFF" element={<><Header /><FFF /></>}  />
          <Route path="/Project/Podcast" element={<><Header /><Podcast /></>}  />
          <Route path="/Project/FFF_Reel" element={<><Header /><FFFReel /></>}  />
          <Route path="/Project/r108" element={<><Header /><R108 /></>}  />
          <Route path="/Project/Sticker" element={<><Header /><Sticker /></>}  />
          <Route path="/Project/GoodNews" element={<><Header /><GOODNEWS /></>}  />
          <Route path="/Project/Portfolio2" element={<><Header /><Portfolio2 /></>}  />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}
export default App;
