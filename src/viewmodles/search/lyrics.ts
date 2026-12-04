import type { LyricsRecord, Lyrics } from "@/models/maincontent/lyrics/lyrics";
import { Lrc } from "lrc-kit";
export class LyricsModel {
  public static async searchLyrics(
    musicName: string,
    artistName: string,
  ): Promise<Lyrics[] | null> {
    const params = new URLSearchParams({
      track_name: musicName,
      artist_name: artistName,
    });

    const response = await fetch(
      `https://lrclib.net/api/search?${params.toString()}`,
      {
        headers: {
          "Lrclib-Client":
            "LoMusic/0.0.0 (https://github.com/KerinLolo/LoMusic)",
        },
      },
    );

    if (!response.ok) {
      if (response.status === 429) {
        const retryAfter = response.headers.get("Retry-After");
        throw new Error(
          `歌词请求过于频繁，请稍后重试：${retryAfter ?? "未知"}秒`,
        );
      }

      throw new Error(`获取歌词失败：${response.status}`);
    }

    const data: LyricsRecord[] = await response.json();
    console.log("LyricsModel.searchLyrics", data);
    const lyrics =
      data.find((item) => item.syncedLyrics?.trim())?.syncedLyrics ?? null;

    if (!lyrics) {
      console.log("LyricsModel.searchLyrics: ", "No synced lyrics found");
      return null;
    }
    const formattedLyrics = LyricsModel.formatLyrics(lyrics);
    return formattedLyrics.length > 0 ? formattedLyrics : null;
  }
  public static formatLyrics(lyrics: string) {
    const lyr = Lrc.parse(lyrics, { enhanced: false });
    const res = lyr.lyrics.map((item) => ({
      time: item.timestamp,
      content: item.content,
    }));
    return res;
  }
}
