import { motion, useReducedMotion } from 'motion/react';
import './BorderStars.css'
import { Sparkle } from 'lucide-react';
import { useState } from 'react';
export function BorderStars() {
  const reduceMotion = useReducedMotion();
  const [stars] = useState(() =>
    Array.from({ length: 12 }, (_, id) => {
      const edge = id % 4;
      const position = 8 + Math.random() * 84;

      return {
        id,
        // 上、右、下、左，每条边各三颗
        left: edge === 1 ? 100 : edge === 3 ? 0 : position,
        top: edge === 0 ? 0 : edge === 2 ? 100 : position,
        size: 10 + Math.random() * 8,
        delay: Math.random() * 3,
        duration: 2 + Math.random() * 2,
      };
    }),
  );

  return (
    <div className="border-stars" aria-hidden="true">
      {stars.map((star) => (
        <span
          key={star.id}
          className="border-star-position"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
          }}
        >
          <motion.span
            className="border-star"
            animate={
              reduceMotion
                ? { opacity: 0.6, scale: 1 }
                : {
                    opacity: [0.2, 0.9, 0.2],
                    scale: [0.7, 1.4, 0.7],
                  }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    duration: star.duration,
                    delay: star.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
          >
            <Sparkle size={star.size} strokeWidth={1.5} />
          </motion.span>
        </span>
      ))}
    </div>
  );
}