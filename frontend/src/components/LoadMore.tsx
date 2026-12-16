import { useEffect, useRef } from 'react';
import { Spin } from 'antd';

import useIsVisible from '../hooks/useIsVisible';

/** Calls fetchNextPage when it becomes visible */
const LoadMore = ({ fetchNextPage, isLoading }: { fetchNextPage: () => void; isLoading: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useIsVisible(ref);

  useEffect(() => {
    if (isVisible && !isLoading) fetchNextPage();
  }, [isVisible, isLoading, fetchNextPage]);

  return (
    <div ref={ref} style={{ height: 50, margin: '32px 0', display: 'flex', justifyContent: 'center' }}>
      {isLoading && <Spin />}
    </div>
  );
};

export default LoadMore;
