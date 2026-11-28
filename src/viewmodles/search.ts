import type { Search, Anime, searchtype, Music } from "@/models/search";
import { AnimeSearchModel } from "./search/animesearch";
import { MusicSearchModel } from "./search/musicsearch";
export class SearchModel {
  private static searches: Array<Search> = [];
  private static addSearch(search: Search): void {
  SearchModel.searches = SearchModel.searches.filter(
    (history) =>
      !(
        history.name === search.name &&
        history.searchtype === search.searchtype
      ),
  );
  if (SearchModel.searches.length >= 4) {
    SearchModel.remove();
  }
  SearchModel.searches.push(search);
}
  private static remove(): void {
    SearchModel.searches = SearchModel.searches.slice(1);
  }
  public static makeSearch(search: string, searchtype: searchtype): void {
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
    SearchModel.addSearch(newSearch);
    console.log(SearchModel.searches);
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
    searchtype:searchtype,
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
    return await Model.getVedioUrl(SearchModel);
  }
  public static async getImageUrl(): Promise<string> {
    const searchtype = SearchModel.getSearchType();
    const Model = SearchModel.dispatch(searchtype);
    console.log("Model: "+Model.toString());
    return await Model.getImageUrl(SearchModel);
  }
  private static getSearchType(): Search["searchtype"] {
    const type = SearchModel.getCurrentSearch();
    return type.searchtype;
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
}
