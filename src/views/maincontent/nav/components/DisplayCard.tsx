import "./DisplayCard.css";
import { AnimatePresence, motion } from "motion/react";
import type { displayCardProps } from "@/models/maincontent/nav/displaycard";
import { BorderStars } from "./BorderStars";

export function DisplayCardLeft({
  display,
  direction,
  reduceMotion,
  panelVariants,
}: displayCardProps) {
  return (
    <>
      <AnimatePresence initial={false} mode="wait" custom={direction}>
        <motion.div
          key={display.key}
          className="displaycard-center-left"
          custom={direction}
          variants={panelVariants}
          initial="enter"
          animate="visible"
          exit="exit"
          transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeInOut" }}
        >
          {display.musicName}
          <BorderStars />
        </motion.div>
      </AnimatePresence>
    </>
  );
}
export function DisplayCardRight({
  display,
  direction,
  reduceMotion,
  panelVariants,
}: displayCardProps) {
  return (
    <>
      <AnimatePresence initial={false} mode="wait" custom={direction}>
        <motion.div
          key={display.key}
          className="displaycard-center-right"
          custom={direction}
          variants={panelVariants}
          initial="enter"
          animate="visible"
          exit="exit"
          transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeInOut" }}
          whileHover={
            reduceMotion
              ? undefined
              : {
                  scale: 1.1,
                  boxShadow: "0 0 10px rgba(1, 0, 0, 0.5)",
                }
          }
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        >
          {display.captions}
          <BorderStars />
        </motion.div>
      </AnimatePresence>
    </>
  );
}
export function DisplayCardCenter({
  display,
  direction,
  reduceMotion,
  panelVariants,
  setSelectedMusic,
}: displayCardProps & { setSelectedMusic: () => void }) {
  return (
    <>
      <AnimatePresence initial={false} mode="wait" custom={direction}>
        <motion.div
          key={display.key}
          className="displaycard-center"
          custom={direction}
          variants={panelVariants}
          initial="enter"
          animate="visible"
          exit="exit"
          transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeInOut" }}
        >
          <motion.img
            src={display.animeImage}
            alt="动漫封面，点击选择此歌曲播放"
            className="displaycard-center-img"
            whileHover={
              reduceMotion
                ? undefined
                : {
                    scale: 1.1,
                    boxShadow: "0 0 20px rgba(107, 150, 219, 0.5)",
                  }
            }
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={() => void setSelectedMusic()}
          />
          <BorderStars />
        </motion.div>
      </AnimatePresence>
    </>
  );
}
