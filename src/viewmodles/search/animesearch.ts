import type { Anime, AnimeTitle, LyricsArtist } from "@/models/search";
import { animesearchtemplate, __animeSearchtemplate } from "@/models/search";
import miku from "@/assets/images/miku.jpg";
import type { SearchModel } from "../search";
interface _AnimeSearch{
   musicData:Anime[]
   musicIndex : number 
   animeIndex: number 
}
export class AnimeSearchModel {
  public static musicData:_AnimeSearch = {
    musicData: [],
    musicIndex: 0,
    animeIndex: 0,
  }
  public static toString() {
    return "AnimeSearchModel";
  }
  public static async searchMusic(search: string): Promise<Array<Anime>> {

    try {
      const __response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          query: __animeSearchtemplate,
          variables: { search: search },
        }),
      });
      if (!__response.ok) {
        throw new Error("name not switched and implement romaji search (it will not work if search is chinese )");
      }
      const sear = await __response.json();
      console.log(sear.data.Media);
      const response = await fetch("https://graphql.animethemes.moe/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: animesearchtemplate,
          variables: { query: sear.data.Media.title.romaji },
        }),
      });
      const json = await response.json();
      AnimeSearchModel.musicData.musicData = json.data.search.anime;
      AnimeSearchModel.musicData.animeIndex = 0;
      AnimeSearchModel.musicData.musicIndex = 0;
      return json.data.search.anime;
    } catch (e) {
      console.log("searchMusic func: "+e);
      const response = await fetch("https://graphql.animethemes.moe/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: animesearchtemplate,
          variables: { query: search },
        }),
      });
      if (!response.ok) {
        throw new Error("name not found: "+search);
      }
      const json = await response.json();
      AnimeSearchModel.musicData.musicData = json.data.search.anime;
      AnimeSearchModel.musicData.animeIndex = 0;
      AnimeSearchModel.musicData.musicIndex = 0;
      return json.data.search.anime;
    }
  }
  public static async getVedioUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    const data = await currentSearch.anime;
    return data[AnimeSearchModel.musicData.animeIndex].animethemes[AnimeSearchModel.musicData.musicIndex].animethemeentries[0].videos["nodes"][0].link;
  }
  public static async getAudioUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    console.log("currentSearch: " ,currentSearch);
    const data = await currentSearch.anime;
    return data[AnimeSearchModel.musicData.animeIndex].animethemes[AnimeSearchModel.musicData.musicIndex].animethemeentries[0].videos["nodes"][0][
      "audio"
    ]["link"];
  }
  public static async getImageUrl(cls: typeof SearchModel): Promise<string> {
    const currentSearch = cls.getCurrentSearch();
    if (currentSearch["searchtype"] != "animename") {
      throw new Error("searchtype is not animename");
    }
    console.debug("currentSearch: " , currentSearch);
    const data = await currentSearch.anime;
    console.log("imageUrlData: ",data);
    const tmp = data[AnimeSearchModel.musicData.animeIndex].images["nodes"];
    const res_big = tmp.find((facet) => facet["facet"] == "LARGE_COVER");
    if (res_big) {
      console.log(res_big);
      return res_big["link"];
    } else {
      return miku;
    }
  }
  public static async getArtistName(cls: typeof SearchModel): Promise<LyricsArtist> {
        const currentSearch = cls.getCurrentSearch();
    if (currentSearch["searchtype"] != "animename") {
      throw new Error("searchtype is not animename");
    }
    const data = await currentSearch.anime;
    return data[AnimeSearchModel.musicData.animeIndex].animethemes[AnimeSearchModel.musicData.musicIndex].song.performances[0].artist.name;
  }
  public static async getTitle(cls: typeof SearchModel): Promise<AnimeTitle> {
    const currentSearch = cls.getCurrentSearch();
    if (currentSearch["searchtype"] != "animename") {
      throw new Error("searchtype is not animename");
    }
    const data = await currentSearch.anime;
    return data[AnimeSearchModel.musicData.animeIndex].animethemes[AnimeSearchModel.musicData.musicIndex].song.title;
  }
  public static changeAudioUrl(direction:-1|1) {
    const state = AnimeSearchModel.musicData;
    const musicData =state.musicData;
    AnimeSearchModel.switchAnime(direction, state, musicData);
    // return musicData[state.animeIndex].animethemes[state.musicIndex].animethemeentries[0].videos["nodes"][0][
    //   "audio"
    // ]["link"]; 
  }                                                      
         
  private static switchAnime(direction: -1 | 1, state:_AnimeSearch, musicData: _AnimeSearch["musicData"]) {
        switch (direction) {
      case 1:
        if(state.musicIndex== musicData[state.animeIndex].animethemes.length-1) {
          if(state.animeIndex == musicData.length-1) {
            state.animeIndex = 0;
          }else {
            state.animeIndex++;
          }
          state.musicIndex = 0;
        } else {
          state.musicIndex++;
        }
        break;
      case -1:
        if(state.musicIndex == 0) {
          if(state.animeIndex == 0) {
            state.animeIndex = musicData.length-1;
          }else {
            state.animeIndex--;
          }
          state.musicIndex = musicData[state.animeIndex].animethemes.length-1;
        }
        else {
          state.musicIndex--;
        }
        break;
    }
  }
}
