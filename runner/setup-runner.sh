#!/usr/bin/env bash
# Установка self-hosted runner GitHub Actions на Linux (x64).
# Аналог настройки агента из Azure Pipelines: скачать, зарегистрировать, запустить.
#
# Пример:
#   ./setup-runner.sh \
#     --url https://github.com/ваш-логин/parts-unlimited-lite \
#     --token AABBCCDD...   # токен со страницы Settings → Actions → Runners → New self-hosted runner
#
# Токен одноразовый и живёт около часа. Это не personal access token.

set -euo pipefail

RUNNER_VERSION="${RUNNER_VERSION:-2.320.0}"
RUNNER_DIR="${RUNNER_DIR:-$HOME/actions-runner}"
RUNNER_NAME="${RUNNER_NAME:-$(hostname)-$(date +%s)}"
RUNNER_LABELS="${RUNNER_LABELS:-self-hosted,linux,x64}"
REPO_URL=""
TOKEN=""
AS_SERVICE="yes"

usage() {
  sed -n '2,14p' "$0"
  cat <<'EOF'

Параметры:
  --url URL        URL репозитория, например https://github.com/user/repo (обязательно)
  --token TOKEN    registration token из Settings → Actions → Runners (обязательно)
  --version VER    версия runner (по умолчанию 2.320.0)
  --dir PATH       каталог установки (по умолчанию ~/actions-runner)
  --name NAME      имя runner в GitHub (по умолчанию hostname-время)
  --labels LIST    метки (по умолчанию self-hosted,linux,x64)
  --no-service     не ставить службой, а просто запустить ./run.sh
EOF
  exit 1
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --url) REPO_URL="$2"; shift 2 ;;
    --token) TOKEN="$2"; shift 2 ;;
    --version) RUNNER_VERSION="$2"; shift 2 ;;
    --dir) RUNNER_DIR="$2"; shift 2 ;;
    --name) RUNNER_NAME="$2"; shift 2 ;;
    --labels) RUNNER_LABELS="$2"; shift 2 ;;
    --no-service) AS_SERVICE="no"; shift ;;
    -h|--help) usage ;;
    *) echo "Неизвестный параметр: $1" >&2; usage ;;
  esac
done

[[ -n "$REPO_URL" && -n "$TOKEN" ]] || usage

for cmd in curl tar; do
  command -v "$cmd" >/dev/null || { echo "Нужна команда $cmd" >&2; exit 1; }
done

ARCHIVE="actions-runner-linux-x64-${RUNNER_VERSION}.tar.gz"
DOWNLOAD_URL="https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/${ARCHIVE}"

echo "==> Каталог: $RUNNER_DIR"
mkdir -p "$RUNNER_DIR"
cd "$RUNNER_DIR"

if [[ ! -f "config.sh" ]]; then
  echo "==> Скачиваю runner $RUNNER_VERSION"
  curl -fsSL -o "$ARCHIVE" "$DOWNLOAD_URL"
  tar xzf "$ARCHIVE"
  rm -f "$ARCHIVE"
fi

if [[ ! -x "./config.sh" ]]; then
  echo "В каталоге нет config.sh — скачивание не удалось" >&2
  exit 1
fi

echo "==> Регистрирую runner «$RUNNER_NAME» с метками: $RUNNER_LABELS"
./config.sh \
  --url "$REPO_URL" \
  --token "$TOKEN" \
  --name "$RUNNER_NAME" \
  --labels "$RUNNER_LABELS" \
  --unattended \
  --replace

if [[ "$AS_SERVICE" == "yes" ]] && command -v sudo >/dev/null; then
  echo "==> Ставлю службу (потребуется sudo)"
  sudo ./svc.sh install
  sudo ./svc.sh start
  sudo ./svc.sh status || true
  echo "Готово. Runner работает как служба. Остановить: sudo ./svc.sh stop"
else
  echo "==> Запускаю в интерактивном режиме. Остановить — Ctrl+C."
  exec ./run.sh
fi
