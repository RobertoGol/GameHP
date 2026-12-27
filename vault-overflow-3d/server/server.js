import { WebSocketServer } from 'ws';
import { SessionManager } from './SessionManager.js';
import { InputSanitizer } from './InputSanitizer.js';
import { AuthoritativeWorld } from './AuthoritativeWorld.js';
import { SignatureVerifier } from './SignatureVerifier.js';
import { VoteGuard } from './VoteGuard.js';
import { MasterLedger } from './MasterLedger.js';
import { InventoryService } from './InventoryService.js';
import { CraftingValidator } from './CraftingValidator.js';

const PORT = 8080;
const TICK_RATE = 30;

const wss = new WebSocketServer({ port: PORT });
const sessions = new SessionManager();
const world = new AuthoritativeWorld();
const ledger = new MasterLedger();
const voteGuard = new VoteGuard();
const inventory = new InventoryService();
const crafter = new CraftingValidator(inventory, world);

wss.on('connection', (ws) => {
  const session = sessions.create(ws);

  ws.on('message', async (raw) => {
    const packet = InputSanitizer.parse(raw, session);
    if (!packet) return;

    if (packet.type === 'C2S_AUTH_HANDSHAKE') {
      const ok = await SignatureVerifier.verifyHandshake(packet);
      if (ok) sessions.bindIdentity(session.id, packet.anonId, packet.pubKeyJwk);
    } else if (packet.type === 'C2S_INPUT_TICK') {
      world.queueInput(session.anonId, packet);
    } else if (packet.type === 'C2S_ACTION_FIRE') {
      const hitEvent = world.processShot(session.anonId, packet);
      if (hitEvent) sessions.broadcast({ type: 'S2C_COMBAT_EVENT', ...hitEvent });
    } else if (packet.type === 'C2S_CRAFT_REQUEST') {
      const res = crafter.tryCraft(session.anonId, packet.recipeId, packet.workbenchId);
      if (res.ok) ws.send(JSON.stringify({ type: 'S2C_INVENTORY_SYNC', ...res.state }));
    } else if (packet.type === 'C2S_TX_SUBMIT') {
      const validSig = await SignatureVerifier.verifyTx(packet, session.pubKeyJwk);
      if (!validSig || !voteGuard.checkAndRecord(session.anonId, packet.txPayload)) return;
      const block = await ledger.appendTransaction(packet.txPayload, packet.nonce);
      if (block) sessions.broadcast({ type: 'S2C_BLOCK_MINED', block });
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
}, 1000 / TICK_RATE);

console.log(`[AUTHORITATIVE SERVER] Running on ws://localhost:${PORT} @ ${TICK_RATE}Hz`);

