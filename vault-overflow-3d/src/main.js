import { EventBus } from './core/EventBus.js';
import { GameLoop } from './core/GameLoop.js';
import { InputManager } from './core/InputManager.js';
import { InputSampler } from './core/InputSampler.js';
import { StorageAdapter } from './core/StorageAdapter.js';
import { SocketClient } from './network/SocketClient.js';
import { ClientPrediction } from './network/ClientPrediction.js';
import { ServerReconciliation } from './network/ServerReconciliation.js';
import { WebGLContext } from './graphics/WebGLContext.js';
import { ShaderProgram } from './graphics/ShaderProgram.js';
import { ShaderLoader } from './graphics/ShaderLoader.js';
import { CameraThirdPerson } from './graphics/CameraThirdPerson.js';
import { SceneRenderer } from './graphics/SceneRenderer.js';
import { WorldState } from './world/WorldState.js';
import { MapGenerator } from './world/MapGenerator.js';
import { PlayerMovement } from './world/PlayerMovement.js';
import { CombatSystem } from './world/CombatSystem.js';
import { LootSystem } from './world/LootSystem.js';
import { TerminalProximity } from './world/TerminalProximity.js';
import { WorkbenchInteract } from './world/WorkbenchInteract.js';
import { CampBuilder } from './world/CampBuilder.js';
import { VatsController } from './world/VatsController.js';
import { KeyPairManager } from './crypto/KeyPairManager.js';
import { AnonIdentity } from './crypto/AnonIdentity.js';
import { TxSigner } from './crypto/TxSigner.js';
import { PoWMiner } from './crypto/PoWMiner.js';
import { ChainLedger } from './crypto/ChainLedger.js';
import { QnAStore } from './qna/QnAStore.js';
import { HudView } from './ui/HudView.js';
import { PipBoyModal } from './ui/PipBoyModal.js';
import { WorkbenchView } from './ui/WorkbenchView.js';
import { QnAFeedView } from './ui/QnAFeedView.js';
import { ChainView } from './ui/ChainView.js';
import { VatsOverlayView } from './ui/VatsOverlayView.js';
import { InventoryView } from './ui/InventoryView.js';
import { CharacterView } from './ui/CharacterView.js';
import { NpcDialogView } from './ui/NpcDialogView.js';
import { CampHudView } from './ui/CampHudView.js';
import { CompassView } from './ui/CompassView.js';
import { ObjectiveView } from './ui/ObjectiveView.js';
import { EventView } from './ui/EventView.js';
import { MenuController } from './ui/MenuController.js';
import { SoundFx } from './audio/SoundFx.js';
import { MapView } from './ui/MapView.js';
import { getItem } from '../shared/ItemCatalog.js';

