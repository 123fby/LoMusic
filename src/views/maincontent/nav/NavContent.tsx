// import {SearchModel} from "@/viewmodles/search"
// import {useState} from "react";
import "./NavContent.css";
import "./Page0.css";
import { Caption } from "@/models/caption";
import miku from "@/assets/images/miku.jpg";
import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { SearchModel } from "@/viewmodles/search";
import { MusicRouter } from "@/viewmodles/musicrouter";
import { ChevronLeft, ChevronRight } from "lucide-react";
// import {useState} from "react";
function NavContent() {
  const location = useLocation();
  // oxlint-disable-next-line no-unused-vars
  // const [page, setPage] = useState(0);
  return (
    <>
      <div className="nav">
        <div className="nav-h1-wrapper">
          {" "}
          <h1 className="nav-h1">{location.state?.search}</h1>
        </div>
        <Page0 />
      </div>
    </>
  );
}
export default NavContent;
function Page0() {
  const location = useLocation();
  const [animeImage, setAnimeImage] = useState<string>(miku);
  useEffect(() => {
    let cancelled = false;
    async function loadImage() {
      try {
        const imageurl = await SearchModel.getImageUrl();

        if (!cancelled) {
          setAnimeImage(imageurl);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("获取搜索图片失败:", error);
        }
      }
    }
    void loadImage();
    return () => {
      cancelled = true;
    };
  }, [location]);
  return (
    <>
      <div className="page0">
        <ChevronLeft className="page0-chevron" />
        <div className="page0-center-left"></div>
        <div className="page0-center">
          <img
            src={animeImage}
            alt=""
            className="page0-center-img"
            onClick={() => {
              const func = async () => await MusicRouter.setUrl(hook);
              const hook = MusicRouter.gethook("musicurl");
              func();
            }}
          />
        </div>
        <div className="page0-center-right">{Caption[0]}</div>
        <ChevronRight className="page0-chevron" />
      </div>
    </>
  );
}
