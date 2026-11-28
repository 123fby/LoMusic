import {useEffect, useState} from "react";
import type{AudioProps} from "../models/Audio";
export function useProgress({audioRef}: {audioRef: AudioProps["audioRef"] | null}): {progressbar: number, duration: number} {
    const [progressbar, setProgressbar] = useState(0);
    const [duration, setDuration] = useState(0);
    useEffect(() => {
        const audio = audioRef?.current;
        if (!audio) return;

        const updateProgress = () => {
            setProgressbar(
                audio.duration > 0
                    ? (audio.currentTime / audio.duration)*100
                    : 0
            );
        };

        const updateDuration = () => {
            setDuration(audio.duration);
        };

        audio.addEventListener("timeupdate", updateProgress);
        audio.addEventListener("loadedmetadata", updateDuration);

        return () => {
            audio.removeEventListener("timeupdate", updateProgress);
            audio.removeEventListener("loadedmetadata", updateDuration);
        };
    }, [audioRef]);

    return {
        progressbar:duration > 0 ? progressbar : 0,
        duration: duration};
}
export function play({playing,audioRef}:{playing:boolean,audioRef:AudioProps["audioRef"]}){
        if(playing){
            audioRef.current?.pause();
        }else{
            audioRef.current?.play();
    }
}
export function formatTime(time:number){
    let minutes = Math.floor(time/60);
    let seconds = Math.floor(time%60);
    return `${minutes}:${seconds}`;
}