import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { SfxCue, SfxName } from "./tokens";

const SFX_FILES: Record<SfxName, string> = {
  whoosh_deep: "pro_whoosh_deep.wav",
  air_swipe: "pro_air_swipe.wav",
  wood_pop: "pro_wood_pop.wav",
  cinema_boom: "pro_cinema_boom.wav",
  iris_organic: "pro_iris_organic.wav",
  warm_chime: "pro_warm_chime.wav",
  whip_fast: "pro_whip_fast.wav",
  heavy_slam: "pro_heavy_slam.wav",
  soft_pop: "pro_soft_pop.wav",
  card_slide: "pro_card_slide.wav",
  strobe_hit: "pro_strobe_hit.wav",
  pixel_materialize: "pro_pixel_materialize.wav",
  niqab_sub_boom: "niqab_sub_boom_short.wav",
  niqab_sub_swell: "niqab_sub_swell_intro.wav",
  niqab_sub_whoosh: "niqab_sub_whoosh_riser.wav",
};

// ============================================================================
// MASTER AUDIO TRACK (-14.0 LUFS normalized narrator voice, ZERO music)
// ============================================================================
export const MasterAudioTrack: React.FC<{
  src: string;
  volume?: number;
  startFrom?: number;
  endAt?: number;
}> = ({ src, volume = 1.0, startFrom, endAt }) => {
  return (
    <Audio
      src={staticFile(src)}
      volume={volume}
      startFrom={startFrom}
      endAt={endAt}
    />
  );
};

// ============================================================================
// ORGANIC SFX LAYER (Subtle organic polish, default volume 0.22)
// ============================================================================
export const OrganicSfxLayer: React.FC<{
  cues: SfxCue[];
  basePath?: string;
}> = ({ cues, basePath = "pro_sfx" }) => {
  const { fps } = useVideoConfig();

  return (
    <>
      {cues.map((cue, idx) => {
        const from = Math.max(0, Math.round(cue.atSec * fps));
        const durationInFrames = Math.max(
          1,
          Math.round((cue.durationSec ?? 0.9) * fps)
        );
        return (
          <Sequence
            key={`${cue.sfx}-${idx}-${from}`}
            from={from}
            durationInFrames={durationInFrames}
          >
            <Audio
              src={staticFile(`${basePath}/${SFX_FILES[cue.sfx]}`)}
              volume={cue.volume ?? 0.22}
            />
          </Sequence>
        );
      })}
    </>
  );
};
