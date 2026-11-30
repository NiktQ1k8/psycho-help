import { clsx } from 'clsx';
import { Link, type LinkProps, useNavigate } from 'react-router-dom';

import { SLUG } from '@/shared/config/slug';

import ChevronLeft from './assets/chevron-left.svg?react';

import styles from './BackButton.module.scss';

type TBackButtonProps = {
  text?: string;
  className?: string;
  onClick?: () => void;
  to?: LinkProps['to'];
};

export const BackButton = ({
  text = 'Назад',
  className,
  onClick,
  to,
}: TBackButtonProps) => {
  const navigate = useNavigate();
  const goBack = () => {
    // React Router хранит номер перехода внутри сайта в idx
    const state: unknown = window.history.state;
    if (
      state !== null &&
      typeof state === 'object' &&
      'idx' in state &&
      typeof state.idx === 'number' &&
      state.idx > 0
    ) {
      navigate(-1);
    } else {
      navigate(SLUG.MAIN, { replace: true });
    }
  };

  const content = (
    <>
      <ChevronLeft aria-hidden focusable="false" height={24} width={24} />
      {text}
    </>
  );
  const classNames = clsx(styles.backButton, className);

  if (to != null && to !== '') {
    return (
      <Link className={classNames} onClick={onClick} to={to}>
        {content}
      </Link>
    );
  }

  return (
    <button className={classNames} onClick={onClick ?? goBack} type="button">
      {content}
    </button>
  );
};
