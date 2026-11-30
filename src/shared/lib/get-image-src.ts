export const getImageSrc = (image: string): string => {
  if (/^(?:[A-Za-z][A-Za-z\d+.-]*:|\/)/u.test(image)) {
    return image;
  }

  const baseUrl = import.meta.env.VITE_REACT_APP_IMAGE_URL;
  return baseUrl ? `${baseUrl.replace(/\/?$/u, '/')}${image}` : image;
};
