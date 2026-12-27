#!/usr/bin/env bash
# Сборка кастомного редактора Godot 4.8 с модулем godot_physx (PhysX 5, классический путь).
# Движок и SDK клонируются в <repo>/.engine/ (в .gitignore, в репозиторий не попадают).
# Использование: ./godot/tools/build_physx_engine.sh [--gpu] [--skip-templates] [--jobs=N]
set -euo pipefail

GPU=0
SKIP_TEMPLATES=0
JOBS="$(nproc)"
for arg in "$@"; do
  case "$arg" in
    --gpu) GPU=1 ;;
    --skip-templates) SKIP_TEMPLATES=1 ;;
    --jobs=*) JOBS="${arg#--jobs=}" ;;
    *) echo "unknown arg: $arg" >&2; exit 2 ;;
  esac
done

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
ENGINE="$ROOT/.engine/godot-physx"
SDK_HINT_DIR="$ROOT/.engine/physx-sdk"

echo "==> Проверка зависимостей (Arch: sudo pacman -S base-devel scons cmake clang python-pip)"
missing=0
for cmd in git cmake clang scons python3; do
  command -v "$cmd" >/dev/null || { echo "  нет: $cmd"; missing=1; }
done
[ "$missing" = 0 ] || { echo "Поставь недостающее и запусти снова."; exit 1; }
if ! python3 -c "import zstandard" 2>/dev/null; then
  echo "==> zstandard не найден, ставлю (Arch: python-zstandard, иначе pip)"
  if command -v pacman >/dev/null; then
    sudo pacman -S --needed python-zstandard || python3 -m pip install --user --break-system-packages zstandard
  else
    python3 -m pip install --user --break-system-packages zstandard || python3 -m pip install --user zstandard
  fi
fi
python3 -c "import zstandard" 2>/dev/null || { echo "zstandard так и не встал — поставь вручную: sudo pacman -S python-zstandard"; exit 1; }

# Клон движка: depth-1 (без истории — на порядок меньше трафика) + повторы при обрыве сети.
# Незавершённый клон определяется отсутствием SConstruct и чистится сам.
clone_engine() {
  if [ -f "$ENGINE/SConstruct" ] && git -C "$ENGINE" rev-parse HEAD >/dev/null 2>&1; then
    echo "==> Движок уже склонирован: $ENGINE"
    return 0
  fi
  mkdir -p "$(dirname "$ENGINE")"
  local attempt
  for attempt in 1 2 3; do
    echo "==> Клон Godot 4.8 с модулем godot_physx (uno1982/godot, feature/physx5-module), попытка $attempt"
    rm -rf "$ENGINE"
    if git clone --depth 1 --single-branch --branch feature/physx5-module https://github.com/uno1982/godot.git "$ENGINE"; then
      return 0
    fi
    echo "Клон оборвался (сеть?), повторяю..."
    sleep 3
  done
  echo "Клон не удался за 3 попытки — проверь сеть и запусти скрипт снова."
  return 1
}
clone_engine
cd "$ENGINE"

echo "==> Сборка PhysX SDK (gpu=$GPU)"
GPU_FLAG=""
[ "$GPU" = 1 ] && GPU_FLAG="--gpu"
LOG="$ROOT/.engine/physx-sdk-build.log"
# shellcheck disable=SC2086
python3 modules/godot_physx/misc/build_physx.py --platform linuxbsd $GPU_FLAG 2>&1 | tee "$LOG"

# SDK берём из вывода самого build_physx.py (он печатает physx_sdk=<path>) —
# эвристика «первый include» ошибочно цепляла чужие SDK (Alembic и т.п.).
SDK="$(grep -oE 'physx_sdk=[^[:space:]]+' "$LOG" | tail -n1 | cut -d= -f2- || true)"
if [ -z "$SDK" ]; then
  for cand in "$SDK_HINT_DIR"/install/*/PhysX; do
    [ -f "$cand/include/foundation/PxQuat.h" ] && { SDK="$cand"; break; }
  done
fi
if [ -z "$SDK" ]; then
  f="$(find "$SDK_HINT_DIR" -path '*/include/foundation/PxQuat.h' 2>/dev/null | head -n1)"
  [ -n "$f" ] && SDK="$(dirname "$(dirname "$(dirname "$f")")")"
fi
case "$(uname -m)" in
  aarch64|arm64) LIBSUB="bin/linux.aarch64/release" ;;
  *)             LIBSUB="bin/linux.x86_64/release" ;;
esac
if [ -z "$SDK" ] || [ ! -f "$SDK/include/foundation/PxQuat.h" ] || [ ! -d "$SDK/$LIBSUB" ]; then
  echo "Собранный SDK не найден (ожидаю $SDK_HINT_DIR/install/<preset>/PhysX с include/foundation/PxQuat.h и $LIBSUB)."
  echo "Что вообще лежит в SDK Hint: $SDK_HINT_DIR"; ls "$SDK_HINT_DIR" 2>/dev/null
  echo "Посмотри путь в $LOG и пересобери scons вручную с physx_sdk=<path>."
  exit 1
fi
echo "==> SDK: $SDK"

GPU_SCONS=""
[ "$GPU" = 1 ] && GPU_SCONS="physx_gpu=yes"
echo "==> Редактор Godot + PhysX (jobs=$JOBS)"
# shellcheck disable=SC2086
scons platform=linuxbsd target=editor jobs="$JOBS" physx_sdk="$SDK" $GPU_SCONS

if [ "$SKIP_TEMPLATES" = 0 ]; then
  echo "==> Шаблоны экспорта с PhysX (без них экспортированная игра откатится на стоковую физику)"
  # shellcheck disable=SC2086
  scons platform=linuxbsd target=template_release jobs="$JOBS" physx_sdk="$SDK" $GPU_SCONS
fi

echo
echo "Готово."
echo "  Редактор:  $ENGINE/bin/godot.linuxbsd.editor.x86_64"
echo "  Запуск:    \"$ENGINE/bin/godot.linuxbsd.editor.x86_64\" --path \"$ROOT/godot\""
