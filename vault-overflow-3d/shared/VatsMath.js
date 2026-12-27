import { Constants } from './Constants.js';
import { Math3D } from './Math3D.js';

export class VatsMath {
  static calculateHitChance(attackerPos, targetPos, perceptionBonus = 0, coverPenalty = 0) {
    const dist = Math3D.distance3D(attackerPos, targetPos);
    const rawChance =
      Constants.VATS_BASE_ACCURACY -
      dist * Constants.VATS_DIST_PENALTY +
      perceptionBonus -
      coverPenalty;

    return Math.round(
      Math.max(Constants.VATS_MIN_CHANCE, Math.min(Constants.VATS_MAX_CHANCE, rawChance))
    );
  }
}
