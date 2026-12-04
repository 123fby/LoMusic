import type {
  Search,
  Anime,
  searchtype,
  Music,
  LyricsArtist,
  AnimeTitle,
  MusicTitle,
} from "@/models/search";
import { AnimeSearchModel } from "./search/animesearch";
import { MusicSearchModel } from "./search/musicsearch";
import { LyricsModel } from "./search/lyrics";
import type { Lyrics } from "@/models/maincontent/lyrics/lyrics";
export class SearchModel {
  private static searches: Array<Search> = [];
  private static async addSearch(search: Search): Promise<void> {
    SearchModel.searches = SearchModel.searches.filter(
      (history) =>
        !(
          history.name === search.name &&
          history.searchtype === search.searchtype
        ),
    );
    if (SearchModel.searches.length >= 4) {
      SearchModel.removeH();
    }
    const __t = search.anime;
    if ((await __t).length === 0) {
      console.log("addSearch anime: ", search.anime);
      throw new Error("Cannot add search with error search result");
    }
    SearchModel.searches.push(search);
  }
  private static removeH(): void {
    SearchModel.searches = SearchModel.searches.slice(1);
  }
  public static async makeSearch(
    search: string,
    searchtype: searchtype,
  ): Promise<void> {
    if (search.length === 0) {
      console.log(SearchModel.searches);
      throw new Error("Search cannot be empty");
    }
    let newSearch: Search;
    switch (searchtype) {
      case "animename":
        newSearch = {
          name: search,
          searchtype: "animename",
          anime: SearchModel.searchMusic("animename", search),
        };
        break;

      case "musicname":
        newSearch = {
          name: search,
          searchtype: "musicname",
          anime: SearchModel.searchMusic("musicname", search),
        };
        break;

      default:
        throw new Error(`不支持的搜索类型：${searchtype}`);
    }
    await SearchModel.addSearch(newSearch);
    console.log("makeSearch func :", SearchModel.searches);
  }
  public static getSearches(): Array<Search> {
    return SearchModel.searches;
  }
  public static getCurrentSearch(): Search {
    return SearchModel.searches[SearchModel.searches.length - 1];
  }
  public static searchMusic(
    searchtype: "animename",
    search: string,
  ): Promise<Anime[]>;
  public static searchMusic(
    searchtype: "musicname",
    search: string,
  ): Promise<Music[]>;
  public static searchMusic(
    searchtype: searchtype,
    search: string,
  ): Promise<Anime[] | Music[]>;
  public static async searchMusic(
    searchtype: searchtype,
    search: string,
  ): Promise<Array<Anime | Music>> {
    const Model = SearchModel.dispatch(searchtype);
    return await Model.searchMusic(search);
  }
  public static async getVedioUrl(): Promise<string> {
    const searchtype = SearchModel.getSearchType();
    const Model = SearchModel.dispatch(searchtype);
    return await Model.getVedioUrl(SearchModel);
  }
  public static async getAudioUrl(): Promise<string> {
    const searchtype = SearchModel.getSearchType();
    const Model = SearchModel.dispatch(searchtype);
    return await Model.getAudioUrl(SearchModel);
  }
  public static async getImageUrl(): Promise<string> {
    const searchtype = SearchModel.getSearchType();
    const Model = SearchModel.dispatch(searchtype);
    console.log("Model: " + Model.toString());
    return await Model.getImageUrl(SearchModel);
  }
  public static async getTitle(): Promise<AnimeTitle | MusicTitle> {
    const searchtype = SearchModel.getSearchType();
    const Model = SearchModel.dispatch(searchtype);
    return await Model.getTitle(SearchModel);
  }
  private static getSearchType(): Search["searchtype"] {
    const type = SearchModel.getCurrentSearch();
    return type.searchtype;
  }
  public static async getArtistName(): Promise<LyricsArtist> {
    const searchtype = SearchModel.getSearchType();
    const Model = SearchModel.dispatch(searchtype);
    return await Model.getArtistName(SearchModel);
  }
  public static async changeAudioUrl(direct: boolean): Promise<void> {
    switch (direct) {
      case false:
        AnimeSearchModel.changeAudioUrl(-1);
        break;
      case true:
        AnimeSearchModel.changeAudioUrl(1);
        break;
    }
  }
  private static dispatch(
    searchtype: Search["searchtype"] | searchtype,
  ): typeof AnimeSearchModel | typeof MusicSearchModel {
    switch (searchtype) {
      case "animename":
        return AnimeSearchModel;
      case "musicname":
        return MusicSearchModel;
    }
  }
  public static async getLyrics(): Promise<Lyrics[] | null> {
    const musicName = await SearchModel.getTitle();
    const artistName = await SearchModel.getArtistName();
    const combinations: Array<
      [string | null | undefined, string | null | undefined]
    > = [
      [musicName.native, artistName.main],
      [musicName.native, artistName.native],
      [musicName.romaji, artistName.main],
      [musicName.romaji, artistName.native],
    ];
    const searched = new Set<string>();
    for (const [title, artist] of combinations) {
      const trackName = title?.trim();
      const artistName = artist?.trim();
      if (!trackName || !artistName) continue;
      const key = JSON.stringify([trackName, artistName]);
      if (searched.has(key)) continue;
      searched.add(key);
      const lyricsRecord = await LyricsModel.searchLyrics(
        trackName,
        artistName,
      );
      if (lyricsRecord !== null && lyricsRecord.length > 0) {
        return lyricsRecord;
      }
    }
    return null;
  }
}
