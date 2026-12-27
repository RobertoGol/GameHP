import { PhysicsRules } from '../shared/PhysicsRules.js';
import { RaycastHitbox } from '../shared/RaycastHitbox.js';
import { VatsMath } from '../shared/VatsMath.js';
import { Math3D } from '../shared/Math3D.js';
import { Constants } from '../shared/Constants.js';
import { getItem, armorRatingFor, weaponDamageFor } from '../shared/ItemCatalog.js';
import { WORLD_COLLIDERS } from '../src/world/Colliders.js';

// Авторитетная симуляция: позиции, урон, экипировка, лут, C.A.M.P. и ИИ врагов — только сервер.
// Координаты верстаков, лута и врагов должны совпадать с клиентскими MapGenerator/BuildingGenerator.
const MAX_SHOT_RANGE = 110;
const ENEMY_RESPAWN_MS = 5000;
const MAX_CAMP_OBJECTS_PER_PLAYER = 10;
const SPECIAL_KEYS = ['strength', 'perception', 'endurance', 'charisma', 'intelligence', 'agility', 'luck'];

// Награда за убийство по типам врагов: скрап (и иногда предмет) уходит убийце.
const KILL_REWARDS = {
  bot:        { scrap: { steel: 3, circuits: 2 } },
  protectron: { scrap: { steel: 2, copper: 2 } },
  mutant:     { scrap: { rubber: 2, leather: 2 } },
  ghoul:      { scrap: { leather: 1, glass: 1 } },
  deathclaw:  { scrap: { nuclear: 2, steel: 4 }, itemId: 'fusion_core' }
};

// Мировые события: защита точки (анонс -> волна -> награда участникам), точки чередуются.
const EVENT_POINTS = [
  { x: 20, z: -16, title: 'Защитите руины' },
  { x: 26, z: -26, title: 'Защитите водонапорную башню' },
  { x: -20, z: -22, title: 'Защитите амбар' }
];
const EVENT_ANNOUNCE_MS = 20000;
const EVENT_FIRST_DELAY_MS = 45000;
const EVENT_INTERVAL_MS = 240000;
export const EVENT_REWARD = { scrap: { steel: 4, circuits: 3, nuclear: 1 }, itemId: 'super_stimpak' };

export function rewardFor(enemyType) {
  const reward = KILL_REWARDS[enemyType];
  return reward ? JSON.parse(JSON.stringify(reward)) : null;
}

// Поведение врагов по типам: скорость задумана для step() с dt в секундах.
const ENEMY_TYPES = {
  bot:       { speed: 0,   aggroRange: 20, attackRange: 16, damage: 16, attackCdMs: 2000, ranged: true },
  protectron:{ speed: 1.4, aggroRange: 18, attackRange: 13, damage: 12, attackCdMs: 1700, ranged: true },
  mutant:    { speed: 2.6, aggroRange: 18, attackRange: 2.3, damage: 16, attackCdMs: 1300, ranged: false },
  ghoul:     { speed: 4.4, aggroRange: 20, attackRange: 2.0, damage: 8,  attackCdMs: 800,  ranged: false },
  deathclaw: { speed: 3.4, aggroRange: 20, attackRange: 2.4, damage: 26, attackCdMs: 1400, ranged: false }
};

