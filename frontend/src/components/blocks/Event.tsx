import { useState } from 'react';
import { useTranslate } from '@refinedev/core';
import { Modal, Space, Tag, Typography } from 'antd';
import { ClockCircleOutlined, EnvironmentOutlined, ExportOutlined, TagOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import BaseActivityBlock from './BaseActivityBlock';
import Cover from './Cover';
import ExpandableContent from './ExpandableContent';
import HtmlContent from './HtmlContent';
import type { BlockProps } from './ObjectBlock';
import { arrayOf, literal, urlOf } from '../../utils';
import { getContent } from '../../utils/content';

const formatDate = (date?: string) => (date ? dayjs(date).format('D MMMM YYYY HH:mm') : '');

const Event = ({ object, activity, objectUri, link }: BlockProps) => {
  const translate = useTranslate();
  // Re-rendered when the language changes, for the dates
  useTranslation();
  const [modalOpen, setModalOpen] = useState(false);

  const content = getContent(object, activity);
  const coverImage = urlOf(
    arrayOf<any>(object.attachment).find(attachment => literal(attachment?.mediaType)?.startsWith('image/'))
  );
  const hashtags = arrayOf<any>(object.tag)
    .filter(tag => tag?.type === 'Hashtag')
    .map(tag => tag.name);
  const address = object.location?.address;
  const eventUrl = urlOf(object.url);

  const urlLink = eventUrl && (
    <Space>
      <ExportOutlined />
      <a href={eventUrl} target="_blank" rel="noopener noreferrer">
        {translate('app.action.event_url')}
      </a>
    </Space>
  );

  return (
    <BaseActivityBlock object={object} activity={activity} objectUri={objectUri}>
      <Cover image={coverImage} height={200} onClick={() => setModalOpen(true)}>
        <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
          {literal(object.name)}
        </Typography.Title>
      </Cover>
      <Space direction="vertical">
        <Space>
          <ClockCircleOutlined />
          {formatDate(object.startTime)}
        </Space>
        {object.location?.name && (
          <Space>
            <EnvironmentOutlined />
            {object.location.name}
          </Space>
        )}
        {urlLink}
        {hashtags.length > 0 && (
          <Space wrap>
            <TagOutlined />
            {hashtags.map(tag => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </Space>
        )}
      </Space>
      <ExpandableContent html={content} length={200} link={link} />
      <Modal open={modalOpen} onCancel={() => setModalOpen(false)} footer={null} width="95%" style={{ top: 20 }}>
        <Cover image={coverImage} height={400}>
          <Typography.Title style={{ color: '#fff' }}>{literal(object.name)}</Typography.Title>
          <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
            {formatDate(object.startTime)}
          </Typography.Title>
        </Cover>
        <div className="app-article">
          <Typography.Title level={4}>{translate('app.action.event_details')}</Typography.Title>
          <Space direction="vertical" style={{ marginBottom: 24 }}>
            <Space align="start">
              <EnvironmentOutlined />
              <div>
                {object.location?.name}
                {address && (
                  <>
                    <br />
                    {address.streetAddress}
                    <br />
                    {address.postalCode} {address.addressLocality}
                    <br />
                    {[address.addressRegion, address.addressCountry].filter(Boolean).join(', ')}
                  </>
                )}
              </div>
            </Space>
            <Space align="start">
              <ClockCircleOutlined />
              <div>
                {translate('app.action.event_start_date')} : {formatDate(object.startTime)}
                <br />
                {translate('app.action.event_end_date')} : {formatDate(object.endTime)}
              </div>
            </Space>
            {urlLink}
          </Space>
          <HtmlContent html={content} />
        </div>
      </Modal>
    </BaseActivityBlock>
  );
};

export default Event;
