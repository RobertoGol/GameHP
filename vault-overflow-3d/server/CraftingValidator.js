import { CraftingRecipes } from '../shared/CraftingRecipes.js';
import { Constants } from '../shared/Constants.js';

export class CraftingValidator {
  constructor(inventoryService, world) {
    this.inventory = inventoryService;
    this.world = world;
  }

  tryCraft(anonId, recipeId, workbenchId) {
    const recipe = CraftingRecipes[recipeId];
    if (!recipe) return { ok: false, reason: 'UNKNOWN_RECIPE' };

    const player = this.world.players.get(anonId);
    const bench = this.world.workbenches.find(b => b.id === workbenchId);
    if (!player || !bench) return { ok: false, reason: 'INVALID_ENTITY' };

    // Проверка дистанции до верстака (защита от удалённого крафта читом)
    const dist = Math.hypot(player.x - bench.x, player.z - bench.z);
    if (dist > Constants.INTERACT_RADIUS) {
      return { ok: false, reason: 'TOO_FAR_FROM_WORKBENCH' };
    }

    if (!this.inventory.hasResources(anonId, recipe.cost)) {
      return { ok: false, reason: 'INSUFFICIENT_SCRAP' };
    }

    const updatedState = this.inventory.consumeAndGrant(anonId, recipe.cost, recipe.id);
    return { ok: true, state: updatedState };
  }
}