export class AuthoritativeWorld {
  constructor() {
    this.tick = 0;
    this.players = new Map();
    this.inputQueues = new Map();
    this.giftsClaimed = new Set();
    this.workbenches = [
      { id: 'wb_1', x: 4, y: 0, z: 4, type: 'weapons' },
      { id: 'wb_2', x: -6, y: 0, z: 3, type: 'tinker' }
    ];
    this.lootNodes = [
      { id: 'loot_1', x: 7, y: 0.3, z: -2, scrapType: 'copper', amount: 3, collected: false },
      { id: 'loot_2', x: -8, y: 0.3, z: -5, scrapType: 'circuits', amount: 2, collected: false },
      { id: 'loot_3', x: 3, y: 0.3, z: -9, scrapType: 'nuclear', amount: 1, collected: false },
      { id: 'loot_4', x: 12, y: 0.3, z: 6, scrapType: 'steel', amount: 4, collected: false },
      { id: 'loot_5', x: -18, y: 0.3, z: 10, scrapType: 'copper', amount: 2, collected: false },
      { id: 'loot_8', x: 3.4, y: 0.3, z: 25, scrapType: 'rubber', amount: 4, collected: false },
      { id: 'loot_9', x: 20.5, y: 0.3, z: -10.5, scrapType: 'glass', amount: 3, collected: false },
      { id: 'loot_10', x: 32.4, y: 0.3, z: 24.2, scrapType: 'circuits', amount: 3, collected: false },
      // Внутри разрушенных зданий (BuildingGenerator): координаты обязаны совпадать с клиентом.
      { id: 'loot_6', x: 20.2, y: 0.3, z: -15.5, scrapType: 'circuits', amount: 3, collected: false },
      { id: 'loot_7', x: -20.3, y: 0.3, z: 15.0, scrapType: 'copper', amount: 3, collected: false }
    ];
    this.enemies = [
      { id: 'bot_1', name: 'SENTRY BOT MK.IV', type: 'bot', x: 0, y: 1.2, z: -14, hp: 300, maxHp: 300, radius: 1.4 },
      { id: 'bot_2', name: 'PROTECTRON MK.II', type: 'protectron', x: 11, y: 1.2, z: -16, hp: 180, maxHp: 180, radius: 1.1 },
      { id: 'mutant_1', name: 'SUPER MUTANT', type: 'mutant', x: -13, y: 1.3, z: -21, hp: 240, maxHp: 240, radius: 1.05 },
      { id: 'ghoul_1', name: 'FERAL GHOUL', type: 'ghoul', x: 9, y: 1.1, z: -25, hp: 90, maxHp: 90, radius: 0.9 },
      { id: 'deathclaw_1', name: 'DEATHCLAW', type: 'deathclaw', x: -25, y: 1.1, z: -4, hp: 520, maxHp: 520, radius: 1.5 }
    ];
    for (const e of this.enemies) {
      e.homeX = e.x;
      e.homeZ = e.z;
      e.nextAttackAt = 0;
    }
    this.campObjects = [];
    this._campSeq = 0;
    this.event = null;
    this._eventSeq = 0;
    this._eventPointIdx = 0;
    this._nextEventAt = Date.now() + EVENT_FIRST_DELAY_MS;
    this._eventRewardPending = [];
  }

  ensurePlayer(anonId) {
    if (!anonId) return null;
    if (!this.players.has(anonId)) {
      this.players.set(anonId, {
        anonId,
        x: 0, y: 0, z: 8,
        yaw: 0,
        hp: 100, ap: 100,
        food: 100, water: 100,
        lastSeq: 0,
        lastFireTime: 0,
        shieldActive: false,
        lantern: false,
        lastDamageAt: 0,
        weaponId: 'plasma_rifle',
        armorIds: [],
        mods: [],
        profile: null,
        speedMult: 1
      });
      this.inputQueues.set(anonId, []);
    }
    return this.players.get(anonId);
  }

  removePlayer(anonId) {
    this.players.delete(anonId);
    this.inputQueues.delete(anonId);
  }

  queueInput(anonId, inputPacket) {
    const player = this.ensurePlayer(anonId);
    if (!player) return;
    if (Number.isInteger(inputPacket.seq) && inputPacket.seq <= player.lastSeq) return;
    const queue = this.inputQueues.get(anonId);
    if (queue.length < 20) queue.push(inputPacket);
  }

