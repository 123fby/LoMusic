import './Playbar.css'
import { useRef ,useState } from 'react';
import { Play, Pause } from "lucide-react";
import type {AudioProps} from '@/models/Audio'
import {MusicRouter} from '@/viewmodles/musicrouter'
import {useProgress,play,formatTime} from "@/viewmodles/audio"
function Playbar() {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [music, setMusic] = useState<string>("https://a.animethemes.moe/UchiageHanabi-ED1.ogg");
    MusicRouter.register("musicurl",setMusic);
    console.log("Playbar: ",music);
    return(
        <>
    <footer className="player-bar">
        <div className="player-bar__display">
            </div>
        <Audio audioRef={audioRef} src={music}></Audio>
    </footer>
    </>);
}
export default Playbar;
function Audio({audioRef,src}:AudioProps){
    const [playing, setPlaying] = useState<boolean>(false);
  
    return(
        <>
        <button className='player-bar__play' onClick={()=>play({playing,audioRef})}>{playing?<Pause/>:<Play/>}</button>
        <audio ref={audioRef} src={src}  onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}></audio>
        <Progressbar audioRef={audioRef}/>
        </>
    );   
}


function Progressbar({audioRef}:{audioRef:AudioProps["audioRef"]|null}){
    const {progressbar, duration} = useProgress({audioRef});
    return(
        <>
        <input type="range" min="0" max="100" value={progressbar} onChange={(e)=>{if(audioRef?.current)
        {   
            audioRef.current.currentTime=Number(e.target.value)/100*audioRef.current.duration;}} } />
        <span>{formatTime(duration)}</span>
        </>
    );   
}
