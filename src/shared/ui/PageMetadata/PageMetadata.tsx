import { SITE_DESCRIPTION, SITE_TITLE } from '@/shared/config/page-metadata';

interface IPageMetadataProps {
  title?: string;
  description?: string;
  noIndex?: boolean;
}

export const PageMetadata = ({
  title,
  description = SITE_DESCRIPTION,
  noIndex = false,
}: IPageMetadataProps) => {
  const documentTitle = title ? `${title} — ${SITE_TITLE}` : SITE_TITLE;

  return (
    <>
      <title>{documentTitle}</title>
      <meta content={description} name="description" />
      <meta content={documentTitle} property="og:title" />
      <meta content={description} property="og:description" />
      {noIndex && <meta content="noindex" name="robots" />}
    </>
  );
};
