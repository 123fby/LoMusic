import './Playbar.css'
import { useRef ,useState } from 'react';
import { Play, Pause } from "lucide-react";
import type {AudioProps} from '@/models/Audio'
import {MusicRouter} from '@/viewmodles/musicrouter'
import {useProgress,play,formatTime} from "@/viewmodles/audio"
import {Slider} from "antd"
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
        {/* 小白璃修改：换源清空媒体时同步暂停图标；加载开始／失败时读取真实状态，不自动播放。 */}
        <audio
            ref={audioRef}
            src={src}
            onPlay={()=>setPlaying(true)}
            onPause={()=>setPlaying(false)}
            onEnded={()=>setPlaying(false)}
            onEmptied={()=>setPlaying(false)}
            onLoadStart={(event)=>setPlaying(!event.currentTarget.paused)}
            onError={(event)=>setPlaying(!event.currentTarget.paused)}
        ></audio>
        {/* 小白璃修改：换歌时重置滑条组件，清除上一首的拖动预览。 */}
        <Progressbar key={src} audioRef={audioRef}/>

        </>
    );   
}
function Progressbar({
  audioRef,
}: {
  audioRef: AudioProps["audioRef"] | null;
}) {
  // 小白璃修改：拖动时以预览值控制滑条，播放事件不会把滑块拉回原位置。
  const [previewProgress, setPreviewProgress] = useState<number | null>(null);
  const {progressbar, duration, seek } = useProgress({ audioRef });
  const hasDuration = Number.isFinite(duration) && duration > 0;

  return (
    <>
      <Slider
        min={0}
        max={100}
        step={0.1}
        value={hasDuration ? (previewProgress ?? progressbar) : 0}
        disabled={!hasDuration}
        style={{ width: "200px" }}
        tooltip={{
                color:"#9dc8e6",
                formatter: (value) => formatTime((value?? 0) / 100 * duration),
        }}
        // 小白璃修改：拖动只预览，完成后才提交音频跳转。
        onChange={(value) => setPreviewProgress(value)}
        onChangeComplete={(value) => {
          seek(value);
          setPreviewProgress(null);
        }}
      />

      <span>{formatTime(hasDuration ? duration : 0)}</span>
    </>
  );
}
