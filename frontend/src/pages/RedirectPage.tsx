import { Navigate, useSearchParams } from 'react-router';

/** Links from the Pod provider (see the app-opener service), e.g. /r?type=...&uri=...&mode=show */
const RedirectPage = () => {
  const [searchParams] = useSearchParams();
  const uri = searchParams.get('uri');
  return <Navigate to={uri ? `/activity/${encodeURIComponent(uri)}` : '/inbox'} replace />;
};

export default RedirectPage;
