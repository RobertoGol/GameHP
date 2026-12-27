# Сборка кастомного редактора Godot 4.8 с модулем godot_physx (PhysX 5) — Windows.
# Требования: Visual Studio с C++ workload (+ компонент "MSVC v143" для SDK/Blast при VS 2026),
# Windows SDK, D3D12 Agility SDK, CMake, Python + SCons + zstandard.
# GPU-вариант: winget install Nvidia.CUDA --version 12.8 (нужен свежий терминал после установки).
# Использование: ./godot/tools/build_physx_engine.ps1 [-Gpu] [-SkipTemplates] [-Jobs N]
param(
    [switch]$Gpu,
    [switch]$SkipTemplates,
    [int]$Jobs = 0
)
$ErrorActionPreference = "Stop"

if ($Jobs -eq 0) { $Jobs = [Environment]::ProcessorCount }
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$Engine = Join-Path $Root ".engine\godot-physx"
$SdkHintDir = Join-Path $Root ".engine\physx-sdk"

foreach ($cmd in @("git", "cmake", "scons", "python")) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        throw "Не найден инструмент: $cmd. Поставь зависимости и запусти снова."
    }
}
python -c "import zstandard" 2>$null || python -m pip install zstandard

if (-not (Test-Path (Join-Path $Engine "SConstruct"))) {
    Write-Host "==> Клон Godot 4.8 с модулем godot_physx (uno1982/godot, feature/physx5-module), depth-1"
    New-Item -ItemType Directory -Force (Split-Path $Engine) | Out-Null
    Remove-Item -Recurse -Force $Engine -ErrorAction SilentlyContinue
    git clone --depth 1 --single-branch --branch feature/physx5-module https://github.com/uno1982/godot.git $Engine
    if ($LASTEXITCODE -ne 0) { throw "Клон оборвался (сеть?) — запусти скрипт ещё раз, он докачает." }
}
Set-Location $Engine

Write-Host "==> Сборка PhysX SDK (gpu=$Gpu)"
$Log = Join-Path $Root ".engine\physx-sdk-build.log"
if ($Gpu) {
    python modules/godot_physx/misc/build_physx.py --platform windows --gpu 2>&1 | Tee-Object $Log
} else {
    python modules/godot_physx/misc/build_physx.py --platform windows 2>&1 | Tee-Object $Log
}

# SDK — из вывода build_physx.py (печатает physx_sdk=<path>); поиск по первому include
# ошибочно цеплял чужие SDK (Alembic). Фолбэк: install/<preset>/PhysX с PxQuat.h.
$Sdk = $null
$hit = Select-String -Path $Log -Pattern 'physx_sdk=([^\s]+)' -ErrorAction SilentlyContinue | Select-Object -Last 1
if ($hit) { $Sdk = $hit.Matches[0].Groups[1].Value }
if (-not $Sdk) {
    $cand = Get-ChildItem -Path (Join-Path $SdkHintDir "install\*\PhysX") -Directory -ErrorAction SilentlyContinue |
        Where-Object { Test-Path (Join-Path $_.FullName "include\foundation\PxQuat.h") } |
        Select-Object -First 1
    if ($cand) { $Sdk = $cand.FullName }
}
if (-not $Sdk -or -not (Test-Path (Join-Path $Sdk "include\foundation\PxQuat.h"))) {
    throw "Не нашёл собранный SDK (ожидаю install/<preset>/PhysX с include\foundation\PxQuat.h) — смотри $Log и пересобери scons вручную с physx_sdk=<path>."
}
Write-Host "==> SDK: $Sdk"

$GpuScons = @()
if ($Gpu) { $GpuScons = @("physx_gpu=yes") }

Write-Host "==> Редактор Godot + PhysX (jobs=$Jobs)"
scons platform=windows target=editor jobs=$Jobs physx_sdk=$Sdk @GpuScons

if (-not $SkipTemplates) {
    Write-Host "==> Шаблоны экспорта с PhysX"
    scons platform=windows target=template_release jobs=$Jobs physx_sdk=$Sdk @GpuScons
}

Write-Host ""
Write-Host "Готово. Редактор: $Engine\bin\godot.windows.editor.x86_64.exe"
Write-Host "Запуск: `"$Engine\bin\godot.windows.editor.x86_64.exe`" --path `"$Root\godot`""
