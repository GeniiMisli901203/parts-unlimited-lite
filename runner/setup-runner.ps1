# Требуется Windows PowerShell, запускать от имени администратора, если нужен режим службы.
# Пример:
#   powershell -ExecutionPolicy Bypass -File .\runner\setup-runner.ps1 `
#     -Url https://github.com/ваш-логин/parts-unlimited-lite `
#     -Token ВАШ_ТОКЕН
#
# Токен берётся на странице Settings → Actions → Runners → New self-hosted runner
# (Windows, x64). Он одноразовый и живёт около часа. Это не personal access token.

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][string]$Url,
    [Parameter(Mandatory = $true)][string]$Token,
    [string]$Version = "2.320.0",
    [string]$Dir = "C:\actions-runner",
    [string]$Name = "$env:COMPUTERNAME-lab40",
    [string]$Labels = "self-hosted,windows,x64",
    [switch]$NoService
)

$ErrorActionPreference = "Stop"

$archive = "actions-runner-win-x64-$Version.zip"
$download = "https://github.com/actions/runner/releases/download/v$Version/$archive"

Write-Host "==> Каталог: $Dir"
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
Set-Location $Dir

if (-not (Test-Path ".\config.cmd")) {
    Write-Host "==> Скачиваю runner $Version"
    Invoke-WebRequest -Uri $download -OutFile $archive -UseBasicParsing
    Expand-Archive -Path $archive -DestinationPath . -Force
    Remove-Item $archive
}

if (-not (Test-Path ".\config.cmd")) {
    throw "В каталоге нет config.cmd — скачивание не удалось"
}

Write-Host "==> Регистрирую runner «$Name» с метками: $Labels"
& .\config.cmd --url $Url --token $Token --name $Name --labels $Labels --unattended --replace
if ($LASTEXITCODE -ne 0) { throw "config.cmd завершился с кодом $LASTEXITCODE" }

if ($NoService) {
    Write-Host "==> Интерактивный режим. Остановить — Ctrl+C."
    & .\run.cmd
}
else {
    $isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator)
    if (-not $isAdmin) {
        Write-Warning "Для установки службы нужен PowerShell от администратора. Запустите от админа или добавьте -NoService."
        exit 1
    }
    Write-Host "==> Ставлю службу"
    & .\svc.cmd install
    & .\svc.cmd start
    & .\svc.cmd status
    Write-Host "Готово. Остановить: .\svc.cmd stop (от администратора)."
}
