import { MusicRouter } from "./musicrouter";

export async function changeMusic({
  nextDirection,
  setDirection,
  setChangeCount,
}: {
  nextDirection: -1 | 1;
  setDirection: React.Dispatch<React.SetStateAction<-1 | 1>>;
  setChangeCount: React.Dispatch<React.SetStateAction<number>>;
}) {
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

export async function setSelectedMusic() {
  try {
    await MusicRouter.setUrl(MusicRouter.gethook("musicurl"));
    await MusicRouter.getLyrics();
  } catch (error) {
    console.error("更新播放歌曲失败:", error);
  }
}
