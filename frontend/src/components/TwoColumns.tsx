import type { ReactNode } from 'react';
import { Col, Grid, Row } from 'antd';

/** Main content, with a sticky sidebar on large screens */
const TwoColumns = ({ children, sidebar }: { children: ReactNode; sidebar: ReactNode }) => {
  const screens = Grid.useBreakpoint();
  return (
    <div className="app-container" style={{ marginTop: 24 }}>
      <Row gutter={24}>
        <Col xs={24} md={16}>
          {children}
        </Col>
        {screens.md && (
          <Col md={8}>
            <div style={{ position: 'sticky', top: 24 }}>{sidebar}</div>
          </Col>
        )}
      </Row>
    </div>
  );
};

export default TwoColumns;
