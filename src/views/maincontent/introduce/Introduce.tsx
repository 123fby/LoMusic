import { useState, useEffect } from "react";
import "./Introduce.css";
import { motion, useReducedMotion } from "motion/react";
import { Sparkle } from "lucide-react";

export default function Introduce() {
  return (
    <>
      <div className="introduce">
        <StageDecoration />
        <h1>介绍</h1>
        <Descripition />
      </div>
    </>
  );
}
// 固定的外围星点：不随歌词换位重新生成，不干扰阅读和点击。
const stageStars = [
  { left: "9%", top: "21%", size: 13, delay: 0 },
  { left: "86%", top: "16%", size: 18, delay: 1.1 },
  { left: "17%", top: "61%", size: 10, delay: 2.3 },
  { left: "91%", top: "54%", size: 12, delay: 0.7 },
  { left: "28%", top: "87%", size: 15, delay: 1.8 },
  { left: "78%", top: "83%", size: 10, delay: 3 },
  { left: "64%", top: "10%", size: 9, delay: 2.6 },
];

function StageDecoration() {
  return (
    <div className="introduce-decoration" aria-hidden="true">
      <div className="introduce-glow introduce-glow-blue" />
      <div className="introduce-glow introduce-glow-violet" />
      {stageStars.map((star, index) => (
        <span
          key={index}
          className="introduce-star"
          style={{
            left: star.left,
            top: star.top,
            animationDelay: `${star.delay}s`,
          }}
        >
          <Sparkle size={star.size} strokeWidth={1.3} />
        </span>
      ))}
    </div>
  );
}

const sentences = [
  "这是一个音乐播放器，",
  "使用 React 框架开发，",
  "支持播放本地音乐文件和在线音乐资源。",
  "主要功能包括：播放、暂停、上一曲等。",
  "从一首熟悉的主题曲开始，",
  "让旋律陪你走过今天。",
  "在片头与片尾之间，寻找喜欢的声音。",
  "轻轻切换，看看下一首是什么。",
  "文字随着节拍出现，又缓缓离开。",
  "像星光一样，在不同的位置停留。",
  "把一句歌词留给此刻的心情，",
  "再让下一句接住未完的旋律。",
  "有时想起故事，有时只是听歌。",
  "不必着急，让音乐慢慢说。",
  "这一段旋律结束以后，",
  "我们还会在下一首歌里相遇。",
];

// 以竖直中线为基准：bottom 偏右 → center 偏左 → top 居中 → 离场。
const lyricPositions = [
  { name: "bottom", left: "75%", top: "80%", stay: 0.8 }, // 秒：回弹后停留。
  { name: "center", left: "25%", top: "50%", stay: 1.5 }, // 主阅读位置，停留稍长。
  { name: "top", left: "50%", top: "20%", stay: 1.0 }, // 秒：离场前停留。
];
const exitDuration = 0.65; // 秒：轻移、淡出；结束后才释放原位置。
const enterDuration = 0.8; // 秒：淡入。
const jellyDuration = 1.3; // 秒：果冻回弹。
const jellyDelay = 0.3; // 秒：淡入开始后延迟启动回弹。
const entranceGap = 1.0; // 秒：任意两句开始淡入的最小间隔，避免挪位与补句同时出现。
const arrivalDuration = Math.max(enterDuration, jellyDelay + jellyDuration);

type LyricItem = {
  id: number;
  sentenceIndex: number;
  position: number;
  phase: "waiting" | "entering" | "holding" | "exiting";
  readyAt: number;
};
type LyricQueue = {
  items: LyricItem[];
  nextId: number;
  nextEntranceAt: number;
};

