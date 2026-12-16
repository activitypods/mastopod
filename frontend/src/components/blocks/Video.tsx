import { useEffect, useMemo, useRef } from 'react';
import { useTranslate } from '@refinedev/core';
import { Typography } from 'antd';
import Hls from 'hls.js';

import BaseActivityBlock from './BaseActivityBlock';
import ExpandableContent from './ExpandableContent';
import type { BlockProps } from './ObjectBlock';
import { arrayOf, literal, urlOf } from '../../utils';
import { getContent } from '../../utils/content';

const Video = ({ object, activity, objectUri, link }: BlockProps) => {
  const translate = useTranslate();
  const videoRef = useRef<HTMLVideoElement>(null);

  const sources = useMemo(() => {
    const urls = arrayOf<any>(object.url).filter(url => typeof url === 'object');
    const hlsSource = urls.find(url => url.mediaType === 'application/x-mpegURL');
    // PeerTube gives the MP4 files in the tags of the HLS playlist
    const directSources = [...urls, ...arrayOf<any>(hlsSource?.tag)]
      .filter(url => url.mediaType?.startsWith('video/'))
      .sort((a, b) => (b.height || 0) - (a.height || 0));
    return { hlsSource, directSources };
  }, [object]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const { hlsSource, directSources } = sources;
    const useDirectSource = () => {
      if (directSources[0]) video.src = directSources[0].href;
    };

    let hls: Hls | undefined;
    if (hlsSource && Hls.isSupported()) {
      hls = new Hls({ maxBufferLength: 30, maxMaxBufferLength: 60 });
      hls.loadSource(hlsSource.href);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls!.startLoad();
        else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls!.recoverMediaError();
        else useDirectSource();
      });
    } else if (hlsSource && video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = hlsSource.href;
    } else {
      useDirectSource();
    }
    return () => hls?.destroy();
  }, [sources]);

  const hasVideo = !!sources.hlsSource || sources.directSources.length > 0;

  return (
    <BaseActivityBlock object={object} activity={activity} objectUri={objectUri}>
      {hasVideo && (
        <div style={{ margin: '16px 0' }}>
          <Typography.Title level={5}>{literal(object.name)}</Typography.Title>
          <video ref={videoRef} controls preload="metadata" poster={urlOf(object.icon)} style={{ width: '100%' }}>
            {arrayOf<any>(object.subtitleLanguage).map(subtitle => (
              <track
                key={subtitle.identifier}
                kind="subtitles"
                src={subtitle.url}
                srcLang={subtitle.identifier}
                label={subtitle.name}
              />
            ))}
            {translate('app.message.video_not_supported')}
          </video>
        </div>
      )}
      {object.views !== undefined && (
        <Typography.Text type="secondary">
          {translate('app.message.views', { count: object.views })}
          {object.duration && ` • ${object.duration.replace('PT', '').toLowerCase()}`}
        </Typography.Text>
      )}
      <ExpandableContent html={getContent(object, activity)} length={100} link={link} />
    </BaseActivityBlock>
  );
};

export default Video;
