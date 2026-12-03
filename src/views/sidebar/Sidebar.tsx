import "./Sidebar.css"
import miku from '@/assets/images/miku.jpg'
import {useNavigate} from 'react-router'
function Sidebar() {
  const navigate = useNavigate();
    return(
    <>
    <aside className="sidebar">
        <ul >
          <li className="nav-link" onClick={()=>navigate("/app/Lyrics")}>歌词界面</li>
          <li className="nav-link">我的喜欢</li>
          <li className="nav-link">最近听过</li>
          <li className="nav-link" onClick={()=>navigate("/app/introduce")}>介绍</li>
        </ul>
        <div className='sidebar-beneath'>
          <div className="beneath-image-wrapper">
            <img className='beneath-image' src={miku}></img>
          </div>
        </div>
      </aside>
    </>);
}
export default Sidebar;