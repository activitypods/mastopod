import { Tabs } from 'antd';
import { useLocation, useNavigate } from 'react-router';

/** Tabs linking to sub-pages */
const SubBar = ({ tabs }: { tabs: { path: string; label: string }[] }) => {
  const location = useLocation();
  const navigate = useNavigate();
  // Usernames contain @ and :, which may be encoded or not in the URL
  const pathname = decodeURIComponent(location.pathname);
  const active = tabs.find(tab => decodeURIComponent(tab.path) === pathname)?.path ?? tabs[0].path;

  return (
    <div style={{ background: '#D4D4D4' }}>
      <div className="app-container">
        <Tabs
          activeKey={active}
          onChange={key => navigate(key)}
          items={tabs.map(tab => ({ key: tab.path, label: tab.label }))}
          tabBarStyle={{ margin: 0 }}
        />
      </div>
    </div>
  );
};

export default SubBar;
