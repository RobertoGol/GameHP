import { WebSocketServer } from 'ws';
import { SessionManager } from './SessionManager.js';
import { InputSanitizer } from './InputSanitizer.js';
import { AuthoritativeWorld, EVENT_REWARD } from './AuthoritativeWorld.js';
import { SignatureVerifier } from './SignatureVerifier.js';
import { VoteGuard } from './VoteGuard.js';
import { MasterLedger } from './MasterLedger.js';
import { InventoryService } from './InventoryService.js';
import { CraftingValidator } from './CraftingValidator.js';
import { PlayerStore } from './PlayerStore.js';
import { fileURLToPath } from 'node:url';
import { getItem } from '../shared/ItemCatalog.js';

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const TICK_RATE = 30;

const wss = new WebSocketServer({ host: HOST, port: PORT });
const sessions = new SessionManager();
const world = new AuthoritativeWorld();
const ledger = new MasterLedger();
const voteGuard = new VoteGuard();
const playerStore = new PlayerStore(fileURLToPath(new URL('./data/players.json', import.meta.url)));
const inventory = new InventoryService(playerStore);
const crafter = new CraftingValidator(inventory, world);

function sendInventory(ws, anonId) {
  const inv = inventory.getOrCreate(anonId);
  ws.send(JSON.stringify({ type: 'S2C_INVENTORY_SYNC', scrap: inv.scrap, items: inv.items }));
}

