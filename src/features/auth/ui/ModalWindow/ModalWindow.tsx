import type { TModalWindowProps } from '../../model/modal-types';
import { ModalContent } from './components/ModalContent/ModalContent';

export const ModalWindow = (props: TModalWindowProps) =>
  props.isOpen ? (
    <ModalContent key={props.initialView ?? 'log'} {...props} />
  ) : null;
