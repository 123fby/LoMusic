import React from "react";
export interface AudioProps{
    audioRef:React.RefObject<HTMLAudioElement|null>;
    src:string;
}
