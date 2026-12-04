import "./NavContent.css";
import { Caption } from "@/models/caption";
import type { displayCardInfo } from "@/models/maincontent/nav/displaycard";
import miku from "@/assets/images/miku.jpg";
import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { SearchModel } from "@/viewmodles/search";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import {
  DisplayCardCenter,
  DisplayCardLeft,
  DisplayCardRight,
} from "./components/DisplayCard";
import { changeMusic, setSelectedMusic } from "@/viewmodles/helpfunct";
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
        <DisplayCard location={location} />
      </div>
    </>
  );
}
export default NavContent;
function DisplayCard({
  location,
}: {
  location: ReturnType<typeof useLocation>;
}) {
  const reduceMotion = useReducedMotion();
  const [direction, setDirection] = useState<-1 | 1>(1);
  const [changeCount, setChangeCount] = useState(0);
  const [display, setDisplay] = useState<displayCardInfo>({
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
            musicName: musicName?.romaji || musicName?.native || "未知歌曲",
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

  const panelVariants: Variants = {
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
    <div className="displaycard">
      <MotionChevronLeft
        role="button"
        tabIndex={0}
        className="displaycard-chevron"
        aria-label="浏览上一首歌曲"
        whileHover={reduceMotion ? undefined : { scale: 1.15, x: -4 }}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        onClick={() =>
          void changeMusic({ nextDirection: -1, setDirection, setChangeCount })
        }
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            void changeMusic({
              nextDirection: -1,
              setDirection,
              setChangeCount,
            });
          }
        }}
      />
      <DisplayCardLeft
        display={display}
        direction={direction}
        reduceMotion={reduceMotion}
        panelVariants={panelVariants}
      />

      <DisplayCardCenter
        display={display}
        direction={direction}
        reduceMotion={reduceMotion}
        panelVariants={panelVariants}
        setSelectedMusic={setSelectedMusic}
      />

      <DisplayCardRight
        display={display}
        direction={direction}
        reduceMotion={reduceMotion}
        panelVariants={panelVariants}
      />

      <MotionChevronRight
        role="button"
        tabIndex={0}
        className="displaycard-chevron"
        aria-label="浏览下一首歌曲"
        whileHover={reduceMotion ? undefined : { scale: 1.15, x: 4 }}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        onClick={() =>
          void changeMusic({ nextDirection: 1, setDirection, setChangeCount })
        }
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            void changeMusic({
              nextDirection: 1,
              setDirection,
              setChangeCount,
            });
          }
        }}
      />
    </div>
  );
}
