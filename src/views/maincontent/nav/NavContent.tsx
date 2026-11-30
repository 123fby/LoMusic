
import { Sparkle } from "lucide-react";
import "./NavContent.css";
import "./Page0.css";
import { Caption } from "@/models/caption";
import miku from "@/assets/images/miku.jpg";
import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { SearchModel } from "@/viewmodles/search";
import { MusicRouter } from "@/viewmodles/musicrouter";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const MotionChevronLeft = motion.create(ChevronLeft);
const MotionChevronRight = motion.create(ChevronRight);

function NavContent() {
  const location = useLocation();

  return (
    <>
      <div className="nav">
        <div className="nav-h1-wrapper">
          {" "}
          <h1 className="nav-h1">{location.state?.search}</h1>
        </div>
        <Page0 />
      </div>
    </>
  );
}
export default NavContent;
function Page0() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const [direction, setDirection] = useState<-1 | 1>(1);
  const [changeCount, setChangeCount] = useState(0);
  const [display, setDisplay] = useState({
    musicName: "Uchiage Hanabi",
    animeImage: miku,
    captions: Caption[0],
    key: "initial",
  });

  useEffect(() => {
    let cancelled = false;
    async function loadDisplay() {
      try {
        const imageurl = await SearchModel.getImageUrl();
        const musicName = await SearchModel.getTitle();
        if (!cancelled) {
          setDisplay({
            musicName,
            animeImage: imageurl,
            captions: Caption[Math.floor(Math.random() * Caption.length)],
            key: `${location.key}:${changeCount}`,
          });
        }
      } catch (error) {
        if (!cancelled) {
          console.error("获取搜索展示失败:", error);
        }
      }
    }
    void loadDisplay();
    return () => {
      cancelled = true;
    };
  }, [location, changeCount]);

  async function changeMusic(nextDirection: -1 | 1) {
    try {
      if (nextDirection === -1) {
        await MusicRouter.changeMusicLeft();
      } else {
        await MusicRouter.changeMusicRight();
      }
      setDirection(nextDirection);
      setChangeCount((count) => count + 1);
    } catch (error) {
      console.error("切换歌曲失败:", error);
    }
  }

  async function setSelectedMusic() {
    try {
      await MusicRouter.setUrl(MusicRouter.gethook("musicurl"));
    } catch (error) {
      console.error("更新播放歌曲失败:", error);
    }
  }

  const panelVariants = {
    enter: (value: number) => ({
      opacity: 0,
      x: reduceMotion ? 0 : value * 32,
    }),
    visible: { opacity: 1, x: 0 },
    exit: (value: number) => ({
      opacity: 0,
      x: reduceMotion ? 0 : value * -32,
    }),
  };

  return (
    <div className="page0">
      <MotionChevronLeft
        role="button"
        tabIndex={0}
        className="page0-chevron"
        aria-label="浏览上一首歌曲"
        whileHover={reduceMotion ? undefined : { scale: 1.15, x: -4 }}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        onClick={() => void changeMusic(-1)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            void changeMusic(-1);
          }
        }}
      />

      <AnimatePresence initial={false} mode="wait" custom={direction}>
        <motion.div
          key={display.key}
          className="page0-center-left"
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

      <AnimatePresence initial={false} mode="wait" custom={direction}>
        <motion.div
          key={display.key}
          className="page0-center"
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
            className="page0-center-img"
            whileHover={reduceMotion ? undefined : {
              scale: 1.1,
              boxShadow: "0 0 20px rgba(107, 150, 219, 0.5)",
            }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={() => void setSelectedMusic()}
          />
          <BorderStars />
        </motion.div>
      </AnimatePresence>

      <AnimatePresence initial={false} mode="wait" custom={direction}>
        <motion.div
          key={display.key}
          className="page0-center-right"
          custom={direction}
          variants={panelVariants}
          initial="enter"
          animate="visible"
          exit="exit"
          transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeInOut" }}
          whileHover={reduceMotion ? undefined : {
            scale: 1.1,
            boxShadow: "0 0 10px rgba(1, 0, 0, 0.5)",
          }}
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        >
          {display.captions}
          <BorderStars />
        </motion.div>
      </AnimatePresence>

      <MotionChevronRight
        role="button"
        tabIndex={0}
        className="page0-chevron"
        aria-label="浏览下一首歌曲"
        whileHover={reduceMotion ? undefined : { scale: 1.15, x: 4 }}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        onClick={() => void changeMusic(1)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            void changeMusic(1);
          }
        }}
      />
    </div>
  );
}


function BorderStars() {
  const reduceMotion = useReducedMotion();
  const [stars] = useState(() =>
    Array.from({ length: 12 }, (_, id) => {
      const edge = id % 4;
      const position = 8 + Math.random() * 84;

      return {
        id,
        // 上、右、下、左，每条边各三颗
        left: edge === 1 ? 100 : edge === 3 ? 0 : position,
        top: edge === 0 ? 0 : edge === 2 ? 100 : position,
        size: 10 + Math.random() * 8,
        delay: Math.random() * 3,
        duration: 2 + Math.random() * 2,
      };
    }),
  );

  return (
    <div className="border-stars" aria-hidden="true">
      {stars.map((star) => (
        <span
          key={star.id}
          className="border-star-position"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
          }}
        >
          <motion.span
            className="border-star"
            animate={
              reduceMotion
                ? { opacity: 0.6, scale: 1 }
                : {
                    opacity: [0.2, 0.9, 0.2],
                    scale: [0.7, 1.4, 0.7],
                  }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    duration: star.duration,
                    delay: star.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
          >
            <Sparkle size={star.size} strokeWidth={1.5} />
          </motion.span>
        </span>
      ))}
    </div>
  );
}