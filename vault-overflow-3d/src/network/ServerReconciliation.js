import { PhysicsRules } from '../../shared/PhysicsRules.js';

// Сверка с сервером: позиция/HP/AP/yaw/щит — от сервера для ackSeq,
// затем повторно накатываем неподтверждённые инпуты (seq > ackSeq).
export class ServerReconciliation {
  constructor(clientPrediction) {
    this.prediction = clientPrediction;
  }

  reconcile(localPlayer, serverPlayerState) {
    localPlayer.x = serverPlayerState.x;
    localPlayer.z = serverPlayerState.z;
    localPlayer.hp = serverPlayerState.hp;
    localPlayer.ap = serverPlayerState.ap;
    if (typeof serverPlayerState.food === 'number') localPlayer.food = serverPlayerState.food;
    if (typeof serverPlayerState.water === 'number') localPlayer.water = serverPlayerState.water;
    if (typeof serverPlayerState.yaw === 'number') localPlayer.yaw = serverPlayerState.yaw;
    localPlayer.shieldActive = Boolean(serverPlayerState.shieldActive);

    const ackSeq = serverPlayerState.lastSeq;
    this.prediction.pendingInputs = this.prediction.pendingInputs.filter(
      (inp) => inp.seq > ackSeq
    );

    for (const inp of this.prediction.pendingInputs) {
      PhysicsRules.applyMovement(localPlayer, inp.keys, inp.yaw, inp.dt, this.prediction.colliders);
    }
  }
}
