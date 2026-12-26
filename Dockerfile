# Сборка фронтенда и отдача статики через nginx (он же терминирует TLS
# и проксирует /api/ в бэкенд стенда).
FROM node:26-alpine AS build

WORKDIR /app

ENV NODE_OPTIONS=--max-old-space-size=2048

COPY package.json package-lock.json ./
# CI=true skips Git hook installation. Keep downloaded packages even if a build fails.
# A timeout while reading a response body can escape npm's request retries.
RUN --mount=type=cache,id=psycho-help-npm,target=/root/.npm,sharing=locked \
    for attempt in 1 2 3; do \
        log_dir="/tmp/npm-logs/$attempt"; \
        if CI=true npm ci \
            --prefer-offline \
            --no-audit \
            --no-fund \
            --loglevel=verbose \
            --fetch-retry-mintimeout=1000 \
            --fetch-retry-maxtimeout=10000 \
            --logs-dir="$log_dir"; then \
            exit 0; \
        else \
            npm_ci_status=$?; \
        fi; \
        if [ "$attempt" -eq 3 ] || ! grep -qs ' error code ETIMEDOUT$' "$log_dir"/*-debug-0.log; then \
            tail -n 200 "$log_dir"/*-debug-0.log || true; \
            exit "$npm_ci_status"; \
        fi; \
        printf 'npm ci timed out (attempt %s/3). Retrying in 5 seconds.\n' "$attempt" >&2; \
        sleep 5; \
    done

COPY . .

# Один и тот же образ подходит обоим стендам: API живёт на том же origin,
# что и фронт, поэтому адрес относительный и ничего не зашивается намертво.
ARG VITE_REACT_APP_PUBLIC_URL=/
ARG VITE_REACT_APP_API_URL=/api/
ARG VITE_REACT_APP_IMAGE_URL=/api/image/

RUN printf 'VITE_REACT_APP_PUBLIC_URL=%s\nVITE_REACT_APP_API_URL=%s\nVITE_REACT_APP_IMAGE_URL=%s\n' \
        "$VITE_REACT_APP_PUBLIC_URL" \
        "$VITE_REACT_APP_API_URL" \
        "$VITE_REACT_APP_IMAGE_URL" \
        > .env.production \
    && npm run build


FROM nginx:1.27-alpine

COPY --from=build /app/build/client /usr/share/nginx/html
COPY --from=build /app/build/routes.conf /etc/nginx/routes.conf

# Штатный энтрипоинт nginx прогоняет шаблоны через envsubst и кладёт
# результат в /etc/nginx/conf.d/, перекрывая дефолтный конфиг.
COPY nginx/stand.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80 443
