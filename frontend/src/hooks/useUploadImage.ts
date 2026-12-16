import { useCallback } from 'react';
import { fetchJson, resolveContainerUri } from '@activitypods/refine-providers';

import { authProvider } from '../providers';
import { compressImage } from '../utils/compressImage';

/** Upload an image to the user's Pod */
const useUploadImage = () =>
  useCallback(async (rawFile: File) => {
    const session = authProvider.getSession();
    if (!session) throw new Error('Not authenticated');

    const containerUri = await resolveContainerUri(
      'file',
      { types: ['http://semapps.org/ns/core#File'] },
      session.webId,
      session.token,
      ['https://www.w3.org/ns/activitystreams']
    );

    const file = await compressImage(rawFile);
    const { headers } = await fetchJson(
      containerUri,
      { method: 'POST', body: file, headers: { 'Content-Type': file.type } },
      session.token
    );

    const url = headers.get('Location');
    if (!url) throw new Error('The Pod did not return the location of the file');
    return { url, mediaType: file.type };
  }, []);

export default useUploadImage;
