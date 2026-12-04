# Parts Unlimited Lite

Учебный репозиторий к лабораторным «Программная инженерия, тема 4» (CI/CD на GitHub
Actions). Заменяет проект Parts Unlimited из Azure DevOps: те же этапы — сборка, тесты,
артефакт, образ, деплой, — но без Azure и без банковской карты.

Приложение намеренно маленькое и **без внешних зависимостей**: интерес здесь в конвейере,
а не в коде магазина. Поэтому `npm ci` и `npm test` работают даже без доступа к npm-реестру.

## Быстрый старт

Windows (PowerShell), из корня репозитория:

```powershell
npm ci          # зависимостей нет, создаст node_modules\.package-lock.json
npm test        # 16 тестов на встроенном node:test
npm start       # http://localhost:3000
```

Проверка вручную (именно `curl.exe`: в PowerShell `curl` — это псевдоним
`Invoke-WebRequest`):

```powershell
curl.exe http://localhost:3000/health
curl.exe "http://localhost:3000/api/products?category=brakes"
curl.exe "http://localhost:3000/api/products?maxPrice=abc"   # нечисловая цена игнорируется
```

Сборка артефакта (то, что публикуется из CI):

```powershell
npm run build   # создаёт dist\
```

## Docker

Нужен Docker Desktop в режиме Linux-контейнеров.

```powershell
docker compose up --build -d
curl.exe http://localhost:3000/health
docker compose logs -f app
docker compose down
```

Образ по умолчанию — `${IMAGE}` из `.env` (см. `.env.example`), локально можно собрать свой:

```powershell
docker build -t parts-unlimited-lite:local .
docker run --rm -p 3000:3000 parts-unlimited-lite:local
```

## Что в репозитории

```
src/catalog.js     каталог и фильтрация
src/page.js        HTML-страница
src/server.js      HTTP-сервер на node:http
test/              тесты (node:test)
scripts/build.js   «сборка» в dist/
Dockerfile         образ node:24-alpine
docker-compose.yml локальный запуск и деплой
runner/            установка self-hosted runner: setup-runner.ps1 (Windows), setup-runner.sh (Linux)
.github/workflows/ ci.yml, release.yml, ci-selfhosted.yml.example
```

## Workflows

| Файл | Когда запускается | Что делает |
|------|-------------------|------------|
| `ci.yml` | push в `main`, PR, вручную | `npm ci` → `npm test` → `npm run build` → артефакт `app-drop` |
| `release.yml` | тег `v*`, вручную | тесты → образ в GHCR → smoke-тест → деплой на self-hosted runner |
| `ci-selfhosted.yml.example` | после переименования в `.yml`, push в `main` | тот же CI, но на вашем runner'е |

Релиз:

```powershell
git tag v1.0.0
git push origin v1.0.0
```

## Ограничения

- `docker-compose.yml` проверен статически (парсинг YAML, обязательные ключи), но не
  запускался в среде, где готовился этот пример: там нет Docker.
- Workflow-файлы проверены парсером YAML и на согласованность job'ов; сами прогоны
  выполняются на GitHub.
- `runner/setup-runner.ps1` не запускался в среде подготовки (нет Windows и PowerShell);
  команды соответствуют документации GitHub.
- Деплой в `release.yml` требует поднятого runner'а из лабораторной 4.0. Без него job
  `deploy` останется в очереди — это ожидаемо.
