import type { Anime } from "@/models/search";
import { animesearchtemplate } from "@/models/search";
import miku from "@/assets/images/miku.jpg";
import type { SearchModel } from "../search";
export class AnimeSearchModel {
  public static toString(){
    return "AnimeSearchModel";
  }
  public static async searchMusic(search: string): Promise<Array<Anime>> {
    const response = await fetch("https://graphql.animethemes.moe/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: animesearchtemplate,
        variables: { query: search },
      }),
    });
    const json = await response.json();
    return json.data.search.anime;
  }
  public static async getVedioUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    const data = await currentSearch.anime;
    return data[0].animethemes[0].animethemeentries[0].videos["nodes"][0].link;
  }
  public static async getAudioUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    console.log("currentSearch: " + currentSearch);
    const data = await currentSearch.anime;
    return data[0].animethemes[0].animethemeentries[0].videos["nodes"][0][
      "audio"
    ]["link"];
  }
  public static async getImageUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    if (currentSearch["searchtype"] != "animename") {
      throw new Error("searchtype is not animename");
    }
    const data = await currentSearch.anime;
    console.log(data);
    const tmp = data[0].images["nodes"];
    const res_big = tmp.find((facet) => facet["facet"] == "LARGE_COVER");
    if (res_big) {
        console.log(res_big);
      return res_big["link"];
    } else {
      return miku;
    }
  }
  public static async getTitle(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    if (currentSearch["searchtype"] != "animename") {
      throw new Error("searchtype is not animename");
    }
    const data = await currentSearch.anime;
    return data[0].animethemes[0].song.title.romaji;
  }
}