  // Экипировка принимается только для предметов из каталога нужной категории
  // (владение проверяет server.js по инвентарю). Возвращает публичное состояние.
  applyEquipment(anonId, equipment) {
    const p = this.ensurePlayer(anonId);
    if (!p) return null;
    const { weaponId, armorIds, mods } = equipment || {};
    if (typeof weaponId === 'string' && getItem(weaponId)?.category === 'weapon') {
      p.weaponId = weaponId;
    }
    if (Array.isArray(armorIds)) {
      p.armorIds = armorIds.filter((id) => typeof id === 'string' && getItem(id)?.category === 'armor').slice(0, 4);
    }
    if (Array.isArray(mods)) {
      p.mods = mods.filter((id) => typeof id === 'string' && getItem(id)?.category === 'mod').slice(0, 2);
    }
    const power = p.armorIds.map((id) => getItem(id)).find((it) => it?.slot === 'power');
    p.speedMult = power ? (power.speedMult || 0.88) : 1;
    return { weaponId: p.weaponId, armorIds: [...p.armorIds], mods: [...p.mods] };
  }

  applyProfile(anonId, profile) {
    const p = this.ensurePlayer(anonId);
    if (!p || !profile || typeof profile !== 'object') return null;
    const special = {};
    for (const key of SPECIAL_KEYS) {
      const v = profile.special?.[key];
      special[key] = Number.isFinite(v) ? Math.max(1, Math.min(10, Math.round(v))) : 4;
    }
    const suitColor = Array.isArray(profile.suitColor)
      ? profile.suitColor.slice(0, 3).map((c) => (Number.isFinite(c) ? Math.max(0, Math.min(1, c)) : 0.3))
      : [0.12, 0.35, 0.75];
    while (suitColor.length < 3) suitColor.push(0.3);
    const name = typeof profile.name === 'string' ? profile.name.trim().slice(0, 24) : '';
    p.profile = {
      name: name || 'ЖИТЕЛЬ',
      special,
      suitColor,
      accessories: {
        backpack: Boolean(profile.accessories?.backpack),
        hat: Boolean(profile.accessories?.hat)
      }
    };
    return p.profile;
  }

  applyConsumable(anonId, itemId) {
    const p = this.ensurePlayer(anonId);
    const item = getItem(itemId);
    if (!p || item?.category !== 'consumable') return null;
    const healed = Math.min(item.heal || 0, Math.max(0, 100 - p.hp));
    p.hp = Math.min(100, p.hp + (item.heal || 0));
    p.ap = Math.min(100, p.ap + (item.ap || 0));
    p.food = Math.min(100, (p.food ?? 100) + (item.food || 0));
    p.water = Math.min(100, (p.water ?? 100) + (item.water || 0));
    return { itemId, healed, apGained: item.ap || 0, foodGained: item.food || 0, waterGained: item.water || 0 };
  }

  // Питьё из реки на западе (та же кривая русла, что в шейдере земли и на карте):
  // только стоя в воде; мутная вода утоляет жажду, но слегка бьёт по здоровью.
  drinkFromRiver(anonId) {
    const p = this.players.get(anonId);
    if (!p || p.hp <= 0) return null;
    const riverX = -34 + Math.sin(p.z * 0.055) * 3;
    if (Math.abs(p.x - riverX) > 2.6) return null;
    p.water = Math.min(100, (p.water ?? 100) + 30);
    p.hp = Math.max(1, p.hp - 3);
    return { water: p.water, hp: p.hp };
  }

  claimNpcGift(anonId, npcId) {
    if (!anonId || typeof npcId !== 'string' || !npcId) return false;
    const key = `${anonId}:${npcId}`;
    if (this.giftsClaimed.has(key)) return false;
    this.giftsClaimed.add(key);
    return true;
  }

