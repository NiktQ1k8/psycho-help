import type { TModalWindowProps } from '../../model/modal-types';
import { ModalContent } from './components/ModalContent/ModalContent';

export const ModalWindow = (props: TModalWindowProps) => {
  if (!props.isOpen) return null;
  return <ModalContent key={props.initialView ?? 'log'} {...props} />;
};
