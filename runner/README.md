# Self-hosted runner

Этот каталог — аналог «агента сборочной линии» из Azure Pipelines. Runner выполняет
job'ы GitHub Actions на вашей машине.

## Что нужно

- Linux x64 (Ubuntu/Debian/Fedora подойдут), пользователь без root.
- `curl`, `tar`, `git`; для деплоя из 4.2 — Docker с плагином `docker compose`.
- Node.js 24 — если хотите, чтобы тесты шли без контейнера.

## Как получить токен

1. Откройте репозиторий на GitHub.
2. **Settings → Actions → Runners → New self-hosted runner**.
3. Выберите Linux / x64 — GitHub покажет команды и токен в блоке `./config.sh --url ... --token ...`.
4. Скопируйте токен: он одноразовый и действует около часа.

Токен регистрации — не personal access token. Права выдаются только на регистрацию
runner'а в конкретном репозитории.

## Установка

```bash
chmod +x runner/setup-runner.sh
./runner/setup-runner.sh \
  --url https://github.com/ВАШ_ЛОГИН/parts-unlimited-lite \
  --token ВАШ_ТОКЕН
```

Скрипт скачает runner, зарегистрирует его с метками `self-hosted,linux,x64` и поставит
службой (если есть `sudo`). Без службы: добавьте `--no-service`.

Проверка: **Settings → Actions → Runners** — runner в статусе **Idle**.

## Запуск и остановка

```bash
# если ставили службой
sudo ./svc.sh status
sudo ./svc.sh stop
sudo ./svc.sh start
sudo ./svc.sh uninstall

# если запускали вручную
./run.sh
```

## Удаление

```bash
cd ~/actions-runner
./config.sh remove --token ВАШ_НОВЫЙ_ТОКЕН
```

Токен берётся там же, где при установке (он снова понадобится).

## Безопасность

- Runner выполняет код из репозитория. Держите его под отдельным пользователем без sudo.
- Каталог runner'а: `chmod 700`, владелец — этот пользователь.
- На публичном репозитории **не** включайте self-hosted runner для `pull_request` из форков:
  чужой PR получит доступ к вашей машине. Именно поэтому `ci-selfhosted.yml.example`
  реагирует только на `push` в `main`.
- Не храните в репозитории секреты: используйте **Settings → Secrets and variables → Actions**.
