import './App.css';
import { Routes, Route} from 'react-router';
import Layout from './views/Layout'
import Login from './views/login/Login';
import Lyrics from './views/maincontent/lyrics/Lyrics';
import NavContent from './views/maincontent/nav/NavContent';
import Introduce from './views/maincontent/introduce/Introduce';
function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login/>} ></Route>
      <Route path="/" element={<Login/>} ></Route>
      <Route path="/app" element={<Layout/>} >
        <Route index element={<Lyrics/>} ></Route>
        <Route path="/app/navcontent" element={<NavContent/>} ></Route>
        <Route path="/app/lyrics" element={<Lyrics/>} ></Route>
        <Route path="/app/introduce" element={<Introduce/>} ></Route>
      </Route> 
    </Routes>
  );
}

export default App;