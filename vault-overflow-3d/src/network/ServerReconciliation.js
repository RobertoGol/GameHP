import { PhysicsRules } from '../../shared/PhysicsRules.js';

export class ServerReconciliation {
  constructor(clientPrediction) {
    this.prediction = clientPrediction;
  }

  reconcile(localPlayer, serverPlayerState) {
    // 1. Устанавливаем эталонную позицию от сервера
    localPlayer.x = serverPlayerState.x;
    localPlayer.z = serverPlayerState.z;
    localPlayer.hp = serverPlayerState.hp;
    localPlayer.ap = serverPlayerState.ap;

    // 2. Удаляем инпуты, которые сервер уже обработал
    const ackSeq = serverPlayerState.lastSeq;
    this.prediction.pendingInputs = this.prediction.pendingInputs.filter(
      (inp) => inp.seq > ackSeq
    );

    // 3. Повторно накатываем оставшиеся неподтверждённые тики
    for (const inp of this.prediction.pendingInputs) {
      PhysicsRules.applyMovement(localPlayer, inp.keys, inp.yaw, inp.dt);
    }
  }
}
