// Режим C.A.M.P. (классический интерфейс): B включает режим строительства
// и сразу ставит объект RobCo Relay Terminal на сетку 2×2 перед игроком;
// повторное B выключает режим. Оптимистично локально; сервер валидирует
// (ресурсы по каталогу, границы, дубли клеток, лимит) и возвращает
// авторитетный список в снапшоте.
export class CampBuilder {
  constructor(worldState, socketClient, eventBus) {
    this.world = worldState;
    this.net = socketClient;
    this.bus = eventBus;
    this.buildMode = false;

    this.bus.on('input:camp', () => this.toggleBuildMode());
  }

  toggleBuildMode() {
    this.buildMode = !this.buildMode;
    this.bus.emit('camp:mode', { active: this.buildMode });
    if (!this.buildMode) {
      this.bus.emit('ui:log', 'Режим C.A.M.P. ВЫКЛ.');
      return;
    }
    this.bus.emit('ui:log', 'Режим C.A.M.P. ВКЛ.');
    this.placePreviewObject('robco_relay_terminal');
  }

  placePreviewObject(itemId) {
    const p = this.world.localPlayer;
    const gridX = Math.round((p.x - Math.sin(p.yaw) * 3) / 2) * 2;
    const gridZ = Math.round((p.z - Math.cos(p.yaw) * 3) / 2) * 2;

    this.world.campObjects.push({ itemId, x: gridX, y: 0, z: gridZ, rot: p.yaw });
    this.net.send({ type: 'C2S_CAMP_PLACE', itemId, gridX, gridZ, rot: p.yaw });
    this.bus.emit('camp:placed', { itemId, x: gridX, z: gridZ });
    this.bus.emit('ui:log', `Построен объект C.A.M.P. в [${gridX}, ${gridZ}]`);
  }
}
