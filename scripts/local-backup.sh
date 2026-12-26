#!/bin/sh
set -eu
umask 077

fail() {
    printf '%s\n' "$1" >&2
    exit 1
}

usage() { fail "Использование: $0 backup [папка] | restore папка"; }

[ "$#" -le 2 ] || usage
action=${1:-}
case "$action" in
    backup) backup_dir=${2:-.local-data/backup-$(date -u +%Y-%m-%dT%H-%M-%S)-$$} ;;
    restore) backup_dir=${2:-}; [ -n "$backup_dir" ] || usage ;;
    *) usage ;;
esac
case "$backup_dir" in /*) ;; *) backup_dir=$PWD/$backup_dir ;; esac
images=${LOCAL_FILES_PATH:-/srv/images}
case "$images" in
    /) fail 'Укажите каталог изображений вместо /.' ;;
    /*) ;;
    *) fail 'Укажите абсолютный путь к каталогу изображений.' ;;
esac

postgres() {
    docker exec -i -e LOCAL_DB_NAME="${LOCAL_DB_NAME:-}" db sh -c '
        user=${POSTGRES_USER:-postgres}
        exec "$@" -U "$user" -d "${LOCAL_DB_NAME:-${POSTGRES_DB:-$user}}"
    ' sh "$@"
}

check_container_images() {
    docker exec app test -d "$images" || fail "Каталог изображений недоступен: $images"
    special=$(docker exec app find "$images" ! -type d ! -type f -print -quit)
    [ -z "$special" ] || fail "В каталоге изображений допустимы только обычные файлы и папки: $special"
}

if [ "$action" = backup ]; then
    [ ! -e "$backup_dir" ] && [ ! -L "$backup_dir" ] || fail "Путь уже занят: $backup_dir"
    check_container_images
    parent=$(dirname -- "$backup_dir")
    mkdir -p -- "$parent"
    work=$(mktemp -d "$parent/.backup.XXXXXX")
    trap 'rm -rf -- "$work"' 0
    trap 'exit 1' HUP INT TERM

    postgres pg_dump --format=custom --no-privileges > "$work/database.dump"
    docker cp "app:$images/." "$work/images"
    mv -nT -- "$work" "$backup_dir"
    [ ! -e "$work" ] || fail "Путь уже занят: $backup_dir"
    printf 'Резервная копия сохранена: %s\n' "$backup_dir"
    exit 0
fi

dump=$backup_dir/database.dump
[ -f "$dump" ] && [ ! -L "$dump" ] && [ -d "$backup_dir/images" ] ||
    fail "Укажите папку с файлом database.dump и папкой images: $backup_dir"
special=$(find "$backup_dir/images" ! -type d ! -type f -print -quit)
[ -z "$special" ] || fail "В резервной копии допустимы только обычные файлы и папки: $special"
check_container_images

postgres pg_restore --clean --if-exists --single-transaction --no-owner --no-privileges < "$dump"
docker cp "$backup_dir/images/." "app:$images" ||
    fail 'Не удалось восстановить изображения. База данных уже восстановлена.'
printf 'Резервная копия восстановлена: %s\n' "$backup_dir"
