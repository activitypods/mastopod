import { useState } from 'react';
import { useTranslate } from '@refinedev/core';
import { Button, Typography } from 'antd';
import { DownOutlined, UpOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

import HtmlContent from './HtmlContent';
import { getPreview } from '../../utils/content';

/** Text preview, which may be expanded to the full HTML content */
const ExpandableContent = ({ html, length, link }: { html?: string; length: number; link?: string }) => {
  const translate = useTranslate();
  const [expanded, setExpanded] = useState(false);
  const { preview, hasMore } = getPreview(html, length);

  return (
    <div style={{ margin: '16px 0' }}>
      {expanded ? (
        <HtmlContent html={html} link={link} />
      ) : link ? (
        <Link to={link} className="app-content-link">
          <Typography.Paragraph style={{ margin: 0 }}>{preview}</Typography.Paragraph>
        </Link>
      ) : (
        <Typography.Paragraph style={{ margin: 0 }}>{preview}</Typography.Paragraph>
      )}
      {(hasMore || expanded) && (
        <Button
          type="link"
          size="small"
          style={{ padding: 0 }}
          onClick={() => setExpanded(!expanded)}
          icon={expanded ? <UpOutlined /> : <DownOutlined />}
          iconPosition="end"
        >
          {translate(expanded ? 'app.action.show_less' : 'app.action.show_more')}
        </Button>
      )}
    </div>
  );
};

export default ExpandableContent;
