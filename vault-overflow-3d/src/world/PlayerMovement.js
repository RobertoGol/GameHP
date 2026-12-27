import { WORLD_COLLIDERS } from './Colliders.js';

export class PlayerMovement {
  constructor(worldState, inputManager, sampler, prediction, socketClient) {
    this.world = worldState;
    this.input = inputManager;
    this.sampler = sampler;
    this.prediction = prediction;
    this.net = socketClient;
    this.prediction.colliders = WORLD_COLLIDERS;
  }

  update(dt) {
    if (this.input.uiBlocked) return;

    const packet = this.sampler.sample(this.input, dt);
    this.prediction.predict(this.world.localPlayer, packet);

    const hasAction = packet.keys.w || packet.keys.a || packet.keys.s || packet.keys.d;
    if (hasAction) {
      this.net.send(packet);
    }
  }
}
