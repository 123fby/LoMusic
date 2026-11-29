export interface AnimeSearch {
  name: string;
  searchtype: "animename";
  anime: Promise<Anime[]>;
}
export interface MusicSearch {
  name: string;
  searchtype: "musicname";
  anime: Promise<Music[]>;
}
export type Search = AnimeSearch | MusicSearch;
export type searchtype = "animename"|"musicname";
export const animesearchtemplate: string = `query SearchAnime($query: String!) {
  search(search: $query) {
    anime {
      slug
      title { romaji }
      images {
        nodes{
          link
          facet
        }
      }
      animethemes {
        sequence
        type
        song { title { romaji } }
        animethemeentries {
          videos {
            nodes {          
              basename
              link
              audio {
                link         
              }
            }
          }
        }
      }
    }
  }
}`;
export const __animeSearchtemplate:string=`
query ($search: String) {
    Media(search: $search, type: ANIME ) {
      id
      title {
        native
        romaji
        english
      }
    }
}
`;
export const musicsearchtemplate: string = `query Search($query: String!) {
  songPagination(titleRomaji: $query, first: 5) {
    data {
      title {
        romaji
      }
      animethemes {
        anime {
          title {
            romaji
          }
          images {
            nodes {
              link
              facet
            }
          }
        }
        animethemeentries {
          videos {
            nodes {
              link
              audio {
                link
              }
            }
          }
        }
      }
    }
  }
}`;
  

export interface Anime {
  slug: string;
  title: AnimeTitle;
  images: {
    nodes: AnimeImageslink[];
  };
  animethemes: AnimeTheme[];
}

export interface AnimeTitle {
  romaji: string;
}

export interface AnimeImageslink {
  link: string;
  facet: string;
}

export interface AnimeTheme {
  sequence: string | null;
  type: string;
  song: {
    title: AnimeTitle;
  };
  animethemeentries: AnimeThemeEntry[];
}

export interface AnimeThemeEntry {
  videos: {
    nodes: AnimeNode[];
  };
}

export interface AnimeNode {
  basename: string;
  link: string;
  audio: {
    link: string;
  };
}


export interface Music {
  // 歌曲标题
  title: MusicTitle;
  animethemes: MusicTheme[];
}

export interface MusicTitle {
  romaji: string;
}

export interface MusicTheme {
  anime: MusicAnime;
  animethemeentries: MusicThemeEntry[];
}

export interface MusicAnime {
  // 歌曲所关联的动漫标题
  title: MusicTitle;
  images: {
    nodes: MusicImageslink[];
  };
}

export interface MusicImageslink {
  link: string;
  facet: string;
}

export interface MusicThemeEntry {
  videos: {
    nodes: MusicNode[];
  };
}

export interface MusicNode {
  link: string;
  audio: {
    link: string;
  };
}
// export interface Anime{
//   slug?: string;
//   title: AnimeTitle;
//   images:{
//     nodes:AnimeImageslink[];
//   }
//   animethemes: AnimeTheme[];
  
// }
// export interface AnimeImageslink {
//   link: string;
//   facet?: string;
// }
// export interface AnimeTitle {
//   romaji: string;
// }
// export interface AnimeTheme {
//   sequence: string|null;
//   type: string;
//   song: { title: { romaji: string } };
//   animethemeentries: AnimeThemeEntry[];
// }
// export interface AnimeThemeEntry {
//   videos: {
//     nodes:AnimeNode[];
//   }
// }
// export interface AnimeNode {
//   /** link vediourl
//    *  audio link musicurl
//    */
//   basename?: string;
//   link: string;  
//   audio: { link: string };
// }