import type { ReactNode } from 'react';

/** Darkened image with a title on top */
const Cover = ({
  image,
  height,
  children,
  onClick
}: {
  image?: string;
  height: number;
  children?: ReactNode;
  onClick?: () => void;
}) => (
  <div
    onClick={onClick}
    style={{
      position: 'relative',
      height,
      background: '#424242',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 4,
      overflow: 'hidden',
      cursor: onClick ? 'pointer' : undefined,
      margin: '16px 0'
    }}
  >
    {image && (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
    )}
    <div
      style={{
        position: 'relative',
        color: '#fff',
        textAlign: 'center',
        padding: 16,
        textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
      }}
    >
      {children}
    </div>
  </div>
);

export default Cover;
