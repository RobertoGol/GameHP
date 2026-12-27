import { PhysicsRules } from '../../shared/PhysicsRules.js';

export class ClientPrediction {
  constructor() {
    this.pendingInputs = [];
    this.colliders = null; // выставляет PlayerMovement (мировые здания)
  }

  predict(localPlayer, inputPacket) {
    PhysicsRules.applyMovement(localPlayer, inputPacket.keys, inputPacket.yaw, inputPacket.dt, this.colliders);
    this.pendingInputs.push(inputPacket);

    if (this.pendingInputs.length > 120) {
      this.pendingInputs.shift();
    }
  }
}
