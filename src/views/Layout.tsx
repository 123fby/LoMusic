import './layout/Layout.css'
import Sidebar from './sidebar/Sidebar';
import Logo from  './logo/Logo';
import Navigation from './navigaton/Navigation';
import Playbar from './playbar/Playbar';
import MainContent from './maincontent/MainContent';
import MouseTrail from './mousetrail/MouseTrail';
function Layout() {
    return(<>

    <div className="app-layout">
        <MouseTrail/>
        <Sidebar />
        <Logo />
        <Navigation />
        <MainContent />
        <Playbar />
    </div>
    </>
    );
}
export default Layout;
