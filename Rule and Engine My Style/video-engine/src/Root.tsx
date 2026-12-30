import React from "react";
import { Composition } from "remotion";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "./engine";
import { Video01HobAlshahawat, VIDEO01_DURATION_FRAMES } from "./videos/Video01HobAlshahawat";
import { Video02TazyinAlharam } from "./videos/Video02TazyinAlharam";
import { Video03AlaayadSharia, VIDEO03_DURATION_FRAMES } from "./videos/Video03AlaayadSharia";
import { Video04AbwabAlnaeim, VIDEO04_DURATION_FRAMES } from "./videos/Video04AbwabAlnaeim";
import {
  Video04DirectorPreview,
  VIDEO04_PREVIEW_FPS,
  VIDEO04_PREVIEW_FRAMES,
} from "./videos/Video04DirectorPreview";
import { Preview20sOpenWorld2D } from "./videos/Preview20sOpenWorld2D";
import { Preview11sAliveCreep } from "./videos/Preview11sAliveCreep";
import { Preview10sCamera25D } from "./videos/Preview10sCamera25D";
import {
  ChannelLogoSquare,
  ChannelLogoCircle,
  ChannelBanner16x9,
} from "./branding/ChannelBranding";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Preview10sCamera25D"
        component={Preview10sCamera25D}
        durationInFrames={630}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="ChannelLogoSquare"
        component={ChannelLogoSquare}
        durationInFrames={1}
        fps={1}
        width={2048}
        height={2048}
      />
      <Composition
        id="ChannelLogoCircle"
        component={ChannelLogoCircle}
        durationInFrames={1}
        fps={1}
        width={2048}
        height={2048}
      />
      <Composition
        id="ChannelBanner16x9"
        component={ChannelBanner16x9}
        durationInFrames={1}
        fps={1}
        width={2560}
        height={1440}
      />
      <Composition
        id="Video04DirectorPreview"
        component={Video04DirectorPreview}
        durationInFrames={VIDEO04_PREVIEW_FRAMES}
        fps={VIDEO04_PREVIEW_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Video04AbwabAlnaeimDraft"
        component={Video04AbwabAlnaeim}
        durationInFrames={Math.ceil(VIDEO04_DURATION_FRAMES / 2)}
        fps={30}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Video04AbwabAlnaeim"
        component={Video04AbwabAlnaeim}
        durationInFrames={VIDEO04_DURATION_FRAMES}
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
        id="Video03AlaayadSharia"
        component={Video03AlaayadSharia}
        durationInFrames={VIDEO03_DURATION_FRAMES}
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
        id="Video01HobAlshahawat"
        component={Video01HobAlshahawat}
        durationInFrames={VIDEO01_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Preview11sAliveCreep"
        component={Preview11sAliveCreep}
        durationInFrames={660}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="Preview20sOpenWorld2D"
        component={Preview20sOpenWorld2D}
        durationInFrames={1230}
        fps={VIDEO_FPS}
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
    </>
  );
};
