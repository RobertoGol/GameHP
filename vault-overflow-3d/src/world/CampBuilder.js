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
    this.bus.emit('ui:log', this.buildMode ? 'Режим C.A.M.P. ВКЛ.' : 'Режим C.A.M.P. ВЫКЛ.');
    if (this.buildMode) this.placePreviewObject('robco_relay_terminal');
  }

  placePreviewObject(itemId) {
    const p = this.world.localPlayer;
    const gridX = Math.round((p.x - Math.sin(p.yaw) * 3) / 2) * 2;
    const gridZ = Math.round((p.z - Math.cos(p.yaw) * 3) / 2) * 2;

    this.world.campObjects.push({ itemId, x: gridX, y: 0, z: gridZ });
    this.net.send({ type: 'C2S_CAMP_PLACE', itemId, gridX, gridZ, rot: p.yaw });
    this.bus.emit('ui:log', `Построен объект C.A.M.P. в [${gridX}, ${gridZ}]`);
  }
}
