export class WorkbenchInteract {
  constructor(worldState, socketClient, eventBus) {
    this.world = worldState;
    this.net = socketClient;
    this.bus = eventBus;

    this.bus.on('craft:request', ({ recipeId, workbenchId }) => {
      this.net.send({ type: 'C2S_CRAFT_REQUEST', recipeId, workbenchId });
    });
  }
}
