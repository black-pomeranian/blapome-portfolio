import { BrowserRouter as Router, Route, Routes, Navigate, useParams } from "react-router-dom";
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
import Oisui from "./components/Project/Oisui";
import TurnItUp from "./components/Project/TurnItUp";
import DYEDSUIT from "./components/Project/DYEDSUIT";
import LogoMotion from "./components/Project/LogoMotion";
import ContextApp from "./components/Project/ContextApp";
import Nemu from "./components/Project/Nemu";
import Sticker from "./components/Project/Sticker";
import GOODNEWS from "./components/Project/GoodNews";
import Portfolio2 from "./components/Project/Portfolio2";
import DOMVJ from "./components/Project/DOM-VJ";
import DogDetection from "./components/Project/DogDetection";
import Spanditur from "./components/Project/Spanditur";
import AlterEgo from "./components/Project/AlterEgo";
import VJSystemv2 from "./components/Project/VJSystemv2";

// サイト共通の背景
const SiteBackground = () => {
  // 背景はデザイン刷新前の p5 の縦線（ベールなし）
  return <P5Background />;
};

// 旧URL /Project/<作品名>（/project/... も）を /works/<作品名> に転送する
function LegacyProjectRedirect() {
  const { '*': rest } = useParams();
  return <Navigate to={`/works/${rest || ''}`} replace />;
}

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
          <Route path="/works" element={<><Header /><Project /></>} />
          <Route path="/works/ProjectTemplate" element={<><Header /><ProjectTemplate /></>} />
          
          <Route path="/works/Portfolio" element={<><Header /><Portfolio /></>} />
          <Route path="/works/VJSystem" element={<><Header /><VJSystem /></>} />
          <Route path="/works/LieofMemories" element={<><Header /><LieofMemories /></>} />
          <Route path="/works/AudioVisualBattleSystem" element={<><Header /><AudioVisualBattleSystem /></>} />
          <Route path="/works/EN" element={<><Header /><EN /></>} />
          <Route path="/works/GenFC" element={<><Header /><GenFC /></>} />
          <Route path="/works/DogDetection" element={<><Header /><DogDetection /></>} />
          <Route path="/works/Spanditur" element={<><Header /><Spanditur /></>} />
          <Route path="/works/AlterEgo" element={<><Header /><AlterEgo /></>} />
          <Route path="/works/VJSystemv2" element={<><Header /><VJSystemv2 /></>} />
          <Route path="/works/DreamFootball" element={<><Header /><DreamFootball /></>} />
          <Route path="/works/DOM-VJ" element={<><Header /><DOMVJ /></>} />
          <Route path="/works/DreamFootball/game" element={<NoHeaderLayout><DreamFootballGame /></NoHeaderLayout>} />
          <Route path="/works/FFF" element={<><Header /><FFF /></>}  />
          <Route path="/works/Podcast" element={<><Header /><Podcast /></>}  />
          <Route path="/works/FFF_Reel" element={<><Header /><FFFReel /></>}  />
          <Route path="/works/r108" element={<><Header /><R108 /></>}  />
          <Route path="/works/Oisui" element={<><Header /><Oisui /></>}  />
          <Route path="/works/TurnItUp" element={<><Header /><TurnItUp /></>}  />
          <Route path="/works/DYEDSUIT" element={<><Header /><DYEDSUIT /></>}  />
          <Route path="/works/LogoMotion" element={<><Header /><LogoMotion /></>}  />
          <Route path="/works/ContextApp" element={<><Header /><ContextApp /></>}  />
          <Route path="/works/Nemu" element={<><Header /><Nemu /></>}  />
          <Route path="/works/Sticker" element={<><Header /><Sticker /></>}  />
          <Route path="/works/GoodNews" element={<><Header /><GOODNEWS /></>}  />
          <Route path="/works/Portfolio2" element={<><Header /><Portfolio2 /></>}  />
          {/* 旧URL（/project, /Project/...）は /works へ転送 */}
          <Route path="/project" element={<Navigate to="/works" replace />} />
          <Route path="/project/*" element={<LegacyProjectRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}
export default App;
