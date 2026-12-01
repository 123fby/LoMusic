import type { useReducedMotion, Variants } from "motion/react";
export interface displayCardInfo{
    musicName:string;
    animeImage:string;
    captions:string;
    key:string;
}
export interface displayCardProps{
    display:displayCardInfo;
    direction:-1|1;
    reduceMotion:ReturnType<typeof useReducedMotion>;
    panelVariants:Variants;
}