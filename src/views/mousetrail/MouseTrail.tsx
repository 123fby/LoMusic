import { BAClickFX } from "ba-click-fx";
import { useEffect } from "react";

export default function MouseTrail() {
  useEffect(() => {
    const fx = new BAClickFX();
    fx.setThemeColor("#FFA6C9");
    fx.updateConfig({
      trailAlways: true,
      clickEnabled: true,
      trailEnabled: true,
      scale: 0.8,
      opacity: 0.8,
      inputSamplingRate: 60,
      trailTimeScale: 0.8,
    });
    return () => {
      fx.destroy();
    };
  }, []);

  return null;
}
