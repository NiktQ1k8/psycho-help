import { afterEach } from 'vitest';

const ignoreResize = () => undefined;

if (typeof document !== 'undefined') {
  if (typeof ResizeObserver === 'undefined') {
    // Компонентам Ant Design нужен наблюдатель даже в jsdom без расчёта размеров
    globalThis.ResizeObserver = class ResizeObserverStub {
      public observe = ignoreResize;
      public unobserve = ignoreResize;
      public disconnect = ignoreResize;
    };
  }

  await import('@testing-library/jest-dom/vitest');
  const { cleanup } = await import('@testing-library/react');

  afterEach(cleanup);
}
