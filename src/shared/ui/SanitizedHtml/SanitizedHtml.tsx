import DOMPurify from 'dompurify';

import { HTML_SANITIZE_CONFIG } from '@/shared/lib/html';

interface ISanitizedHtmlProps {
  html: string;
  className?: string;
  allowStyles?: boolean;
}

export const SanitizedHtml = ({
  html,
  className,
  allowStyles = false,
}: ISanitizedHtmlProps) => {
  const config = allowStyles
    ? { USE_PROFILES: HTML_SANITIZE_CONFIG.USE_PROFILES }
    : HTML_SANITIZE_CONFIG;
  const content = { __html: DOMPurify.sanitize(html, config) };

  // oxlint-disable-next-line react/no-danger -- DOMPurify sanitizes the HTML before rendering
  return <div className={className} dangerouslySetInnerHTML={content} />;
};
