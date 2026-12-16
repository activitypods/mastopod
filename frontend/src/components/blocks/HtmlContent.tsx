import type { MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';

/** HTML of a post. The links to actors are handled by the router. */
const HtmlContent = ({ html, link }: { html?: string; link?: string }) => {
  const navigate = useNavigate();

  const onClick = (e: MouseEvent) => {
    const href = (e.target as HTMLElement).closest('a')?.getAttribute('href');
    if (href?.startsWith('/actor/')) {
      e.preventDefault();
      navigate(href);
    }
  };

  const content = <div className="app-content" onClick={onClick} dangerouslySetInnerHTML={{ __html: html ?? '' }} />;

  return link ? (
    <Link to={link} className="app-content-link">
      {content}
    </Link>
  ) : (
    content
  );
};

export default HtmlContent;
