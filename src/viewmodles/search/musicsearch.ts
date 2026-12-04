import type { LyricsArtist, Music, MusicTitle } from "@/models/search";
import { musicsearchtemplate } from "@/models/search";
import miku from "@/assets/images/miku.jpg";
import type { SearchModel } from "../search";
export class MusicSearchModel {
  public static toString(): string {
    return "MusicSearchModel";
  }
  public static async searchMusic(search: string): Promise<Array<Music>> {
    const response = await fetch("https://graphql.animethemes.moe/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: musicsearchtemplate,
        variables: { query: search },
      }),
    });
    if (!response.ok) {
      throw new Error("name not found: "+search);
    }
    const json = await response.json();
    return json.data.songPagination.data;
  }
  public static async getVedioUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    const data = await currentSearch.anime;
    return data[0].animethemes[0].animethemeentries[0].videos["nodes"][0].link;
  }
  public static async getAudioUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    console.log("currentSearch: " , currentSearch);
    const data = await currentSearch.anime;
    return data[1].animethemes[0].animethemeentries[0].videos["nodes"][0][
      "audio"
    ]["link"];
  }
  public static async getImageUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    if (currentSearch["searchtype"] != "musicname") {
      throw new Error("searchtype is not musicname");
    }
    const data = await currentSearch.anime;
    console.log(data);
    const tmp = data[0].animethemes[0].anime["images"]["nodes"];
    const res_big = tmp.find((facet) => facet["facet"] == "LARGE_COVER");
    if (res_big) {;
        console.log(res_big);
      return res_big["link"];
    }  else {
      return miku;
    }
  }
  public static async getArtistName(cls: typeof SearchModel): Promise<LyricsArtist> {
     const currentSearch = cls.getCurrentSearch();
    if (currentSearch["searchtype"] != "musicname") {
      throw new Error("searchtype is not musicname");
    }
    const data = await currentSearch.anime;
    return data[0].performances[0].artist.name;
  }
  public static async getTitle(cls: typeof SearchModel): Promise<MusicTitle> {
    const currentSearch = cls.getCurrentSearch();
    if (currentSearch["searchtype"] != "musicname") {
      throw new Error("searchtype is not musicname");
    }
    const data = await currentSearch.anime;
    return data[0].title;
  }
}
