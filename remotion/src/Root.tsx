import React from 'react';
import { Composition } from 'remotion';
import { TEMPLATES } from './config';
import { TikTokAd } from './compositions/TikTokAd';
import { FeedAd } from './compositions/FeedAd';
import { YouTubeAd } from './compositions/YouTubeAd';
import { StoryAd } from './compositions/StoryAd';
import { HeroVideo } from './compositions/HeroVideo';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="GavioTikTok"
        component={TikTokAd}
        {...TEMPLATES.tiktok}
        durationInFrames={TEMPLATES.tiktok.durationInSeconds * TEMPLATES.tiktok.fps}
      />
      <Composition
        id="GavioFeed"
        component={FeedAd}
        {...TEMPLATES.feed}
        durationInFrames={TEMPLATES.feed.durationInSeconds * TEMPLATES.feed.fps}
      />
      <Composition
        id="GavioYouTube"
        component={YouTubeAd}
        {...TEMPLATES.youtube}
        durationInFrames={TEMPLATES.youtube.durationInSeconds * TEMPLATES.youtube.fps}
      />
      <Composition
        id="GavioStory"
        component={StoryAd}
        {...TEMPLATES.story}
        durationInFrames={TEMPLATES.story.durationInSeconds * TEMPLATES.story.fps}
      />
      <Composition
        id="GavioHero"
        component={HeroVideo}
        {...TEMPLATES.hero}
        durationInFrames={TEMPLATES.hero.durationInSeconds * TEMPLATES.hero.fps}
      />
    </>
  );
};