// 根据实际时间推进阶段；离场期间预留目标位置，避免两句同时进入。
function advanceQueue(queue: LyricQueue, now: number): LyricQueue {
  let changed = false;
  const items: LyricItem[] = [];
  for (const item of queue.items) {
    if (
      now < item.readyAt ||
      item.phase === "holding" ||
      item.phase === "waiting"
    ) {
      items.push(item);
    } else if (item.phase === "entering") {
      changed = true;
      items.push({
        ...item,
        phase: "holding",
        readyAt: now + lyricPositions[item.position].stay * 1000,
      });
    } else {
      changed = true;
      if (item.position < lyricPositions.length - 1) {
        items.push({
          ...item,
          position: item.position + 1,
          phase: "waiting",
          readyAt: now,
        });
      }
    }
  }

  // 先处理上方，再处理下方；目标即使正在淡出，也仍视为占用。
  for (let position = lyricPositions.length - 1; position >= 0; position--) {
    const index = items.findIndex((item) => item.position === position);
    if (index === -1) continue;
    const item = items[index];
    if (item.phase !== "holding" || now < item.readyAt) continue;
    const target = position + 1;
    const occupied = items.some(
      (other) =>
        other.position === target ||
        (other.phase === "exiting" && other.position + 1 === target),
    );
    if (target < lyricPositions.length && occupied) continue;
    changed = true;
    items[index] = {
      ...item,
      phase: "exiting",
      readyAt: now + exitDuration * 1000,
    };
  }

  let nextId = queue.nextId;
  if (!items.some((item) => item.position === 0)) {
    changed = true;
    items.push({
      id: nextId,
      sentenceIndex: nextId % sentences.length,
      position: 0,
      phase: "waiting",
      readyAt: now,
    });
    nextId++;
  }
  // 空位先被待入场的句子预留；每次只放行一句，优先让旧句向上推进。
  let nextEntranceAt = queue.nextEntranceAt;
  if (now >= nextEntranceAt) {
    const candidate = items
      .filter((item) => item.phase === "waiting")
      .sort((a, b) => b.position - a.position)[0];
    if (candidate) {
      changed = true;
      const index = items.findIndex((item) => item.id === candidate.id);
      items[index] = {
        ...candidate,
        phase: "entering",
        readyAt: now + arrivalDuration * 1000,
      };
      nextEntranceAt = now + entranceGap * 1000;
    }
  }
  return changed ? { items, nextId, nextEntranceAt } : queue;
}

function Descripition() {
  const reduceMotion = useReducedMotion();
  const [queue, setQueue] = useState<LyricQueue>({
    items: [],
    nextId: 0,
    nextEntranceAt: 0,
  });

  useEffect(() => {
    if (reduceMotion) return;
    const tick = () =>
      setQueue((previous) => advanceQueue(previous, performance.now()));
    tick();
    const timer = setInterval(tick, 50);
    return () => clearInterval(timer);
  }, [reduceMotion]);

  // 减少动画时静态展示三句，不持续播放位移与回弹。
  const items: LyricItem[] = reduceMotion
    ? lyricPositions.map((_, position) => ({
        id: position,
        sentenceIndex: position,
        position,
        phase: "holding",
        readyAt: 0,
      }))
    : queue.items;

  return (
    <div className="introduce-lyrics-stage">
      {items.map((item) => {
        const position = lyricPositions[item.position];
        const previous = lyricPositions[Math.max(0, item.position - 1)];
        const next = lyricPositions[item.position + 1];
        const offset = (from: typeof position, to: typeof position) => ({
          x: Math.sign(parseFloat(to.left) - parseFloat(from.left)) * 10,
          y: Math.sign(parseFloat(to.top) - parseFloat(from.top)) * 6,
        });
        const arrival =
          item.position === 0 ? { x: 0, y: -6 } : offset(previous, position);
        const departure = next ? offset(position, next) : { x: -6, y: -8 };
        const exiting = item.phase === "exiting";
        const waiting = item.phase === "waiting";

        return (
          <motion.div
            key={`${item.id}:${item.position}`}
            initial={{
              opacity: reduceMotion ? 1 : 0,
              x: reduceMotion ? 0 : -arrival.x,
              y: reduceMotion ? 0 : -arrival.y,
            }}
            animate={{
              opacity: exiting || waiting ? 0 : 1,
              x: exiting ? departure.x : waiting ? -arrival.x : 0,
              y: exiting ? departure.y : waiting ? -arrival.y : 0,
            }}
            transition={{
              duration: reduceMotion
                ? 0
                : exiting
                  ? exitDuration
                  : enterDuration,
              ease: "easeInOut",
            }}
            className="introduce-lyric-position"
            style={{
              left: position.left,
              top: position.top,
              visibility: waiting ? "hidden" : "visible",
            }}
          >
            {/* 居中定位、轻移与果冻形变分层，不改变外部布局。 */}
            <div className="introduce-lyric-anchor">
              <motion.div
                key={waiting ? "waiting" : "visible"}
                initial={{ scaleX: 1, scaleY: 1, rotate: 0 }}
                animate={
                  reduceMotion || waiting
                    ? { scaleX: 1, scaleY: 1, rotate: 0 }
                    : {
                        scaleX: [1, 1.065, 0.96, 1.02, 1],
                        scaleY: [1, 0.94, 1.04, 0.98, 1],
                        rotate: [0, 1.2, -0.8, 0.35, 0],
                      }
                }
                transition={{
                  duration: reduceMotion ? 0 : jellyDuration,
                  delay: reduceMotion ? 0 : jellyDelay,
                  times: [0, 0.25, 0.5, 0.75, 1],
                  ease: "easeInOut",
                }}
                className={`introduce-lyric-text introduce-lyric-text-${position.name}`}
              >
                {sentences[item.sentenceIndex]}
              </motion.div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
