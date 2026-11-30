import { Image } from 'antd';
import { clsx } from 'clsx';
import { useRef, useState } from 'react';
import type { Swiper as TSwiperInstance } from 'swiper';
import { A11y, Keyboard, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import styles from './Gallery.module.scss';
import './Gallery.swiper.scss';

interface IGalleryProps {
  images?: string[] | null;
  title: string;
}

export const Gallery = ({ images, title }: IGalleryProps) => {
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const swiperRef = useRef<TSwiperInstance | null>(null);
  const previewItems =
    images?.filter(Boolean).map((src, index, sources) => ({
      src,
      alt: `${title} — изображение ${index + 1} из ${sources.length}`,
    })) ?? [];

  const openPreview = (index: number, trigger: HTMLButtonElement) => {
    trigger.focus({ preventScroll: true });
    swiperRef.current?.keyboard.disable();
    setPreviewIndex(index);
  };

  if (previewItems.length === 0) {
    return null;
  }

  const currentIndex = previewIndex ?? 0;
  const preview = (
    <Image.PreviewGroup
      items={previewItems}
      preview={{
        alt: previewItems[currentIndex]?.alt,
        open: previewIndex !== null,
        current: currentIndex,
        onOpenChange: (open) => {
          if (!open) {
            setPreviewIndex(null);
            swiperRef.current?.keyboard.enable();
          }
        },
        onChange: (index) => {
          setPreviewIndex(index);
        },
      }}
    />
  );

  if (previewItems.length === 1) {
    return (
      <div className={styles.gallery}>
        <button
          className={clsx(styles.imageButton, styles.singleImageButton)}
          aria-label={`Открыть изображение «${title}» во весь экран`}
          onClick={(event) => openPreview(0, event.currentTarget)}
          type="button"
        >
          <img
            className={styles.singleImage}
            alt={title}
            src={previewItems[0]?.src}
          />
        </button>
        {preview}
      </div>
    );
  }

  return (
    <div className={styles.gallery} data-image-gallery>
      <Swiper
        className={styles.slider}
        a11y={{
          containerRole: 'region',
          containerMessage: `Изображения: ${title}`,
          prevSlideMessage: 'Предыдущее изображение',
          nextSlideMessage: 'Следующее изображение',
          firstSlideMessage: 'Это первое изображение',
          lastSlideMessage: 'Это последнее изображение',
          paginationBulletMessage: 'Перейти к изображению {{index}}',
          slideLabelMessage: 'Изображение {{index}} из {{slidesLength}}',
        }}
        keyboard={{ enabled: true, pageUpDown: false }}
        modules={[A11y, Keyboard, Navigation, Pagination]}
        navigation
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        pagination={{ clickable: true }}
        slidesPerView={1}
        spaceBetween={24}
      >
        {previewItems.map(({ alt, src }, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- Repeated image URLs have no separate IDs
          <SwiperSlide className={styles.slide} key={`${src}-${index}`}>
            {({ isActive }) => (
              <button
                className={styles.imageButton}
                aria-label={`Открыть изображение ${index + 1} из ${previewItems.length} во весь экран`}
                onClick={(event) => openPreview(index, event.currentTarget)}
                tabIndex={isActive ? 0 : -1}
                type="button"
              >
                <img
                  className={styles.slideImage}
                  alt={alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  src={src}
                />
              </button>
            )}
          </SwiperSlide>
        ))}
      </Swiper>
      {preview}
    </div>
  );
};
