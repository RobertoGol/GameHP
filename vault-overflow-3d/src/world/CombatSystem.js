import { Constants } from '../../shared/Constants.js';
import { getItem } from '../../shared/ItemCatalog.js';

// Боевая система клиента: огонь (ЛКМ из InputManager, клик по V.A.T.S.-рамке),
// щит удержанием Space, визуальные плазменные снаряды и реакции на серверные события.
// Урон и попадания считает только сервер — здесь лишь намерения и картинка.
const PROJECTILE_SPEED = 46;
const MAX_PROJECTILES = 48;

function normalize(v) {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-6) return { x: 0, y: 0, z: -1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export class CombatSystem {
  constructor(worldState, socketClient, eventBus) {
    this.world = worldState;
    this.net = socketClient;
    this.bus = eventBus;
    this.lastShotAt = 0;
    this.shieldOn = false;

    this.bus.on('input:fire', (p) => this.fire(p || {}));
    this.bus.on('input:shield', (p) => this.setShield(Boolean(p?.active)));
    this.bus.on('net:S2C_COMBAT_EVENT', (e) => this.#onCombatEvent(e));
  }

  fire(payload) {
    const now = performance.now();
    const weapon = getItem(this.world.localPlayer.weaponId);
    let cooldown = weapon?.cooldownMs || Constants.FIRE_COOLDOWN_MS;
    if ((this.world.localPlayer.mods || []).includes('drum_magazine')) cooldown = Math.round(cooldown * 0.85);
    if (now - this.lastShotAt < cooldown) return;
    const player = this.world.localPlayer;

    let aimDir = payload.aimDir && normalize(payload.aimDir);
    if (!aimDir) {
      const yaw = payload.yaw ?? player.yaw;
      const pitch = payload.pitch ?? 0.35;
      // От первого лица выстрел летит точно в крестик (та же формула, что у FP-камеры);
      // от третьего камера сверху — почти горизонтальный выстрел с лёгкой поправкой вниз.
      const firstPerson = payload.viewMode === 'first';
      const a = firstPerson
        ? Math.max(-0.9, Math.min(0.9, (pitch - 0.35) * 0.9))
        : (pitch - 0.35) * 0.12;
      aimDir = normalize({
        x: -Math.sin(yaw) * Math.cos(a),
        y: -Math.sin(a) - (firstPerson ? 0 : 0.02),
        z: -Math.cos(yaw) * Math.cos(a)
      });
    }

    this.lastShotAt = now;
    this.net.send({
      type: 'C2S_ACTION_FIRE',
      aimDir,
      isVats: Boolean(payload.isVats),
      targetId: payload.targetId || null
    });
    this.#spawnProjectile(
      { x: player.x, y: player.y + 1.4, z: player.z },
      aimDir,
      payload.targetId,
      payload.isVats ? [1, 0.72, 0.12] : (weapon?.color || [0.35, 0.8, 1])
    );
  }

  setShield(active) {
    if (active === this.shieldOn) return;
    const player = this.world.localPlayer;
    if (active && player.ap < Constants.SHIELD_MIN_COST) {
      this.bus.emit('ui:log', 'Недостаточно AP для гекс-щита');
      return;
    }
    this.shieldOn = active;
    player.shieldActive = active;
    this.net.send({ type: 'C2S_ACTION_SHIELD', active });
  }

  update(dt) {
    // Снаряды: линейная интерполяция от дула к точке попадания.
    const list = this.world.projectiles;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.t += dt;
      if (p.t >= p.duration) {
        list.splice(i, 1);
        continue;
      }
      const k = p.t / p.duration;
      p.x = p.sx + (p.tx - p.sx) * k;
      p.y = p.sy + (p.ty - p.sy) * k;
      p.z = p.sz + (p.tz - p.sz) * k;
    }
    // Локальный прогноз дренирования AP щита до следующего снапшота (30 Гц).
    if (this.shieldOn) {
      const player = this.world.localPlayer;
      const drainMult = (player.mods || []).includes('hex_emitter_mk2') ? 0.6 : 1;
      player.ap = Math.max(0, player.ap - Constants.SHIELD_DRAIN_PER_SEC * drainMult * dt);
      if (player.ap <= 0) this.setShield(false);
    }
  }

  #spawnProjectile(from, dir, targetId, color) {
    const target = targetId ? this.world.enemies.find((e) => e.id === targetId && e.hp > 0) : null;
    const range = target ? Math.hypot(target.x - from.x, target.y - from.y, target.z - from.z) : 34;
    const end = target
      ? { x: target.x, y: target.y, z: target.z }
      : { x: from.x + dir.x * range, y: Math.max(0.3, from.y + dir.y * range), z: from.z + dir.z * range };
    this.world.projectiles.push({
      sx: from.x, sy: from.y, sz: from.z,
      tx: end.x, ty: end.y, tz: end.z,
      x: from.x, y: from.y, z: from.z,
      t: 0,
      duration: Math.max(0.04, range / PROJECTILE_SPEED),
      yaw: Math.atan2(dir.x, dir.z),
      color
    });
    if (this.world.projectiles.length > MAX_PROJECTILES) this.world.projectiles.shift();
  }

  #onCombatEvent(e) {
    if (!e) return;
    if (e.playerDown && e.targetId === this.world.localPlayer.anonId) {
      this.bus.emit('ui:log', 'Вы погибли! Возрождение у входа в Убежище 76…');
      this.bus.emit('ui:player_down');
      this.bus.emit('sfx:down');
    }
    if (e.attackerId === this.world.localPlayer.anonId) return;
    const attacker = (this.world.remotePlayers || []).find((p) => p.anonId === e.attackerId);
    const target = this.world.enemies.find((en) => en.id === e.targetId);
    if (attacker && target) {
      const from = { x: attacker.x, y: attacker.y + 1.4, z: attacker.z };
      const dir = normalize({ x: target.x - from.x, y: target.y - from.y, z: target.z - from.z });
      this.#spawnProjectile(from, dir, target.id, [1, 0.45, 0.2]);
    }
    if (e.dmg > 0 && e.targetId) {
      this.bus.emit('ui:log', e.miss ? 'V.A.T.S.: промах' : `Попадание по ${e.targetId}: −${e.dmg} HP`);
    }
  }
}