  processShot(anonId, packet) {
    const p = this.players.get(anonId);
    const now = Date.now();
    if (!p) return null;
    const weapon = getItem(p.weaponId);
    let cooldown = weapon?.cooldownMs || Constants.FIRE_COOLDOWN_MS;
    if (p.mods?.includes('drum_magazine')) cooldown = Math.round(cooldown * 0.85);
    if (now - p.lastFireTime < cooldown) return null;
    p.lastFireTime = now;

    const origin = { x: p.x, y: p.y + 1.4, z: p.z };
    const range = Math.min(weapon?.range || 75, MAX_SHOT_RANGE);
    let target = null;
    let miss = false;

    if (packet.isVats && packet.targetId) {
      target = this.enemies.find((e) => e.id === packet.targetId && e.hp > 0) || null;
      if (target) {
        const dist = Math3D.distance3D(origin, target);
        if (dist > range) return null;
        // V.A.T.S. стоит AP: без энергии — ни выстрела. Свободная стрельба бесплатна.
        if (p.ap < Constants.VATS_AP_COST) return null;
        p.ap -= Constants.VATS_AP_COST;
        let chance = VatsMath.calculateHitChance(origin, target);
        if (p.mods?.includes('reflex_sight')) chance = Math.min(Constants.VATS_MAX_CHANCE, chance + 10);
        miss = Math.random() * 100 > chance;
      }
    } else {
      target = RaycastHitbox.findHit(origin, packet.aimDir, this.enemies);
      if (target && Math3D.distance3D(origin, target) > range) return null;
    }

    if (!target) return null;
    if (miss) {
      return { attackerId: anonId, targetId: target.id, dmg: 0, miss: true, hpLeft: target.hp };
    }

    const damage = weaponDamageFor(p.weaponId, p.mods) || Constants.PLASMA_DAMAGE;
    target.hp = Math.max(0, target.hp - damage);
    const event = { attackerId: anonId, targetId: target.id, dmg: damage, hpLeft: target.hp };
    if (target.hp <= 0) {
      if (!target.temporary) target.respawnAt = now + ENEMY_RESPAWN_MS;
      event.killed = true;
      event.reward = rewardFor(target.type);
    }
    return event;
  }

  setLantern(anonId, active) {
    const p = this.players.get(anonId);
    if (!p) return null;
    p.lantern = Boolean(active);
    return { attackerId: anonId, lantern: p.lantern };
  }

  processShield(anonId, packet) {
    const p = this.players.get(anonId);
    if (!p) return null;
    const active = Boolean(packet?.active);
    if (active && p.ap < Constants.SHIELD_MIN_COST) return null;
    p.shieldActive = active;
    return { attackerId: anonId, shieldActive: active };
  }

  processLootPickup(anonId, packet) {
    const p = this.players.get(anonId);
    const node = this.lootNodes.find((n) => n.id === packet?.nodeId);
    if (!p || !node || node.collected) return null;
    if (Math.hypot(p.x - node.x, p.z - node.z) > 2.4) return null;
    node.collected = true;
    node.collectedAt = Date.now();
    return node;
  }

  placeCampObject(anonId, packet) {
    const p = this.players.get(anonId);
    if (!p) return null;
    const { itemId, gridX, gridZ, rot } = packet || {};
    if (typeof itemId !== 'string' || !itemId) return null;
    if (!Number.isFinite(gridX) || !Number.isFinite(gridZ)) return null;
    const owned = this.campObjects.filter((o) => o.owner === anonId);
    if (owned.length >= MAX_CAMP_OBJECTS_PER_PLAYER) return null;
    if (owned.some((o) => o.x === gridX && o.z === gridZ)) return null;
    const obj = {
      id: `camp_${++this._campSeq}`,
      owner: anonId,
      itemId,
      x: Math.max(-Constants.WORLD_BOUNDS, Math.min(Constants.WORLD_BOUNDS, gridX)),
      y: 0,
      z: Math.max(-Constants.WORLD_BOUNDS, Math.min(Constants.WORLD_BOUNDS, gridZ)),
      rot: Number.isFinite(rot) ? rot : 0
    };
    this.campObjects.push(obj);
    return obj;
  }

