import "./MainContent.css";
import { AnimatePresence, motion } from "motion/react";
import { useLocation, useOutlet } from "react-router";

function AnimatedOutlet() {
    const location = useLocation();
    const outlet = useOutlet();

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
            >
                {outlet}
            </motion.div>
        </AnimatePresence>
    );
}
function MainContent() {
  return (
    <main className="content">
      <AnimatedOutlet />
    </main>
  );
}
export default MainContent;
