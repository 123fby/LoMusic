import {motion} from 'framer-motion';

function Lyrics() {
    return(
        <>
        <div>
            <p color="red"> 歌词展示页面</p>
           <motion.button
           style={{backgroundColor: "rgba(220, 220, 220, 0.5)",width: "100px",height: "50px"}}
  initial={{ opacity: 0 }}
  whileHover={{ backgroundColor: "rgba(220, 220, 220, 1)" }}
  whileTap={{ backgroundColor: "rgba(255, 255, 255, 1)" }}
  whileInView={{ opacity: 1 }} 
/>
        </div>
        </>
    )
}   
export default Lyrics;