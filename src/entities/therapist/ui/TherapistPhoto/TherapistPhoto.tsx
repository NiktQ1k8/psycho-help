import { useState } from 'react';

import { getImageSrc } from '@/shared/lib/get-image-src';

interface ITherapistPhotoProps {
  className?: string;
  photo: string | null;
  loading?: 'eager' | 'lazy';
}

export const TherapistPhoto = ({
  className,
  photo,
  loading,
}: ITherapistPhotoProps) => {
  const [failed, setFailed] = useState(false);

  if (!photo || failed) return <div className={className} aria-hidden="true" />;

  return (
    <img
      className={className}
      alt=""
      loading={loading}
      onError={() => setFailed(true)}
      src={getImageSrc(photo)}
    />
  );
};
