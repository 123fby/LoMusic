import { useState, useEffect, useMemo } from "react";
import "./Lyrics.css";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Sparkle } from "lucide-react";
import { MusicRouter } from "@/viewmodles/musicrouter";
import type {Lyrics as LyricLine} from "@/models/maincontent/lyrics/lyrics";

const sentences = [
  "暂时没有找到这首歌的同步歌词。",
  "那么千恋＊万花 GalGame王! 哈！老吴老吴老吴",
  "哦~ 内个内个内个内个，哈！",
  "我是galgame专家",
  "女朋友多到被人骂",
  "只怪我魅力太爆炸",
  "妹妹们排着队跟我说话",
  "地球online难度大",
  "且看我速通它",
  "感叹号是为啥",
  "一定是信号太差",
  "galgame里根本不是这样",
  "你得先跟我聊天感情慢慢培养",
  "直接表白有啥用",
  "速通也没排行榜",
  "先不跟你聊了",
  "我看到一个天降",
  "galgame里面根本不是这样",
  "为啥看到你的建模我好感一直涨",
  "要先吃饭还是洗澡你给个选项",
  "没有盯着你的胸看我在找对话框",
  "等到炎炎夏日",
  "我请你吃冰棒",
  "等到这些结束我们应该互诉衷肠",
  "但是夏日剧情你咋没穿泳装",
  "啥叫DLC内容付费才能欣赏",
];
export default function Lyrics() {
  const [musicName, setMusicName] = useState("Uchiage Hanabi");
  const [lyrics, setLyrics] = useState<LyricLine[]|null>(null);
  const [audioUrl, setAudioUrl] = useState<string>(MusicRouter.getMap("audioUrl") ?? "");
  MusicRouter.register("audioUrl", setAudioUrl);
  useEffect(() => {
    let cancelled = false;
    const fetchMusicName = async () => {
      try {
        const name = await MusicRouter.getMusicName();
        const result = await MusicRouter.getLyrics();
        if (!cancelled) {
          setMusicName(name.romaji);
          setLyrics(result);
        }
      } catch (error) {
        if (!cancelled) console.error("获取歌词失败:", error);
      }
    };
    void fetchMusicName();
    return () => { cancelled = true;console.log("Lyrics unmounted, cancelled fetchMusicName"); };
  }, [audioUrl]);
  return (
    <>
      <div className="lyrics">
        <StageDecoration />
        <h1>{musicName}</h1>
        <Descripition lyrics={lyrics} />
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
    <div className="lyrics-decoration" aria-hidden="true">
      <div className="lyrics-glow lyrics-glow-blue" />
      <div className="lyrics-glow lyrics-glow-violet" />
      {stageStars.map((star, index) => (
        <span
          key={index}
          className="lyrics-star"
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

function Descripition({lyrics}: {lyrics: LyricLine[] | null}) {
  const reduceMotion = useReducedMotion();
  const [queue, setQueue] = useState<LyricQueue>({
    items: [],
    nextId: 0,
    nextEntranceAt: 0,
  });

  // 小白璃修改：时间轴只解析整理一次，同时间戳的原文／译文合并，避免相互覆盖。
  const timeline = useMemo(() => {
    if (lyrics === null) return null;
    const sorted = lyrics
      .filter((line) => Number.isFinite(line.time) && line.time >= 0)
      .map((line) => ({ ...line }))
      .sort((a, b) => a.time - b.time);
    const grouped: LyricLine[] = [];
    for (const line of sorted) {
      const last = grouped[grouped.length - 1];
      if (last && last.time === line.time) {
        last.content = [last.content, line.content].filter(Boolean).join("\n");
      } else {
        grouped.push(line);
      }
    }
    return grouped;
  }, [lyrics]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  useEffect(() => {
    // 小白璃修改：null 才运行演示队列；真实歌词不使用固定停留计时。
    if (timeline !== null || reduceMotion) return;
    let firstTick = true;
    const tick = () => {
      const reset = firstTick;
      firstTick = false;
      setQueue((previous) => advanceQueue(
        reset ? { items: [], nextId: 0, nextEntranceAt: 0 } : previous,
        performance.now(),
      ));
    };
    const timer = setInterval(tick, 50);
    return () => clearInterval(timer);
  }, [reduceMotion, timeline]);

  useEffect(() => {
    if (timeline === null) return;
    // 小白璃修改：Map 本身不通知 React，定时读取；仅当前句变化时更新索引。
    const syncTime = () => {
      const value: unknown = MusicRouter.getMap("currentTime");
      const time = typeof value === "number" && Number.isFinite(value) ? value : 0;
      let left = 0;
      let right = timeline.length;
      while (left < right) {
        const middle = Math.floor((left + right) / 2);
        if (timeline[middle].time <= time) left = middle + 1;
        else right = middle;
      }
      // 从当前播放位置重新定位，向前／向后跳转都不补播中间歌词。
      setCurrentIndex(left - 1);
    };
    syncTime();
    const timer = setInterval(syncTime, 50);
    return () => clearInterval(timer);
  }, [timeline]);

  // 小白璃修改：真实歌词为“下一句／当前句／上一句”，空时间戳行也参与定位以清空显示。
  const items: LyricItem[] = timeline !== null
    ? [currentIndex + 1, currentIndex, currentIndex - 1]
      .map((sentenceIndex, position) => ({
        id: sentenceIndex,
        sentenceIndex,
        position,
        phase: "holding" as const,
        readyAt: 0,
      }))
      .filter((item) => item.sentenceIndex >= 0 && item.sentenceIndex < timeline.length
        && timeline[item.sentenceIndex].content.trim().length > 0)
    : reduceMotion
      ? lyricPositions.map((_, position) => ({
          id: position, sentenceIndex: position, position,
          phase: "holding" as const, readyAt: 0,
        }))
      : queue.items;
  const contents = timeline ?? null;

  return (
    <div className="lyrics-lyrics-stage">
      {/* 小白璃修改：时间轴换句时保留旧句的轻移淡出，不改变歌词定位时钟。 */}
      <AnimatePresence>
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
            exit={{ opacity: 0, x: departure.x, y: departure.y,
              transition: { duration: reduceMotion ? 0 : exitDuration } }}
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
            className="lyrics-lyric-position"
            style={{
              left: position.left,
              top: position.top,
              visibility: waiting ? "hidden" : "visible",
            }}
          >
            {/* 居中定位、轻移与果冻形变分层，不改变外部布局。 */}
            <div className="lyrics-lyric-anchor">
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
                className={`lyrics-lyric-text lyrics-lyric-text-${position.name}`}
                // 小白璃修改：同时间戳的多行歌词保留换行。
                style={{ whiteSpace: "pre-line" }}
              >
                {contents !== null ? contents[item.sentenceIndex].content : sentences[item.sentenceIndex]}
              </motion.div>
            </div>
          </motion.div>
        );
      })}
      </AnimatePresence>
    </div>
  );
}
