import { Image } from 'antd';

import BaseActivityBlock from './BaseActivityBlock';
import HtmlContent from './HtmlContent';
import type { BlockProps } from './ObjectBlock';
import { arrayOf, urlOf } from '../../utils';
import { getContent } from '../../utils/content';

const Note = ({ object, activity, objectUri, link }: BlockProps) => {
  const images = arrayOf<any>(object.attachment || object.icon).filter(image => urlOf(image));

  return (
    <BaseActivityBlock object={object} activity={activity} objectUri={objectUri}>
      <HtmlContent html={getContent(object, activity)} link={link} />
      {images.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          <Image.PreviewGroup>
            {images.map((image, index) => (
              <Image
                key={index}
                src={urlOf(image)}
                alt={image.name || ''}
                style={{ maxWidth: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 4 }}
              />
            ))}
          </Image.PreviewGroup>
        </div>
      )}
    </BaseActivityBlock>
  );
};

export default Note;
