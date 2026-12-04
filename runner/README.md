# Self-hosted runner (Windows)

Этот каталог — аналог «агента сборочной линии» из Azure Pipelines. Runner выполняет
job'ы GitHub Actions на вашем компьютере.

## Что нужно

- Windows 10/11 x64 (или Windows Server 2019+).
- PowerShell 5.1+ (встроен) и права администратора — только для установки службы.
- Git for Windows.
- Node.js 24 (проверка: `node -v`).
- Для деплоя из 4.2 — Docker Desktop в режиме Linux-контейнеров (нужен WSL2).

## Как получить токен

1. Откройте репозиторий на GitHub.
2. **Settings → Actions → Runners → New self-hosted runner**.
3. Выберите **Windows** / **x64** — GitHub покажет команды и токен в блоке
   `.\config.cmd --url ... --token ...`.
4. Скопируйте токен: он одноразовый и действует около часа.

Это не personal access token: права ограничены регистрацией runner'а в конкретном
репозитории.

## Установка

Из корня репозитория, в PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\runner\setup-runner.ps1 `
  -Url https://github.com/ВАШ_ЛОГИН/parts-unlimited-lite `
  -Token ВАШ_ТОКЕН
```

Скрипт скачает runner в `C:\actions-runner`, зарегистрирует его с метками
`self-hosted,windows,x64` и поставит службой. Варианты:

```powershell
# без службы: запустится run.cmd в текущем окне
... -NoService

# другой каталог и свои метки
... -Dir D:\runner -Labels self-hosted,windows,x64,node24
```

Если политика выполнения запрещает скрипты, разовая установка:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Проверка: **Settings → Actions → Runners** — runner в статусе **Idle**.

## Запуск и остановка

```powershell
# служба (PowerShell от администратора)
.\svc.cmd status
.\svc.cmd stop
.\svc.cmd start
.\svc.cmd uninstall

# интерактивно
.\run.cmd
```

## Docker Desktop и служба

Docker Desktop доступен только пользователю, который вошёл в систему. Служба runner'а
по умолчанию работает под системной учётной записью и Docker может не увидеть.

Для лабораторной 4.2 проще запускать runner интерактивно (`.\run.cmd`) под своим
пользователем, когда Docker Desktop запущен. Альтернатива — в `services.msc` открыть
службу runner'а, вкладка **Вход** и указать свою учётную запись, затем перезапустить
службу.

## Удаление

```powershell
.\config.cmd remove --token НОВЫЙ_ТОКЕН
.\svc.cmd uninstall   # если ставили службой, от администратора
```

Токен снова берётся на странице **New self-hosted runner**.

## Безопасность

- Runner выполняет код из репозитория. Держите его под отдельным пользователем Windows
  без прав администратора.
- Каталог `C:\actions-runner`: доступ только этому пользователю и группе «Администраторы».
- На публичном репозитории **не** включайте self-hosted runner для `pull_request` из
  форков: чужой PR получит доступ к вашей машине. Поэтому в
  `ci-selfhosted.yml.example` нет триггера `pull_request`.
- Секреты — только в **Settings → Secrets and variables → Actions**.
