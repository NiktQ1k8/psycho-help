Фронтенд сервиса психологической помощи Московского Политеха на React, TypeScript и Vite.

[Репозиторий бэкенда](https://github.com/Reuzer/mospoly-psychological-support)

## Архитектура проекта

Проект организован по подходу Feature‑Sliced Design (FSD) с разделением на слои `app`, `pages`, `widgets`, `features`, `entities`, `shared`.

- `src/app` — инициализация приложения: корневой компонент `App.tsx`, маршрутизация, провайдеры (например, React Router, QueryClient, тема), глобальные стили `App.module.scss`.
- `src/pages` — страницы приложения ; каждая страница собирает виджеты и фичи и отвечает за конкретный URL‑маршрут.
- `src/widgets` — крупные самостоятельные блоки интерфейса, которые могут переиспользоваться на разных страницах (например, общий layout, блок навигации, панель фильтров).
- `src/features` — функциональность с бизнес‑ценностью и пользовательскими сценариями (формы, фильтры, модальные окна, операции подтверждения/отмены, авторизация и т.п.).
- `src/entities` — бизнес‑сущности домена (пользователь, консультация, и т.п.): типы, запросы к API, хранилище состояния и базовая логика работы с ними.
- `src/shared` — переиспользуемые, не завязанные на конкретную бизнес‑область модули: UI‑кит, утилиты, хелперы, константы, общие стили, базовая работа с HTTP и т.п.
- `src/tests` — конфигурация и вспомогательные утилиты для unit‑ и component‑тестов (например, `setup.ts`).

## Ветки

- `main` — продакшен. Здесь находится код, который выкатывается в прод.
- `develop` — стенд с самыми последними правками. Сюда попадают все свежие изменения до релиза.

Остальные ветки смотреть не нужно: они рабочие и не отражают актуального состояния проекта.

## Быстрый старт

Нужен Node.js 26.

```bash
npm ci
npm run start
```

Откройте `http://localhost:3000`. По умолчанию запросы `/api/` идут на стенд из `DEVEL_BACKEND_URL` в `.env.development`.

Если `git config --local --get core.hooksPath` выводит `.husky/_`, после `npm ci` выполните `npm exec --no -- lefthook install --reset-hooks-path`.

## Скрипты

Запускайте через `npm run <скрипт>`.

| Скрипт                        | Назначение                            |
| ----------------------------- | ------------------------------------- |
| `start` / `dev`               | Запуск Vite                           |
| `format` / `format:write`     | Проверка / исправление форматирования |
| `lint` / `lint:fix`           | Проверка / исправление кода           |
| `stylelint` / `stylelint:fix` | Проверка / исправление стилей         |
| `test` / `test:run`           | Тесты в режиме наблюдения / разово    |
| `typecheck`                   | Проверка типов                        |
| `build` / `preview`           | Сборка в `build` / просмотр сборки    |

## Локальный бэкенд через Docker

Нужны GNU/Linux, Docker с Compose и Git. Проверьте `docker info`. Если Docker выключен, с systemd: `sudo systemctl start docker`.

Команды Docker ниже выполняются в каталоге бэкенда.

### Первая настройка — один раз

```bash
git clone --branch develop https://github.com/Reuzer/mospoly-psychological-support.git
cd mospoly-psychological-support
cp .env.example .env
mkdir -p srv/images
printf '/srv/images/\n' >> .git/info/exclude
docker compose build app
```

[Примените миграции](#миграции) для выключенных контейнеров.

В корне фронтенда создайте `.env.development.local` и добавьте в него `DEVEL_BACKEND_URL=http://localhost:8000/`.

Файл не попадает в Git и переопределяет `.env.development`. После изменения или удаления файла перезапустите Vite.

### Запуск и остановка

- `docker compose up -d` запускает бэкенд на `http://localhost:8000/`. [Документация API](http://localhost:8000/docs)
- `docker compose down` останавливает контейнеры с сохранением данных. Флаг `-v` удаляет том БД.

### Миграции

**Если контейнеры выключены**

```bash
docker compose up -d db
docker compose run --rm app uv run alembic upgrade head && docker compose up -d app
```

Если PostgreSQL ещё запускается и миграция завершилась ошибкой подключения, повторите вторую команду.

**Если контейнеры запущены**

```bash
docker compose stop app
docker compose run --rm app uv run alembic upgrade head && docker compose up -d app
```

Если изменился `Dockerfile`, сначала пересоберите образ командой `docker compose build app`.

### Бэкап

Из корня фронтенда при запущенном локальном бэкенде:

```bash
npm run db:backup
npm run db:restore -- /путь/к/резервной-копии
```

Команда создания выводит путь к папке с `database.dump` и `images/`. По умолчанию папка создаётся в `.local-data/`. Свой путь можно передать через `npm run db:backup -- /путь/к/папке`.

Восстановление перезаписывает объекты БД и одноимённые изображения.
