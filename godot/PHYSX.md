# PhysX в Vault Overflow (классический путь)

Физика — **NVIDIA PhysX 5**, подключённая как движковый модуль
`godot_physx` (форк Godot 4.8 `uno1982/godot`, ветка `feature/physx5-module`).
Это «старый» способ: модуль компилируется **внутрь** редактора движка и
регистрируется как `PhysicsServer3D` с именем `"PhysX"`. Все наши ноды —
`CharacterBody3D`, `StaticBody3D`, `RigidBody3D`, `Area3D`, рейкасты —
работают на PhysX без единой правки кода: бэкенд выбирается одной строкой
в `project.godot`:

```ini
[physics]
3d/physics_engine="PhysX"
```

В стоковом редакторе Godot этой строки нет зарегистрированного сервера,
движок предупреждает и откатывается на встроенную физику — проект
открывается как обычно, просто без PhysX.

## Зачем PhysX, а не встроенная физика/Jolt

- **GPU rigid-body dynamics** на NVIDIA (`physx_gpu=yes`, CUDA 12.8):
  тысячи тел на видеокарте. Честная оговорка авторов модуля: на чистом CPU
  Jolt быстрее — PhysX берём ради GPU-пути и экосистемы.
- Фишки поверх стандартного сервера, которых нет у встроенной физики:
  разрушаемость (Blast — руины!), вода и плавучесть (наша река), ткань,
  частицы-жидкости и гранулярные тела, Flow (дым/пыль), транспорт.
  Это план развития мира, а не сейчас.

## Сборка движка с PhysX

Движок и SDK **не лежат в git** — скрипты клонируют их в `.engine/`
(добавлен в `.gitignore`) рядом с проектом.

### Linux (Arch)

```bash
sudo pacman -S base-devel scons cmake clang python-zstandard   # + cuda — только для GPU
# (pip install zstandard на Arch умирает с externally-managed-environment — PEP 668)

./godot/tools/build_physx_engine.sh            # CPU-сборка редактора + шаблонов
# ^ запускать ИЗ КОРНЯ репозитория (GameHP), не из vault-overflow-3d/
./godot/tools/build_physx_engine.sh --gpu      # + GPU (нужен CUDA 12.8 и NVIDIA-видеокарта от Turing, sm_75+)
```

Что делает скрипт по шагам:

1. Клонирует `uno1982/godot` (ветка `feature/physx5-module`, Godot 4.8)
   в `.engine/godot-physx`.
2. `python modules/godot_physx/misc/build_physx.py --platform linuxbsd [--gpu]` —
   клонирует запиненную версию PhysX SDK в `.engine/physx-sdk`, собирает
   её clang'ом (хоть сам Godot собирается GCC — линкуются нормально)
   и печатает точную scons-команду.
3. `scons platform=linuxbsd target=editor physx_sdk=<sdk> [physx_gpu=yes]`
   и следом `target=template_release` — шаблоны экспорта тоже с модулем,
   иначе экспортированная игра откатится на стоковую физику.

Запуск нашего проекта собранным редактором:

```bash
.engine/godot-physx/bin/godot.linuxbsd.editor.x86_64 --path godot/
```

GPU-сборка при старте пишет `PhysX: CUDA context ready on device '...'`;
если CUDA-устройства нет — предупреждает и падает обратно на CPU-симуляцию.
Конечному пользователю тулк unnecessary: нужен только NVIDIA-драйвер
(`libcuda.so.1`).

### Windows

Требования: Visual Studio с C++ workload (+ компонент «MSVC v143» для
SDK/Blast, если VS 2026), Windows SDK, D3D12 Agility SDK, CMake, Python+ SCons+zstandard.
GPU: `winget install Nvidia.CUDA --version 12.8`.

```powershell
./godot/tools/build_physx_engine.ps1            # CPU
./godot/tools/build_physx_engine.ps1 -Gpu       # GPU
```

## Состояние в проекте

- `project.godot` уже выбирает бэкенд `PhysX`.
- Код мира/игрока (`world_builder.gd`, `player_controller.gd`) не зависит
  от бэкенда: одни и те же ноды.
- Следующий шаг после сборки движка: проверка, что `CharacterBody3D`
  на PhysX проходит по дверным проёмам руин и не проваливается в землю
  (коллайдеры гор — цилиндры-приближения, на PhysX может потребоваться
  конверсия в конусы/меш).
