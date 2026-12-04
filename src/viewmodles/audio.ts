import {useCallback, useEffect, useRef, useState} from "react";
import {MusicRouter} from "@/viewmodles/musicrouter"
import type{AudioProps} from "../models/Audio";
// 小白璃修改：进度 Hook 增加 seek，音频跳转与进度同步集中在这里处理。
export function useProgress({audioRef}: {audioRef: AudioProps["audioRef"] | null}): {
    progressbar: number;
    duration: number;
    seek: (percent: number) => void;
} {
    const [progressbar, setProgressbar] = useState(0);
    const [duration, setDuration] = useState(0);
    // 小白璃修改：由 effect 绑定实际音频元素，View 不直接修改传入的 ref。
    const seekHandler = useRef<(percent: number) => void>(() => {});
    const seek = useCallback((percent: number) => {
        seekHandler.current(percent);
    }, []);

    useEffect(() => {
        const audio = audioRef?.current;
        if (!audio) return;

        const updateProgress = () => {
            const validDuration = Number.isFinite(audio.duration) && audio.duration > 0;
            setProgressbar(validDuration
                ? Math.min(100, Math.max(0, (audio.currentTime / audio.duration) * 100))
                : 0);
            MusicRouter.setMap("currentTime",audio.currentTime);
        };
        const updateDuration = () => {
            setDuration(Number.isFinite(audio.duration) && audio.duration > 0
                ? audio.duration : 0);
            updateProgress();
        };
        // 小白璃修改：切换资源时清除旧进度与时长。
        const resetProgress = () => {
            setProgressbar(0);
            setDuration(0);
        };
        seekHandler.current = (percent) => {
            if (!Number.isFinite(percent) || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
            const value = Math.min(100, Math.max(0, percent));
            // 小白璃修改：松开滑条后跳转，并立即同步状态，不等待下一次 timeupdate。
            audio.currentTime = (value / 100) * audio.duration;
            updateProgress();
        };

        audio.addEventListener("timeupdate", updateProgress);
        audio.addEventListener("seeked", updateProgress);
        audio.addEventListener("loadedmetadata", updateDuration);
        audio.addEventListener("durationchange", updateDuration);
        audio.addEventListener("emptied", resetProgress);
        // 小白璃修改：已加载的音频也要同步，尤其是换歌时 Hook 重新挂载。
        updateDuration();
        return () => {
            seekHandler.current = () => {};
            audio.removeEventListener("timeupdate", updateProgress);
            audio.removeEventListener("seeked", updateProgress);
            audio.removeEventListener("loadedmetadata", updateDuration);
            audio.removeEventListener("durationchange", updateDuration);
            audio.removeEventListener("emptied", resetProgress);
        };
    }, [audioRef]);

    return { progressbar: duration > 0 ? progressbar : 0, duration, seek };
}
export function play({audioRef}:{playing:boolean,audioRef:AudioProps["audioRef"]}){
    const audio = audioRef.current;
    if (!audio) return;
    // 小白璃修改：保留 playing 参数接口，但操作依据音频真实状态，避免换源后一直执行 pause。
    if (!audio.paused) {
        audio.pause();
        return;
    }
    // 小白璃修改：换源／暂停可能中断尚未完成的播放请求；其他失败保留日志用于排查。
    void audio.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("音频播放失败:", error);
    });
}
export function formatTime(time:number){
    let minutes = Math.floor(time/60);
    let seconds = Math.floor(time%60);
    return `${minutes}:${seconds}`;
}