wss.on('connection', (ws) => {
  const session = sessions.create(ws);

  ws.on('message', async (raw) => {
    const packet = InputSanitizer.parse(raw, session);
    if (!packet) return;

    if (packet.type === 'C2S_AUTH_HANDSHAKE') {
      const ok = await SignatureVerifier.verifyHandshake(packet);
      if (ok) {
        sessions.bindIdentity(session.id, packet.anonId, packet.pubKeyJwk);
        const player = world.ensurePlayer(packet.anonId);
        // Восстанавливаем прогресс прошлых сессий (инвентарь подхватит InventoryService).
        const saved = playerStore.get(packet.anonId);
        if (saved?.equipment) world.applyEquipment(packet.anonId, saved.equipment);
        if (saved?.profile) world.applyProfile(packet.anonId, saved.profile);
        sendInventory(ws, packet.anonId);
        if (player) {
          ws.send(JSON.stringify({
            type: 'S2C_EQUIPMENT_SYNC',
            weaponId: player.weaponId,
            armorIds: player.armorIds,
            mods: player.mods
          }));
        }
      }
    } else if (packet.type === 'C2S_INPUT_TICK') {
      world.queueInput(session.anonId, packet);
    } else if (packet.type === 'C2S_ACTION_FIRE') {
      const hitEvent = world.processShot(session.anonId, packet);
      if (hitEvent) sessions.broadcast({ type: 'S2C_COMBAT_EVENT', ...hitEvent });
      if (hitEvent?.killed && hitEvent.reward) {
        // Награду получает только стрелявший: скрап/предмет — ему в инвентарь.
        for (const [res, amount] of Object.entries(hitEvent.reward.scrap || {})) {
          inventory.addScrap(session.anonId, res, amount);
        }
        if (hitEvent.reward.itemId) inventory.addItem(session.anonId, hitEvent.reward.itemId);
        ws.send(JSON.stringify({ type: 'S2C_KILL_REWARD', enemyId: hitEvent.targetId, reward: hitEvent.reward }));
        sendInventory(ws, session.anonId);
      }
    } else if (packet.type === 'C2S_LANTERN') {
      world.setLantern(session.anonId, packet.active);
    } else if (packet.type === 'C2S_DRINK') {
      world.drinkFromRiver(session.anonId);
    } else if (packet.type === 'C2S_ACTION_SHIELD') {
      const shieldEvent = world.processShield(session.anonId, packet);
      if (shieldEvent) sessions.broadcast({ type: 'S2C_SHIELD_EVENT', ...shieldEvent });
    } else if (packet.type === 'C2S_EQUIP') {
      // Владение проверяется здесь, по серверному инвентарю: чужой предмет не надеть.
      const inv = inventory.getOrCreate(session.anonId);
      const owned = (id) => typeof id === 'string' && inv.items.includes(id);
      const equipment = world.applyEquipment(session.anonId, {
        weaponId: owned(packet.weaponId) ? packet.weaponId : undefined,
        armorIds: (packet.armorIds || []).filter(owned),
        mods: (packet.mods || []).filter(owned)
      });
      if (equipment) {
        playerStore.saveEquipment(session.anonId, equipment);
        ws.send(JSON.stringify({ type: 'S2C_EQUIPMENT_SYNC', ...equipment }));
      }
    } else if (packet.type === 'C2S_USE_ITEM') {
      const item = getItem(packet.itemId);
      if (item?.category !== 'consumable') return;
      if (!inventory.removeOne(session.anonId, packet.itemId)) return;
      const effect = world.applyConsumable(session.anonId, packet.itemId);
      if (effect) {
        ws.send(JSON.stringify({ type: 'S2C_ITEM_USED', ...effect }));
        sendInventory(ws, session.anonId);
      }
    } else if (packet.type === 'C2S_PROFILE') {
      const applied = world.applyProfile(session.anonId, packet.profile);
      if (applied) playerStore.saveProfile(session.anonId, applied);
    } else if (packet.type === 'C2S_NPC_GIFT') {
      if (world.claimNpcGift(session.anonId, packet.npcId)) {
        inventory.addItem(session.anonId, 'stimpak');
        ws.send(JSON.stringify({ type: 'S2C_NPC_GIFT', npcId: packet.npcId, itemId: 'stimpak' }));
        sendInventory(ws, session.anonId);
      }
    } else if (packet.type === 'C2S_LOOT_PICKUP') {
      const node = world.processLootPickup(session.anonId, packet);
      if (node) {
        inventory.addScrap(session.anonId, node.scrapType, node.amount);
        sendInventory(ws, session.anonId);
      }
    } else if (packet.type === 'C2S_CAMP_PLACE') {
      const def = getItem(packet.itemId);
      if (def?.category === 'camp') {
        if (!inventory.hasResources(session.anonId, def.cost)) return;
        const obj = world.placeCampObject(session.anonId, packet);
        if (obj) {
          inventory.consumeScrap(session.anonId, def.cost);
          sendInventory(ws, session.anonId);
        }
      } else {
        world.placeCampObject(session.anonId, packet);
      }
    } else if (packet.type === 'C2S_CRAFT_REQUEST') {
      const res = crafter.tryCraft(session.anonId, packet.recipeId, packet.workbenchId);
      if (res.ok) sendInventory(ws, session.anonId);
    } else if (packet.type === 'C2S_TX_SUBMIT') {
      const validSig = await SignatureVerifier.verifyTx(packet, session.pubKeyJwk);
      if (!validSig) return;
      if (voteGuard.hasVoted(session.anonId, packet.txPayload)) return;
      const block = await ledger.appendTransaction(packet.txPayload, packet.nonce, packet.timestamp);
      if (block) {
        voteGuard.recordVote(session.anonId, packet.txPayload);
        sessions.broadcast({ type: 'S2C_BLOCK_MINED', block });
      }
    }
  });

  ws.on('close', () => {
    world.removePlayer(session.anonId);
    sessions.remove(session.id);
  });
});

setInterval(() => {
  const snapshot = world.step(1 / TICK_RATE);
  sessions.broadcast({ type: 'S2C_WORLD_SNAPSHOT', ...snapshot });
  // Награды мирового события: только участникам у точки, персонально каждому.
  for (const anonId of snapshot.eventRewards || []) {
    for (const [res, amount] of Object.entries(EVENT_REWARD.scrap)) {
      inventory.addScrap(anonId, res, amount);
    }
    inventory.addItem(anonId, EVENT_REWARD.itemId);
    const ws = sessions.wsForAnon(anonId);
    if (ws) {
      ws.send(JSON.stringify({ type: 'S2C_EVENT_REWARD', reward: EVENT_REWARD }));
      sendInventory(ws, anonId);
    }
  }
}, 1000 / TICK_RATE);

console.log(`[AUTHORITATIVE SERVER] Running on ws://${HOST}:${PORT} @ ${TICK_RATE}Hz`);
