import { useState } from 'react';
import { useTranslate } from '@refinedev/core';
import { Button, Modal, Typography } from 'antd';
import { Link } from 'react-router';

import BaseActivityBlock from './BaseActivityBlock';
import Cover from './Cover';
import HtmlContent from './HtmlContent';
import type { BlockProps } from './ObjectBlock';
import { literal, urlOf } from '../../utils';
import { getContent, getPreview } from '../../utils/content';

const Article = ({ object, activity, objectUri, link }: BlockProps) => {
  const translate = useTranslate();
  const [modalOpen, setModalOpen] = useState(false);

  const content = getContent(object, activity);
  const { preview } = getPreview(content, 150);
  const coverImage = urlOf(object.icon || object.image);
  const title = literal(object.name);

  return (
    <BaseActivityBlock object={object} activity={activity} objectUri={objectUri}>
      {(coverImage || title) && (
        <Cover image={coverImage} height={200}>
          <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
            {title}
          </Typography.Title>
        </Cover>
      )}
      {link ? (
        <Link to={link} className="app-content-link">
          <Typography.Paragraph style={{ margin: 0 }}>{preview}</Typography.Paragraph>
        </Link>
      ) : (
        <Typography.Paragraph style={{ margin: 0 }}>{preview}</Typography.Paragraph>
      )}
      <Button type="link" style={{ padding: 0 }} onClick={() => setModalOpen(true)}>
        {translate('app.action.read_more')}
      </Button>
      <Modal open={modalOpen} onCancel={() => setModalOpen(false)} footer={null} width="95%" style={{ top: 20 }}>
        <Cover image={coverImage} height={400}>
          <Typography.Title style={{ color: '#fff', margin: 0 }}>{title}</Typography.Title>
        </Cover>
        <div className="app-article">
          <HtmlContent html={content} />
        </div>
      </Modal>
    </BaseActivityBlock>
  );
};

export default Article;