// Резервные инлайн-шейдеры на случай, если внешние .vert/.frag недоступны
// (открытие через file://, жёсткий CSP и т.п.). Интерфейс совпадает с wasteland.*.
const FALLBACK_VS = `
attribute vec3 a_pos; attribute vec3 a_norm;
uniform mat4 u_proj, u_view, u_model;
varying vec3 v_norm, v_worldPos, v_localPos;
void main() {
  vec4 wp = u_model * vec4(a_pos, 1.0);
  v_worldPos = wp.xyz; v_localPos = a_pos;
  v_norm = mat3(u_model) * a_norm;
  gl_Position = u_proj * u_view * wp;
}`;
const FALLBACK_FS = `
precision highp float;
varying vec3 v_norm, v_worldPos, v_localPos;
uniform vec3 u_color, u_camPos;
uniform int u_type;
uniform float u_time;
uniform float u_fogScale;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec3 N = normalize(v_norm);
  float sunPhase = 0.85 + u_time * 0.014;
  float sunSin = sin(sunPhase);
  float dayFactor = smoothstep(-0.22, 0.38, sunSin);
  vec3 L = normalize(vec3(0.5, 0.9, 0.4));
  float d = max(dot(N, L), 0.25);
  if (u_type == 4) {
    vec3 dir = normalize(v_localPos);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(mix(vec3(0.16, 0.19, 0.26), vec3(0.84, 0.76, 0.60), dayFactor),
                   mix(vec3(0.045, 0.07, 0.16), vec3(0.35, 0.55, 0.76), dayFactor), pow(h, 1.25));
    float sun = pow(max(dot(dir, normalize(vec3(-0.45, 0.16, -0.88))), 0.0), 24.0);
    col += vec3(1.0, 0.72, 0.42) * sun * 0.4 * smoothstep(-0.08, 0.12, sunSin);
    gl_FragColor = vec4(col, 1.0);
    return;
  }
  if (u_type == 1) {
    float n = hash(floor(v_worldPos.xz * 0.8));
    vec3 surf = u_color * (0.84 + n * 0.32);
    vec2 pp = v_worldPos.xz;
    float dirt = 0.0;
    dirt = max(dirt, 1.0 - smoothstep(4.5, 7.5, length(pp - vec2(0.0, 8.0))));
    dirt = max(dirt, 1.0 - smoothstep(6.0, 10.0, length(pp - vec2(16.0, -13.0))));
    dirt = max(dirt, 1.0 - smoothstep(6.0, 10.0, length(pp - vec2(-17.0, 13.0))));
    dirt = max(dirt, 1.0 - smoothstep(4.5, 7.5, length(pp - vec2(11.0, 33.0))));
    surf = mix(surf, vec3(0.34, 0.27, 0.18), dirt * 0.75);
    float road = 1.0 - smoothstep(2.8, 3.3, abs(v_worldPos.x));
    surf = mix(surf, vec3(0.13), road);
    float dash = step(0.45, fract(v_worldPos.z * 0.085)) * (1.0 - smoothstep(0.10, 0.20, abs(v_worldPos.x))) * road;
    surf = mix(surf, vec3(0.58, 0.44, 0.16), dash * 0.8);
    float ax = abs(v_worldPos.x);
    float shoulder = smoothstep(2.9, 3.4, ax) * (1.0 - smoothstep(4.2, 5.4, ax));
    surf = mix(surf, vec3(0.40, 0.36, 0.28), shoulder * 0.7);
    float fog = exp(-length(v_worldPos.xz - u_camPos.xz) * u_fogScale * 0.025);
    float grain = hash(floor(v_worldPos.xz * 6.0));
    surf *= 0.90 + grain * 0.18;
    surf *= mix(0.58, 1.0, dayFactor);
    gl_FragColor = vec4(mix(mix(vec3(0.15, 0.18, 0.23), vec3(0.58, 0.66, 0.58), dayFactor), surf, clamp(fog, 0.25, 1.0)), 1.0);
    return;
  }
  if (u_type == 2) {
    float scan = 0.75 + 0.25 * sin(v_worldPos.y * 45.0 - u_time * 8.0);
    gl_FragColor = vec4(u_color * scan * 1.2, 1.0);
    return;
  }
  if (u_type == 3) {
    float f = pow(1.0 - abs(dot(N, normalize(u_camPos - v_worldPos))), 2.0);
    gl_FragColor = vec4(u_color * 1.3, clamp(0.15 + f * 0.75, 0.0, 0.9));
    return;
  }
  gl_FragColor = vec4(u_color * d * mix(0.62, 1.0, dayFactor), 1.0);
}`;

function showFatal(err) {
  console.error(err);
  const box = document.createElement('div');
  box.className = 'fatal-error vault-panel';
  box.textContent = `VAULT-OVERFLOW не удалось запустить:\n${err?.message || err}\n\nНужны WebGL и защищённый контекст (https или localhost).`;
  document.body.appendChild(box);
}

function wsCandidates() {
  const urls = [];
  if (window.VAULT_WS_URL) urls.push(window.VAULT_WS_URL);
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  if (location.host) urls.push(`${proto}//${location.host}/ws`);
  urls.push(`${proto}//${location.hostname || 'localhost'}:8080`);
  return urls;
}

async function createRenderer(canvas) {
  const webgl = new WebGLContext(canvas);
  let shader;
  try {
    shader = await ShaderLoader.load(webgl.gl, './assets/shaders/wasteland.vert', './assets/shaders/wasteland.frag');
  } catch (err) {
    console.warn('Не удалось загрузить внешние шейдеры, использую встроенные:', err);
    shader = new ShaderProgram(webgl.gl, FALLBACK_VS, FALLBACK_FS);
  }
  return new SceneRenderer(webgl, shader, new CameraThirdPerson());
}

