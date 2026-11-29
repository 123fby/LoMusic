import "./Navigation.css";
import type { searchtype } from "@/models/search";
import { useNavigate } from "react-router";
import { SearchModel } from "@/viewmodles/search";
import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";

function Navigation() {
  const [search, setSearch] = useState("");
  return (
    // Kawaikute Gomen
    // Uchiage Hanabi
    <nav className="top-nav">
      <form
        onSubmit={(input) => {
          input.preventDefault();
        }}
      >
        <Nav setSearch={setSearch} search={search} />
      </form>
    </nav>
  );
}
function Nav({
  search,
  setSearch,
}: {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
}) {
  const navigate = useNavigate();
  const [isHistory, setIsHistory] = useState<boolean>(false);
  const [searchmodel, setsearchmodel] = useState<string>("动漫名模式");
  const [ischanged, setischanged] = useState<boolean>(true);
  const [searchtype, setsearchtype] = useState<searchtype>("animename");
  const boxRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const box = boxRef.current;
      const target = event.target;
      if (box && target instanceof Node && !box.contains(target)) {
        setIsHistory(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  return (
    <>
      <div className="search_input_wrapper" ref={boxRef}>
        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClick={() => setIsHistory(true)}
        />

        <AnimatePresence>
          {isHistory&& (
            <SearchHistories key="search-histories" setSearch={setSearch} />
          )}
        </AnimatePresence>
      </div>
      <button
        type="submit"
        className="search_button"
        onClick={async () => {
          await SearchModel.makeSearch(search, searchtype);
          console.log("searchType: " + searchtype);
          navigate("/app/navcontent", { state: { search: search } });
        }}
      >
        搜索
      </button>

      <label className="cyberpunk-checkbox-label">
        <input
          type="checkbox"
          className="cyberpunk-checkbox"
          onClick={() => {
            if (ischanged) {
              setsearchmodel("音乐名模式");
              setischanged(false);
              setsearchtype("musicname");
            } else {
              setsearchmodel("动漫名模式");
              setischanged(true);
              setsearchtype("animename");
            }
          }}
        />
        {searchmodel}
      </label>
    </>
  );
}
export default Navigation;
function SearchHistories({
  setSearch,
}: {
  setSearch: React.Dispatch<React.SetStateAction<string>>;
}) {
  return (
    <motion.div
      className="search_histories"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{
        duration: 0.4,
        ease: "easeInOut",
      }}
    >
      {SearchModel.getSearches().map((search, index) => (
        <div
          key={index}
          className="search_history"
          onClick={() => {
            setSearch(search.name);
            console.log("search history clicked: " + search.name);
          }}
        >
          {search.name}
        </div>
      ))}
    </motion.div>
  );
}
