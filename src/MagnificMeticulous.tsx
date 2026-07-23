import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {BEATS, BEAT_STARTS, PALETTE} from "./tokens";
import {Scene01Cascade} from "./scenes/Scene01_Cascade";
import {Scene02Expand} from "./scenes/Scene02_Expand";
import {Scene03MenuPolygon} from "./scenes/Scene03_MenuPolygon";
import {Scene04RewriteDream} from "./scenes/Scene04_RewriteDream";
import {Scene05MuchToday} from "./scenes/Scene05_MuchToday";
import {Scene06Transforms} from "./scenes/Scene06_Transforms";
import {Scene07MagnificLockup} from "./scenes/Scene07_MagnificLockup";

const SCENE_COMPONENTS = [
  Scene01Cascade,
  Scene02Expand,
  Scene03MenuPolygon,
  Scene04RewriteDream,
  Scene05MuchToday,
  Scene06Transforms,
  Scene07MagnificLockup,
];

export const MagnificMeticulous: React.FC = () => {
  return (
    <AbsoluteFill style={{background: PALETTE.black}}>
      {BEATS.map((beat, i) => {
        const Scene = SCENE_COMPONENTS[i];
        return (
          <Sequence
            key={beat.name}
            durationInFrames={beat.duration}
            from={BEAT_STARTS[i]}
            name={beat.name}
            premountFor={20}
          >
            <Scene />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