async function bootstrap() {
  const canvas = document.getElementById('gl-canvas');
  const bus = new EventBus();
  const world = new WorldState();
  MapGenerator.populate(world);

  const renderer = await createRenderer(canvas);
  const camera = renderer.camera;

  const identity = new AnonIdentity(new KeyPairManager());
  const handshake = await identity.createHandshakePacket();
  world.localPlayer.anonId = identity.anonId;

  const ledger = new ChainLedger(new StorageAdapter(), bus);
  await ledger.loadFromCache();

  const net = new SocketClient(wsCandidates()[0], bus);
  net.connect(handshake, wsCandidates());

  const input = new InputManager(canvas, bus);
  const prediction = new ClientPrediction();
  const reconciliation = new ServerReconciliation(prediction);
  const movement = new PlayerMovement(world, input, new InputSampler(), prediction, net);
  const combat = new CombatSystem(world, net, bus);
  const loot = new LootSystem(world, bus);
  const proximity = new TerminalProximity(world, bus);
  new WorkbenchInteract(world, net, bus);
  new CampBuilder(world, net, bus);
  new VatsController(world, bus);

  const qnaStore = new QnAStore(new TxSigner(identity), new PoWMiner(), ledger, net, bus);
  const hud = new HudView(bus);
  hud.setIdentity(identity.anonId);
  new PipBoyModal(input, bus);
  new WorkbenchView(world, input, bus);
  new QnAFeedView(qnaStore, bus);
  new ChainView(ledger, bus);
  new InventoryView(world, bus);
  new CharacterView(world, bus);
  new NpcDialogView(world, input, bus);
  new CampHudView(world, bus);
  const compass = new CompassView(world, input);
  new ObjectiveView(world, bus);
  new EventView(world, bus);
  // Меню: игра стартует в главном меню (attract-камера), ввод заблокирован до «Играть».
  const menus = new MenuController(bus, input);
  let pendingMenuName = null; // имя из главного меню, пока серверный профиль не пришёл

  // Звук: процедурные эффекты, будим аудио по первому жесту, M — вкл/выкл.
  const sfx = new SoundFx();
  addEventListener('keydown', () => sfx.ensure());
  addEventListener('pointerdown', () => sfx.ensure());
  bus.on('input:fire', () => sfx.shoot(getItem(world.localPlayer.weaponId)?.energy));
  const applySettings = (st) => {
    sfx.enabled = st.sound;
    sfx.volume = st.volume;
    input.sensMultiplier = st.sensitivity;
    input.invertY = st.invertY;
    const dpr = window.devicePixelRatio || 1;
    renderer.ctx.setPixelRatioCap(st.quality === 'high' ? Math.min(dpr, 2) : 1);
  };
  bus.on('settings:changed', applySettings);
  applySettings(menus.settings);
  bus.on('menu:click', () => { sfx.ensure(); sfx.click(); });
  bus.on('menu:play', ({ name }) => {
    sfx.ensure();
    sfx.click();
    input.lockPointer(); // клик по «Играть» — жест, можно сразу захватить мышь
    if (name && world.profile && world.profile.name !== name) {
      bus.emit('profile:save', { ...world.profile, name });
    } else if (name) {
      pendingMenuName = name;
    }
    hud.appendLog(name ? `Житель: ${name}` : 'Добро пожаловать в пустоши');
  });
  bus.on('menu:resumed', () => {
    if (!menus.isMainMenu) input.lockPointer();
  });
  bus.on('input:mute', () => {
    const on = menus.toggleSound();
    hud.appendLog(on ? 'Звук включён' : 'Звук отключён (M — вернуть)');
  });
  bus.on('net:S2C_COMBAT_EVENT', (e) => {
    if (e.attackerId !== identity.anonId) return;
    if (e.dmg > 0) sfx.hit();
    else if (e.miss) sfx.miss();
  });
  bus.on('net:S2C_KILL_REWARD', () => sfx.reward());
  bus.on('net:S2C_NPC_GIFT', () => sfx.gift());
  bus.on('net:S2C_ITEM_USED', () => sfx.use());
  bus.on('sfx:objective', () => sfx.objective());
  bus.on('sfx:down', () => sfx.down());
  bus.on('equip:updated', () => sfx.click());
  bus.on('river:drink', () => {
    net.send({ type: 'C2S_DRINK' });
    bus.emit('ui:log', 'Вы напились из реки');
  });
  bus.on('input:light_toggle', ({ active }) => {
    net.send({ type: 'C2S_LANTERN', active });
    hud.appendLog(active ? 'Фонарь включён (T — выключить)' : 'Фонарь выключен');
    sfx.click();
  });
  bus.on('input:view_toggle', ({ mode }) => {
    hud.appendLog(mode === 'first' ? 'Вид от первого лица (V — обратно)' : 'Вид от третьего лица');
    sfx.click();
  });
  bus.on('loot:pickup', () => sfx.pickup());
  new MapView(world, bus);
  const vatsView = new VatsOverlayView(world, camera, input, bus);

  bus.on('loot:pickup', ({ nodeId }) => net.send({ type: 'C2S_LOOT_PICKUP', nodeId }));
  bus.on('equip:request', (equipment) => net.send({ type: 'C2S_EQUIP', ...equipment }));
  bus.on('item:use', ({ itemId }) => net.send({ type: 'C2S_USE_ITEM', itemId }));
  bus.on('npc:gift', ({ npcId }) => net.send({ type: 'C2S_NPC_GIFT', npcId }));
  bus.on('profile:save', (profile) => {
    world.profile = profile;
    world.localPlayer.profile = profile;
    net.send({ type: 'C2S_PROFILE', profile });
    hud.appendLog('Профиль жителя сохранён');
  });
  bus.on('net:connected', () => hud.appendLog('Соединение с сервером установлено'));
  bus.on('net:disconnected', () => hud.appendLog('Нет соединения с сервером (игра продолжится локально)'));

  bus.on('net:S2C_AUTH_OK', () => hud.appendLog(`Авторизация ${identity.anonId}`));
  bus.on('net:S2C_INVENTORY_SYNC', (packet) => {
    world.inventory = {
      scrap: { ...packet.scrap },
      items: [...(packet.items || [])]
    };
    bus.emit('inv:updated', world.inventory);
  });
  bus.on('net:S2C_EQUIPMENT_SYNC', (packet) => {
    world.equipment = {
      weaponId: packet.weaponId || 'plasma_rifle',
      armorIds: [...(packet.armorIds || [])],
      mods: [...(packet.mods || [])]
    };
    world.localPlayer.weaponId = world.equipment.weaponId;
    world.localPlayer.armorIds = [...world.equipment.armorIds];
    world.localPlayer.mods = [...world.equipment.mods];
    bus.emit('equip:updated', world.equipment);
  });
  bus.on('net:S2C_ITEM_USED', ({ itemId, healed, apGained }) => {
    hud.appendLog(`Использовано: ${itemId}${healed ? ` (+${healed} HP)` : ''}${apGained ? ` (+${apGained} AP)` : ''}`);
  });
  bus.on('net:S2C_KILL_REWARD', ({ enemyId, reward }) => {
    const parts = Object.entries(reward?.scrap || {}).map(([res, n]) => `${res} x${n}`);
    if (reward?.itemId) parts.push(getItem(reward.itemId)?.name || reward.itemId);
    hud.appendLog(`Убит ${enemyId}: награда ${parts.join(', ')}`);
  });
  const weaponEl = document.getElementById('hud-weapon');
  const syncHudWeapon = (weaponId) => {
    if (weaponEl) weaponEl.textContent = (getItem(weaponId)?.name || weaponId || '—').toUpperCase();
  };
  bus.on('equip:updated', (eq) => syncHudWeapon(eq.weaponId));
  syncHudWeapon(world.localPlayer.weaponId);
  bus.on('net:S2C_WORLD_SNAPSHOT', (snap) => {
    const me = (snap.players || []).find((p) => p.anonId === identity.anonId);
    if (me) {
      reconciliation.reconcile(world.localPlayer, me);
      combat.shieldOn = world.localPlayer.shieldActive;
      // Экипировка и профиль из авторитетного состояния сервера.
      if (me.weaponId && me.weaponId !== world.equipment.weaponId) {
        world.equipment.weaponId = me.weaponId;
      }
      world.localPlayer.weaponId = me.weaponId || world.localPlayer.weaponId;
      world.localPlayer.armorIds = Array.isArray(me.armorIds) ? me.armorIds : world.localPlayer.armorIds;
      world.localPlayer.mods = Array.isArray(me.mods) ? me.mods : world.localPlayer.mods;
      world.equipment.armorIds = [...world.localPlayer.armorIds];
      world.equipment.mods = [...world.localPlayer.mods];
      if (me.profile) {
        world.profile = me.profile;
        world.localPlayer.profile = me.profile;
        menus.setProfileName(me.profile.name);
        if (pendingMenuName && pendingMenuName !== me.profile.name) {
          const nm = pendingMenuName;
          pendingMenuName = null;
          bus.emit('profile:save', { ...me.profile, name: nm });
        } else if (pendingMenuName) {
          pendingMenuName = null;
        }
      }
    }
    for (const ev of snap.combatEvents || []) {
      bus.emit('net:S2C_COMBAT_EVENT', ev);
    }
    world.remotePlayers = (snap.players || []).filter((p) => p.anonId !== identity.anonId);
    for (const serverEnemy of snap.enemies || []) {
      const local = world.enemies.find((e) => e.id === serverEnemy.id);
      if (local) {
        local.hp = serverEnemy.hp;
        local.x = serverEnemy.x;
        local.y = serverEnemy.y;
        local.z = serverEnemy.z;
      } else if (serverEnemy.hp > 0) {
        // Временные враги (волна мирового события) — добавляем по первому появлению.
        world.enemies.push({
          id: serverEnemy.id, name: serverEnemy.name, type: serverEnemy.type,
          x: serverEnemy.x, y: serverEnemy.y, z: serverEnemy.z,
          hp: serverEnemy.hp, maxHp: serverEnemy.maxHp, radius: serverEnemy.radius
        });
      }
    }
    for (const serverLoot of snap.lootNodes || []) {
      const local = world.lootNodes.find((n) => n.id === serverLoot.id);
      if (local) local.collected = Boolean(serverLoot.collected);
    }
    if (Array.isArray(snap.campObjects)) world.campObjects = snap.campObjects;
    world.eventPoint = snap.event?.point || null;
    // Меню паузы поверх карты: жители онлайн, суммарный лом, активное событие.
    const phaseLabel = { announce: 'скоро', wave: 'бой идёт', complete: 'завершено' };
    menus.setWorldInfo({
      players: (snap.players || []).length || 1,
      scrap: Object.values(world.inventory?.scrap || {}).reduce((acc, n) => acc + (Number(n) || 0), 0),
      eventText: snap.event?.title ? `${snap.event.title} — ${phaseLabel[snap.event.phase] || snap.event.phase}` : null
    });
  });
  bus.on('net:S2C_BLOCK_MINED', ({ block }) => ledger.addConfirmedBlock(block));

  hud.appendLog(`Добро пожаловать, ${identity.anonId}`);

  // Подсказка управления гаснет, когда игрок прошёл 15 м и выстрелил хоть раз.
  const tutorialEl = document.getElementById('tutorial-hint');
  let tutorialDone = false;
  let tutorialFired = false;
  let tutorialDist = 0;
  let tutorialLastPos = null;
  bus.on('input:fire', () => { tutorialFired = true; });
  const scopeEl = document.getElementById('scope-overlay');
  let scopeShown = false;

  new GameLoop(
    (dt) => {
      movement.update(dt);
      combat.update(dt);
      loot.update();
      proximity.update();
      compass.update();
      // Снайперская сетка поверх экрана — только с оптикой и в прицеливании.
      const wantScope = input.aiming && getItem(world.localPlayer.weaponId)?.scope;
      if (wantScope !== scopeShown) {
        scopeShown = Boolean(wantScope);
        if (scopeEl) scopeEl.hidden = !scopeShown;
      }
      if (!tutorialDone && tutorialEl) {
        const lpNow = world.localPlayer;
        if (tutorialLastPos) {
          tutorialDist += Math.hypot(lpNow.x - tutorialLastPos.x, lpNow.z - tutorialLastPos.z);
        }
        tutorialLastPos = { x: lpNow.x, z: lpNow.z };
        if (tutorialFired && tutorialDist > 15) {
          tutorialDone = true;
          tutorialEl.classList.add('gone');
          setTimeout(() => tutorialEl.remove(), 1000);
        }
      }
      hud.updateStats(world.localPlayer);
      // Полоса цели: ближайший раненый враг (раньше показывался только enemies[0]).
      const lpNow = world.localPlayer;
      let bossTarget = null;
      let bossDist = 30;
      for (const en of world.enemies) {
        if (en.hp <= 0 || en.hp >= en.maxHp) continue;
        const d = Math.hypot(en.x - lpNow.x, en.z - lpNow.z);
        if (d < bossDist) { bossDist = d; bossTarget = en; }
      }
      hud.updateBoss(bossTarget);
    },
    (t) => {
      // В главном меню — кинематографичный облёт вокруг жителя; в игре/паузе — живой ввод.
      const viewInput = menus.isMainMenu
        ? { yaw: t * 0.07, pitch: 0.52, aiming: false, lantern: false, viewMode: 'third', zoomDistance: 10 }
        : input;
      renderer.render(world, viewInput, t);
      vatsView.update(canvas);
    }
  ).start();
}

bootstrap().catch(showFatal);