  #damagePlayer(target, rawDamage, enemy, events) {
    let final = rawDamage;
    if (target.shieldActive) final *= 0.2;
    const rating = armorRatingFor(target.armorIds);
    final = Math.max(1, Math.round(final * 100 / (100 + rating)));
    target.hp -= final;
    target.lastDamageAt = Date.now();
    const down = target.hp <= 0;
    events.push({
      attackerId: enemy.id,
      targetId: target.anonId,
      dmg: final,
      hpLeft: Math.max(0, target.hp),
      ...(down ? { playerDown: true } : {})
    });
    if (down) {
      target.hp = 100;
      target.ap = 100;
      target.food = 100;
      target.water = 100;
      target.x = 0;
      target.z = 8;
      target.shieldActive = false;
    }
  }

  #stepEnemyAi(enemy, dt, now, events) {
    if (enemy.hp <= 0) return;
    const spec = ENEMY_TYPES[enemy.type] || ENEMY_TYPES.bot;
    let nearest = null;
    let bestDist = Infinity;
    for (const p of this.players.values()) {
      const d = Math.hypot(p.x - enemy.x, p.z - enemy.z);
      if (d < bestDist) { bestDist = d; nearest = p; }
    }
    if (!nearest || bestDist > spec.aggroRange) return;

    const dx = nearest.x - enemy.x;
    const dz = nearest.z - enemy.z;
    const dist = Math.hypot(dx, dz) || 0.001;

    if (spec.speed > 0 && dist > spec.attackRange * 0.85) {
      enemy.x = Math.max(-Constants.WORLD_BOUNDS, Math.min(Constants.WORLD_BOUNDS, enemy.x + (dx / dist) * spec.speed * dt));
      enemy.z = Math.max(-Constants.WORLD_BOUNDS, Math.min(Constants.WORLD_BOUNDS, enemy.z + (dz / dist) * spec.speed * dt));
    }

    if (dist <= spec.attackRange && now >= enemy.nextAttackAt) {
      enemy.nextAttackAt = now + spec.attackCdMs;
      if (spec.ranged && Math.random() > 0.75) {
        events.push({ attackerId: enemy.id, targetId: nearest.anonId, dmg: 0, miss: true, hpLeft: nearest.hp });
        return;
      }
      this.#damagePlayer(nearest, spec.damage, enemy, events);
    }
  }

  beginEvent() {
    if (this.event) return false;
    const spot = EVENT_POINTS[this._eventPointIdx++ % EVENT_POINTS.length];
    this.event = {
      title: spot.title,
      phase: 'announce',
      endsAt: Date.now() + EVENT_ANNOUNCE_MS,
      point: { x: spot.x, z: spot.z },
      enemyIds: []
    };
    return true;
  }

  #spawnEventWave() {
    const specs = [
      { type: 'ghoul', name: 'FERAL GHOUL', hp: 90, radius: 0.9, y: 1.1, dx: 5, dz: 3 },
      { type: 'ghoul', name: 'FERAL GHOUL', hp: 90, radius: 0.9, y: 1.1, dx: -4, dz: 5 },
      { type: 'ghoul', name: 'FERAL GHOUL', hp: 90, radius: 0.9, y: 1.1, dx: 2, dz: -6 },
      { type: 'mutant', name: 'SUPER MUTANT', hp: 240, radius: 1.05, y: 1.3, dx: -6, dz: -4 }
    ];
    for (const spec of specs) {
      const enemy = {
        id: `event_${++this._eventSeq}_${spec.type}`,
        name: spec.name,
        type: spec.type,
        x: this.event.point.x + spec.dx,
        y: spec.y,
        z: this.event.point.z + spec.dz,
        hp: spec.hp,
        maxHp: spec.hp,
        radius: spec.radius,
        temporary: true
      };
      enemy.homeX = enemy.x;
      enemy.homeZ = enemy.z;
      enemy.nextAttackAt = 0;
      this.enemies.push(enemy);
      this.event.enemyIds.push(enemy.id);
    }
    this.event.phase = 'active';
  }

  #stepEvent(now) {
    if (!this.event) {
      if (now >= this._nextEventAt && this.players.size > 0) this.beginEvent();
      return;
    }
    const ev = this.event;
    if (ev.phase === 'announce' && now >= ev.endsAt) this.#spawnEventWave();
    if (ev.phase === 'active') {
      const alive = ev.enemyIds.some((id) => {
        const e = this.enemies.find((x) => x.id === id);
        return e && e.hp > 0;
      });
      if (!alive) {
        ev.phase = 'complete';
        ev.endsAt = now + 8000;
        for (const p of this.players.values()) {
          if (Math.hypot(p.x - ev.point.x, p.z - ev.point.z) <= 35) {
            this._eventRewardPending.push(p.anonId);
          }
        }
      }
    }
    if (ev.phase === 'complete' && now >= ev.endsAt) {
      this.event = null;
      this._nextEventAt = now + EVENT_INTERVAL_MS;
    }
  }

  #eventSnapshot() {
    if (!this.event) return null;
    const ev = this.event;
    const remaining = ev.enemyIds.filter((id) => {
      const e = this.enemies.find((x) => x.id === id);
      return e && e.hp > 0;
    }).length;
    return { title: ev.title, phase: ev.phase, endsAt: ev.endsAt, point: ev.point, remaining };
  }

  step(dt) {
    this.tick++;
    const now = Date.now();
    const combatEvents = [];

    for (const [anonId, queue] of this.inputQueues.entries()) {
      const p = this.players.get(anonId);
      if (!p) continue;
      while (queue.length > 0) {
        const inp = queue.shift();
        PhysicsRules.applyMovement(p, inp.keys, inp.yaw, inp.dt, WORLD_COLLIDERS);
        p._sprinting = Boolean(inp.keys?.sprint && (inp.keys.w || inp.keys.a || inp.keys.s || inp.keys.d));
        if (p._sprinting) p._sprintTime = (p._sprintTime || 0) + (inp.dt || 0);
        if (Number.isInteger(inp.seq) && inp.seq > p.lastSeq) p.lastSeq = inp.seq;
      }
      if (p._sprinting && p.ap > 0 && !p.shieldActive) {
        // Спринт съедает AP (12/с по времени пакетов вместо регенерации): бодро, но не вечно.
        p.ap = Math.max(0, p.ap - 12 * (p._sprintTime || 0));
      } else if (p.shieldActive) {
        const drainMult = p.mods?.includes('hex_emitter_mk2') ? 0.6 : 1;
        p.ap = Math.max(0, p.ap - Constants.SHIELD_DRAIN_PER_SEC * drainMult * dt);
        if (p.ap <= 0) p.shieldActive = false;
      } else {
        p.ap = Math.min(100, p.ap + 15 * dt);
      }
      p._sprinting = false;
      p._sprintTime = 0;
      // Медленная регенерация HP вне боя — играбельно без вечной беготни за стимпаками.
      if (p.hp > 0 && p.hp < 100 && now - (p.lastDamageAt || 0) > 5000 && (p.water ?? 100) > 0 && (p.food ?? 100) > 0) {
        p.hp = Math.min(100, p.hp + 2 * dt);
      }
      // Выживание как в FO76: еда и вода убывают со временем; обезвоживание
      // и голод медленно отнимают здоровье (реген выше при этом отключён).
      if (p.hp > 0) {
        p.food = Math.max(0, (p.food ?? 100) - 0.02 * dt);
        p.water = Math.max(0, (p.water ?? 100) - 0.03 * dt);
        if (p.water <= 0 && p.hp > 20) p.hp = Math.max(20, p.hp - 0.5 * dt);
        else if (p.food <= 0 && p.hp > 20) p.hp = Math.max(20, p.hp - 0.25 * dt);
      }
    }

    for (const enemy of this.enemies) {
      this.#stepEnemyAi(enemy, dt, now, combatEvents);
      if (enemy.hp <= 0 && enemy.respawnAt && now >= enemy.respawnAt) {
        enemy.hp = enemy.maxHp;
        enemy.x = enemy.homeX;
        enemy.z = enemy.homeZ;
        enemy.respawnAt = null;
        enemy.nextAttackAt = 0;
      }
    }

    // Лут в пустоши возвращается через минуту после сбора.
    for (const node of this.lootNodes) {
      if (node.collected && node.collectedAt && now - node.collectedAt > 60000) {
        node.collected = false;
        node.collectedAt = null;
      }
    }

    this.#stepEvent(now);
    const eventRewards = this._eventRewardPending.splice(0);

    return {
      tick: this.tick,
      players: Array.from(this.players.values()),
      enemies: this.enemies,
      lootNodes: this.lootNodes.map((n) => ({ id: n.id, collected: n.collected })),
      campObjects: this.campObjects,
      combatEvents,
      event: this.#eventSnapshot(),
      eventRewards
    };
  }
}
