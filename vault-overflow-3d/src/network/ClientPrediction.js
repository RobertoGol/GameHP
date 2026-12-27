import { PhysicsRules } from '../../shared/PhysicsRules.js';

export class ClientPrediction {
  constructor() {
    this.pendingInputs = [];
  }

  predict(localPlayer, inputPacket) {
    PhysicsRules.applyMovement(localPlayer, inputPacket.keys, inputPacket.yaw, inputPacket.dt);
    this.pendingInputs.push(inputPacket);

    if (this.pendingInputs.length > 120) {
      this.pendingInputs.shift();
    }
  }
}
