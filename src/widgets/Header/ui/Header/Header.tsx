import { clsx } from 'clsx';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

import { useSessionCheck } from '@/entities/auth/model/session-check-context';
import { useAuth } from '@/entities/auth/model/use-auth';
import { ModalWindow } from '@/features/auth/ui/ModalWindow/ModalWindow';
import Auth from '@/shared/assets/images/header/auth.svg?react';
import Moon from '@/shared/assets/images/header/moon.svg?react';
import Profile from '@/shared/assets/images/header/profile.svg?react';
import Sun from '@/shared/assets/images/header/sun.svg?react';
import Logo from '@/shared/assets/images/logo.svg?react';
import { navPages } from '@/shared/config/nav-pages';
import { SLUG } from '@/shared/config/slug';
import { useTheme } from '@/shared/hooks/use-theme';

import styles from './Header.module.scss';

export const Header = () => {
  const { isAuth } = useAuth();
  const { isSessionLoading } = useSessionCheck();
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const animatingTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { currentTheme, toggleTheme } = useTheme();

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    animatingTimerRef.current = setTimeout(() => setIsAnimating(false), 300);
  }, []);

  useEffect(() => () => clearTimeout(animatingTimerRef.current), []);

  const toggleMenu = useCallback(() => {
    if (menuOpen) {
      closeMenu();
    } else {
      setIsAnimating(true);
      setMenuOpen(true);
    }
  }, [menuOpen, closeMenu]);

  const handleAuthClick = () => {
    closeMenu();
    setIsModalOpen(true);
  };

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const observer = new ResizeObserver(() => {
      const { marginTop, marginBottom } = getComputedStyle(header);
      const verticalMargins =
        // oxlint-disable-next-line unicorn/prefer-number-coercion -- TODO: включить здесь, когда отступы можно будет читать как числа без "px"
        Number.parseFloat(marginTop) + Number.parseFloat(marginBottom);
      const totalHeight = header.offsetHeight + verticalMargins;
      document.documentElement.style.setProperty(
        '--header-height',
        `${totalHeight}px`,
      );
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const initialOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = initialOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1200 && menuOpen) {
        closeMenu();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, closeMenu]);

  return (
    <header className={styles.header} ref={headerRef}>
      <nav className={styles.header__nav} aria-label="Основная навигация">
        <Link
          className={styles.header__logo}
          aria-label="Вернуться на главную страницу"
          to={SLUG.MAIN}
        >
          <Logo aria-hidden />
        </Link>
        <button
          className={clsx(
            styles.header__burger,
            menuOpen && styles['header__burger--open'],
          )}
          aria-controls="main-nav-menu"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          data-testid="burger-button"
          onClick={toggleMenu}
          type="button"
        >
          <span aria-hidden />
          <span aria-hidden />
          <span aria-hidden />
        </button>
        <ul
          className={clsx(
            styles.header__list,
            isAnimating && styles['header__list--animating'],
            menuOpen && styles['header__list--open'],
          )}
          id="main-nav-menu"
          role="list"
        >
          {navPages.map((item) => (
            <li className={styles.header__item} key={item.path}>
              <Link
                className={styles.header__link}
                onClick={closeMenu}
                to={item.path}
              >
                {item.navText}
              </Link>
            </li>
          ))}
          <li className={styles.header__item}>
            <button
              className={styles.header__link}
              aria-label={
                currentTheme === 'light'
                  ? 'Переключить на тёмную тему'
                  : 'Переключить на светлую тему'
              }
              data-testid="theme-toggle-button"
              onClick={toggleTheme}
              type="button"
            >
              {currentTheme === 'light' ? (
                <Moon aria-hidden />
              ) : (
                <Sun aria-hidden />
              )}
            </button>
            {isAuth ? (
              <Link
                className={styles.header__link}
                aria-label="Личный кабинет"
                onClick={closeMenu}
                to={SLUG.CABINET}
              >
                <Profile aria-hidden />
              </Link>
            ) : (
              <button
                className={clsx(
                  styles.header__link,
                  styles['header__link--auth'],
                )}
                aria-label="Открыть окно входа"
                data-testid="auth-button"
                disabled={isSessionLoading}
                onClick={handleAuthClick}
                type="button"
              >
                <Auth aria-hidden />
                <span>Войти</span>
              </button>
            )}
          </li>
        </ul>
      </nav>
      {!isAuth && (
        <ModalWindow
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </header>
  );
};
