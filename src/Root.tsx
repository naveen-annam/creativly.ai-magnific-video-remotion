import React from "react";
import {Composition} from "remotion";
import {MagnificMeticulous} from "./MagnificMeticulous";
import {TOTAL_DURATION, VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from "./tokens";
import "./styles.css";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      component={MagnificMeticulous}
      durationInFrames={TOTAL_DURATION}
      fps={VIDEO_FPS}
      height={VIDEO_HEIGHT}
      id="MagnificMeticulous"
      width={VIDEO_WIDTH}
    />
  );
};
