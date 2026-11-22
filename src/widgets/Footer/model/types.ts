import type { ComponentType, SVGProps } from 'react';

export type TSocial = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  link: string;
};

export type location = {
  address: string;
  auditorium: string;
  letters: string;
};
