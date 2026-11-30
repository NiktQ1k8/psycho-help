import DOMPurify from 'dompurify';

import { HTML_SANITIZE_CONFIG } from '@/shared/lib/html';

export const getArticlePreview = (html: string) => {
  const content = DOMPurify.sanitize(html, {
    ...HTML_SANITIZE_CONFIG,
    RETURN_DOM_FRAGMENT: true,
  });
  if (content === null) return '';

  for (const element of content.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    element.remove();
  }
  for (const element of content.querySelectorAll('br, hr')) {
    element.replaceWith(' ');
  }
  for (const element of content.querySelectorAll(
    'p, div, li, blockquote, pre, figure, figcaption, tr, td, th',
  )) {
    element.append(' ');
  }

  return content.textContent.replaceAll(/\s+/gu, ' ').trim();
};
