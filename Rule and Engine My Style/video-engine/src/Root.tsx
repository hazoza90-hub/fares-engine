import React from "react";
import { Composition } from "remotion";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "./engine";
import { Video01HobAlshahawat, VIDEO01_DURATION_FRAMES } from "./videos/Video01HobAlshahawat";
import { Video02TazyinAlharam } from "./videos/Video02TazyinAlharam";
import { Video03AlaayadSharia, VIDEO03_DURATION_FRAMES } from "./videos/Video03AlaayadSharia";
import { Bench3ncczDub, BENCH_3NCCZ_DURATION_FRAMES } from "./benchmarks/Bench3ncczDub";
import {
  BenchFaresNiqab,
  BENCH_FARES_NIQAB_DURATION_FRAMES,
  BENCH_FARES_NIQAB_FPS,
} from "./benchmarks/BenchFaresNiqab";
import {
  BenchFaresMosques,
  BENCH_FARES_MOSQUES_DURATION_FRAMES,
  BENCH_FARES_MOSQUES_FPS,
} from "./benchmarks/BenchFaresMosques";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Video01HobAlshahawat"
        component={Video01HobAlshahawat}
        durationInFrames={VIDEO01_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Video01HobAlshahawat3DDraft"
        component={Video01HobAlshahawat}
        defaultProps={{ mode3D: true }}
        durationInFrames={Math.ceil(VIDEO01_DURATION_FRAMES / 2)}
        fps={30}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Video02TazyinAlharam"
        component={Video02TazyinAlharam}
        durationInFrames={4474}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Video03AlaayadSharia"
        component={Video03AlaayadSharia}
        durationInFrames={VIDEO03_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Video03AlaayadShariaDraft"
        component={Video03AlaayadSharia}
        durationInFrames={Math.ceil(VIDEO03_DURATION_FRAMES / 2)}
        fps={30}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Bench3ncczDub"
        component={Bench3ncczDub}
        durationInFrames={BENCH_3NCCZ_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="BenchFaresNiqab"
        component={BenchFaresNiqab}
        durationInFrames={BENCH_FARES_NIQAB_DURATION_FRAMES}
        fps={BENCH_FARES_NIQAB_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="BenchFaresMosques"
        component={BenchFaresMosques}
        durationInFrames={BENCH_FARES_MOSQUES_DURATION_FRAMES}
        fps={BENCH_FARES_MOSQUES_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  );
};
